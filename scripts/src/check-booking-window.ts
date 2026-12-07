/**
 * Chequeo permanente de la ventana para agendar y del vencimiento del plan (2026-12-07; decisión de Pía).
 *
 * Reglas que comprueba, con la API real y cuentas, un box, planes, clases y reservas DESECHABLES:
 *   1. POST /bookings rechaza (409 BOOKING_WINDOW_CLOSED, mensaje en tuteo con "se abre el …") una clase posterior a hoy + 6 (7 días
 *      corridos contando hoy, en hora de Chile); hoy + 6 sí se puede. También frena entrar a la lista de espera de esa clase.
 *   2. POST /bookings rechaza (409 PLAN_EXPIRED) una clase posterior al vencimiento del plan (box_members.next_payment_at); el día de
 *      next_payment_at SÍ vale. Vale para el plan por cantidad y para el ilimitado, y también frena la lista de espera.
 *   3. Sin plan, o con plan pero sin fecha: no hay regla de vencimiento (solo la ventana).
 *   4. Una reserva que ya existía no se toca (ni siquiera si hoy quedaría fuera de la regla).
 *   5. Lista de espera: al liberarse un cupo, quien tiene el plan vencido antes de esa clase se salta (conserva su lugar y recibe el aviso
 *      "Había un cupo, pero tu plan vence antes"); sube la siguiente persona; y quien vence ESE día sí sube.
 *   6. GET /box-memberships/my-plans entrega nextPaymentAt (solo en el plan suscrito);
 *   7. Los datos reales no cambian y no queda nada de lo creado.
 * El cambio de día a medianoche de Chile y los bordes de las fechas se prueban en scripts/src/test-booking-window.ts (puro).
 * El panel (box-admin) escribe directo en class_bookings y no pasa por POST /bookings: la regla no lo alcanza.
 *
 * Corre con: pnpm --filter @workspace/scripts check:booking-window
 * Necesita en el entorno: DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y, opcional, API_URL
 * (por defecto https://api.wodplace.cl/api; con el servidor local: API_URL=http://localhost:<puerto>/api). Sale con código 1 si algo falla.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { Client } from "pg";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DATABASE_URL = process.env.DATABASE_URL;
const API_URL = (process.env.API_URL ?? "https://api.wodplace.cl/api").replace(/\/+$/, "");

if (!SUPABASE_URL || !SERVICE_KEY || !DATABASE_URL) {
  console.error("Faltan variables de entorno: DATABASE_URL, SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const password = `Tmp!${randomBytes(9).toString("hex")}Aa1`;
const BOX = randomUUID();
const USERS = ["u1", "u2", "u3", "u4", "u5"] as const;
type U = (typeof USERS)[number];
const email = (k: U) => `check-window-${k}@wodplace.test`;
const wid = (k: U) => `cbw-${k}`;

let ok = 0;
let bad = 0;
function check(name: string, actual: unknown, expected: unknown) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    ok++;
    console.log(`OK   ${name}`);
  } else {
    bad++;
    console.log(`MAL  ${name}: obtuve ${a}, esperaba ${e}`);
  }
}

async function api(method: string, path: string, jwt?: string, body?: unknown) {
  const r = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text().catch(() => "");
  let json: any = {};
  try {
    json = JSON.parse(text);
  } catch {
    /* sin cuerpo */
  }
  return { status: r.status, json };
}

async function main() {
  const db = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await db.connect();
  const authIds: Partial<Record<U, string>> = {};
  const jwt: Partial<Record<U, string>> = {};
  const sql = async (s: string, p: unknown[] = []) => db.query(s, p);

  const realCounts = async () =>
    JSON.stringify(
      (
        await sql(
          `select (select count(*) from wodplace_notifications where box_id <> $1) notificaciones,
                  (select count(*) from class_bookings where box_id <> $1) reservas,
                  (select count(*) from class_sessions where box_id <> $1) clases,
                  (select count(*) from plans where box_id <> $1) planes,
                  (select count(*) from box_members where box_id <> $1) miembros`,
          [BOX],
        )
      ).rows[0],
    );
  const antes = await realCounts();

  try {
    for (const k of USERS) {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: "POST",
        headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email(k), password, email_confirm: true }),
      });
      const j: any = await r.json();
      if (!j.id) throw new Error(`No se pudo crear la cuenta de prueba ${k} (${r.status})`);
      authIds[k] = j.id;
      await sql("insert into wodplace_users(id,name,email,auth_user_id) values($1,$2,$3,$4)", [wid(k), `Cbw ${k}`, email(k), j.id]);
    }
    await sql("insert into boxes(id,name,owner_user_id) values($1,'Check Ventana',$2)", [BOX, authIds.u5]);
    for (const k of USERS) await sql("insert into box_members(box_id,user_id,status) values($1,$2,'activo')", [BOX, wid(k)]);
    for (const k of USERS) {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: SERVICE_KEY!, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email(k), password }),
      });
      const j: any = await r.json();
      if (!j.access_token) throw new Error(`No se pudo iniciar sesión con la cuenta de prueba ${k}`);
      jwt[k] = j.access_token;
    }

    const hoy: string = (await sql("select (now() at time zone 'America/Santiago')::date::text d")).rows[0].d;
    const dia = async (n: number): Promise<string> => (await sql("select ($1::date + $2::int)::text d", [hoy, n])).rows[0].d;
    const vence = await dia(3);

    // Planes: u1 por cantidad y u2 ilimitado, los dos vencen en hoy + 3; u3 sin plan ni fecha; u4 con plan pero sin fecha.
    await sql(
      "insert into plans(id,box_id,name,price,duration_days,classes_per_period,benefits,is_featured,is_active) values('cbw-p8',$1,'Check Plan 8',1000,30,8,'{}',false,true),('cbw-pi',$1,'Check Ilimitado',2000,30,null,'{}',false,true)",
      [BOX],
    );
    await sql("update box_members set plan_id='cbw-p8', next_payment_at=$1 where box_id=$2 and user_id=$3", [vence, BOX, wid("u1")]);
    await sql("update box_members set plan_id='cbw-pi', next_payment_at=$1 where box_id=$2 and user_id=$3", [vence, BOX, wid("u2")]);
    await sql("update box_members set plan_id='cbw-p8', next_payment_at=null where box_id=$1 and user_id=$2", [BOX, wid("u4")]);

    const clase = async (id: string, off: number, capacidad = 10) =>
      sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values($1,$2,'Check clase',$3,'07:00',60,$4,'programada')", [id, BOX, await dia(off), capacidad]);
    const reserva = (id: string, sid: string, k: U, st: "inscrito" | "lista_espera", ms = 0) =>
      sql("insert into class_bookings(id,session_id,user_id,status,box_id,created_at) values($1,$2,$3,$4,$5, now() + ($6 || ' milliseconds')::interval)", [id, sid, wid(k), st, BOX, String(ms)]);
    const book = (sid: string, k: U) => api("POST", "/bookings", jwt[k], { sessionId: sid, userId: wid(k) });
    const estado = async (sid: string, k: U) => (await sql("select status from class_bookings where session_id=$1 and user_id=$2", [sid, wid(k)])).rows[0]?.status ?? null;

    // ── 1. Ventana de 7 días corridos (hoy + 6)
    await clase("cbw-d6", 6);
    await clase("cbw-d7", 7);
    await clase("cbw-d7full", 7, 1);
    await reserva("cbw-r-d7full", "cbw-d7full", "u5", "inscrito");
    const rOk = await book("cbw-d6", "u3");
    check("1. sin plan: hoy + 6 SÍ se puede agendar", [rOk.status, rOk.json.status], [200, "confirmed"]);
    const rFuera = await book("cbw-d7", "u3");
    check("1. hoy + 7 se rechaza: 409 BOOKING_WINDOW_CLOSED", [rFuera.status, rFuera.json.code], [409, "BOOKING_WINDOW_CLOSED"]);
    check("1. el rechazo trae la fecha en que se abre (clase menos 6 días) y un mensaje en tuteo", [rFuera.json.opensOn, /se abre el/.test(rFuera.json.error ?? ""), /(ás|és) /.test(rFuera.json.error ?? "")], [await dia(1), true, false]);
    check("1. no quedó ninguna reserva en la clase fuera de la ventana", await estado("cbw-d7", "u3"), null);
    const rEspera = await book("cbw-d7full", "u3");
    check("1. entrar a la lista de espera de una clase fuera de la ventana también se rechaza", [rEspera.status, rEspera.json.code, await estado("cbw-d7full", "u3")], [409, "BOOKING_WINDOW_CLOSED", null]);
    await clase("cbw-d1full", 1, 1);
    await reserva("cbw-r-d1full", "cbw-d1full", "u5", "inscrito");
    const rEsperaOk = await book("cbw-d1full", "u3");
    check("1. control: una clase llena DENTRO de la ventana sí admite lista de espera", [rEsperaOk.status, rEsperaOk.json.status], [200, "waiting"]);

    // ── 2. Vencimiento del plan (el día de next_payment_at vale)
    await clase("cbw-e3", 3);
    await clase("cbw-e4", 4);
    await clase("cbw-e4b", 4);
    await clase("cbw-e4full", 4, 1);
    await reserva("cbw-r-e4full", "cbw-e4full", "u5", "inscrito");
    const u1dia = await book("cbw-e3", "u1");
    check("2. plan por cantidad: el día de next_payment_at SÍ vale", [u1dia.status, u1dia.json.status], [200, "confirmed"]);
    const u1desp = await book("cbw-e4", "u1");
    check("2. plan por cantidad: el día siguiente se rechaza (409 PLAN_EXPIRED)", [u1desp.status, u1desp.json.code], [409, "PLAN_EXPIRED"]);
    check("2. el rechazo trae la fecha de vencimiento y un mensaje en tuteo", [u1desp.json.planExpiresOn, /Tu plan vence/.test(u1desp.json.error ?? ""), /(ás|és) /.test(u1desp.json.error ?? "")], [vence, true, false]);
    check("2. no quedó reserva", await estado("cbw-e4", "u1"), null);
    const u1espera = await book("cbw-e4full", "u1");
    check("2. la lista de espera de una clase posterior al vencimiento también se rechaza", [u1espera.status, u1espera.json.code, await estado("cbw-e4full", "u1")], [409, "PLAN_EXPIRED", null]);
    const u2dia = await book("cbw-e3", "u2");
    check("2. plan ilimitado: el día de next_payment_at SÍ vale", [u2dia.status, u2dia.json.status], [200, "confirmed"]);
    const u2desp = await book("cbw-e4", "u2");
    check("2. plan ilimitado: el día siguiente se rechaza (409 PLAN_EXPIRED)", [u2desp.status, u2desp.json.code], [409, "PLAN_EXPIRED"]);

    // ── 3. Sin fecha o sin plan: sin regla de vencimiento
    const u4 = await book("cbw-e4", "u4");
    check("3. plan sin fecha de pago: sin regla de vencimiento (agenda)", [u4.status, u4.json.status], [200, "confirmed"]);
    const u3 = await book("cbw-e4b", "u3");
    check("3. sin plan: sin regla de vencimiento (agenda)", [u3.status, u3.json.status], [200, "confirmed"]);

    // ── 4. Una reserva que ya existía no se toca
    await clase("cbw-x5", 5);
    await reserva("cbw-r-x5", "cbw-x5", "u1", "inscrito"); // la agregó el administrador: queda después del vencimiento
    const again = await book("cbw-x5", "u1");
    check("4. volver a pedir una reserva ya hecha (después del vencimiento) responde 200 y no la toca", [again.status, again.json.status, await estado("cbw-x5", "u1")], [200, "confirmed", "inscrito"]);
    await reserva("cbw-r-d7", "cbw-d7", "u3", "inscrito"); // agregada por el administrador, fuera de la ventana
    const again2 = await book("cbw-d7", "u3");
    check("4. lo mismo con una reserva fuera de la ventana", [again2.status, again2.json.status, await estado("cbw-d7", "u3")], [200, "confirmed", "inscrito"]);

    // ── 5. Lista de espera: plan vencido se salta con aviso
    await clase("cbw-w5", 5, 1);
    await reserva("cbw-r-w5-u5", "cbw-w5", "u5", "inscrito");
    await reserva("cbw-r-w5-u1", "cbw-w5", "u1", "lista_espera", 10); // primero en la lista, pero su plan vence antes de la clase
    await reserva("cbw-r-w5-u4", "cbw-w5", "u4", "lista_espera", 20);
    const cancel1 = await api("POST", "/bookings/cancel", jwt.u5, { sessionId: "cbw-w5", userId: wid("u5") });
    check("5. cancelar con lista de espera responde 200", cancel1.status, 200);
    check("5. se salta a quien tiene el plan vencido (conserva su lugar) y sube la siguiente persona", [await estado("cbw-w5", "u1"), await estado("cbw-w5", "u4")], ["lista_espera", "inscrito"]);
    const aviso = (await sql("select title, body, box_id from wodplace_notifications where user_id=$1 and session_id='cbw-w5' and kind='waitlist_skipped'", [wid("u1")])).rows;
    check("5. quien se saltó recibe UN aviso 'Había un cupo, pero tu plan vence antes' con el box de la clase", [aviso.length, aviso[0]?.title, aviso[0]?.box_id, /vence/.test(aviso[0]?.body ?? ""), /(ás|és) /.test(aviso[0]?.body ?? "")], [1, "Había un cupo, pero tu plan vence antes", BOX, true, false]);
    const subio = (await sql("select count(*)::int n from wodplace_notifications where user_id=$1 and session_id='cbw-w5' and kind='waitlist_promoted'", [wid("u4")])).rows[0].n;
    check("5. quien subió recibe su aviso 'Te inscribimos en una clase'", subio, 1);

    await clase("cbw-w3", 3, 1);
    await reserva("cbw-r-w3-u5", "cbw-w3", "u5", "inscrito");
    await reserva("cbw-r-w3-u1", "cbw-w3", "u1", "lista_espera", 10); // su plan vence ESE día: sigue vigente
    const cancel2 = await api("POST", "/bookings/cancel", jwt.u5, { sessionId: "cbw-w3", userId: wid("u5") });
    check("5. quien vence justo el día de la clase SÍ sube de la lista", [cancel2.status, await estado("cbw-w3", "u1")], [200, "inscrito"]);

    // ── 6. GET /box-memberships/my-plans entrega nextPaymentAt (solo en el plan suscrito)
    const mp = await api("GET", `/box-memberships/my-plans?userId=${wid("u1")}`, jwt.u1);
    const planes: any[] = mp.json.plans ?? [];
    const suyo = planes.find((p) => p.isSubscribed);
    check("6. my-plans: el plan suscrito trae nextPaymentAt (YYYY-MM-DD) y los demás null", [mp.status, suyo?.nextPaymentAt, planes.filter((p) => !p.isSubscribed).every((p) => p.nextPaymentAt === null)], [200, vence, true]);
    const mp3 = await api("GET", `/box-memberships/my-plans?userId=${wid("u3")}`, jwt.u3);
    check("6. my-plans: sin plan, ningún plan trae nextPaymentAt", (mp3.json.plans ?? []).every((p: any) => p.nextPaymentAt === null), true);
  } finally {
    const q = async (s: string, p: unknown[] = [BOX]) => {
      try {
        await sql(s, p);
      } catch (e) {
        console.log("limpieza:", (e as Error).message.slice(0, 100));
      }
    };
    await q("delete from wodplace_notifications where box_id = $1");
    await q("delete from class_bookings where box_id = $1");
    await q("delete from class_sessions where box_id = $1");
    await q("delete from box_members where box_id = $1");
    await q("delete from plans where box_id = $1");
    await q("delete from wodplace_users where id like 'cbw-%'", []);
    await q("delete from boxes where id = $1");
    for (const id of Object.values(authIds)) {
      await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    }
    const restos = (
      await sql(
        `select (select count(*) from boxes where id = $1) cajas, (select count(*) from wodplace_users where id like 'cbw-%') usuarios,
                (select count(*) from class_sessions where box_id = $1) clases, (select count(*) from wodplace_notifications where box_id = $1) notificaciones,
                (select count(*) from auth.users where email like 'check-window-%') cuentas`,
        [BOX],
      )
    ).rows[0];
    check("limpieza: no quedó nada de lo creado", [restos.cajas, restos.usuarios, restos.clases, restos.notificaciones, restos.cuentas], ["0", "0", "0", "0", "0"]);
    check("los datos reales (notificaciones, reservas, clases, planes, miembros) no cambiaron", await realCounts(), antes);
    await db.end();
  }
  console.log(`\nOK=${ok} MAL=${bad}`);
  process.exit(bad > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("ERROR:", (e as Error).message);
  process.exit(1);
});
