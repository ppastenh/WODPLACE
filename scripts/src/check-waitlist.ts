/**
 * Chequeo permanente de la LISTA DE ESPERA (PLAN-LISTA-ESPERA.md, decisiones aprobadas por Pía el 2026-12-06).
 *
 * Usa la API real, como la app y el panel, con cuentas, dos boxes, planes, clases y reservas DESECHABLES, y comprueba:
 *   1. Cancelar la reserva propia con lista: sube la primera (orden de llegada) y recibe el aviso exacto con box_id y clase.
 *   2. Tope del plan: se salta a quien no tiene clases (plan por cantidad), conserva su lugar y recibe UN aviso (no se repite);
 *      plan ilimitado y sin plan suben; quien no está activo en el box se salta SIN aviso; si nadie cumple el cupo queda libre.
 *   3. Clase sobrevendida: no sube nadie hasta que haya cupo real.
 *   4. Menos de 1 hora para empezar: no sube nadie (con una clase en 3 días, de control, sí).
 *   5. Quitar desde el panel (ruta nueva): sube el siguiente; quitar a alguien de la lista no sube a nadie; permisos (administrador,
 *      coach propio con bookings_manage, coach ajeno, coach sin permiso, otro box, alumno, sin sesión, clase o reserva inexistente);
 *      las negativas no cambian nada.
 *   6. Aforo que sube: promote-waitlist llena los cupos que quepan (varios), y no hace nada con sobrevendida, cancelada o terminada.
 *   7. Carreras: 4 cancelaciones a la vez con 3 en espera; cancelación + quitar del panel a la vez; reservar otra clase mientras
 *      suben a la persona (nunca pasa el tope de su plan).
 *   8. GET /notifications entrega los tipos nuevos (waitlist_promoted / waitlist_skipped) sin error; otro box no los ve; leído lo guarda el servidor.
 * Al terminar borra TODO lo que creó (por id/box propio) y comprueba 0 restos y que los datos reales no cambiaron.
 *
 * Corre con: pnpm --filter @workspace/scripts check:waitlist
 * Necesita en el entorno: DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y, opcional, API_URL (por defecto producción;
 * con el servidor local: API_URL=http://localhost:5000/api). Sale con código 1 si algo falla.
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
const BOX2 = randomUUID();
// s1..s12 alumnos (s1 es la DUEÑA del box); ad = administrador; c1 = coach con bookings_manage; c2 = coach sin ese permiso; x1 = administrador de OTRO box
const USERS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "ad", "c1", "c2", "x1"] as const;
type U = (typeof USERS)[number];
const email = (k: U) => `check-wl-${k}@wodplace.test`;
const wid = (k: U) => `cwl-${k}`;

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

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const fechaTxt = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return `${DIAS[new Date(Date.UTC(y!, m! - 1, d!)).getUTCDay()]} ${d} de ${MESES[m! - 1]}`;
};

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
          `select (select count(*) from wodplace_notifications where box_id <> all($1::text[])) notificaciones,
                  (select count(*) from class_bookings where box_id <> all($1::text[])) reservas,
                  (select count(*) from class_sessions where box_id <> all($1::text[])) clases,
                  (select count(*) from plans where box_id <> all($1::text[])) planes,
                  (select count(*) from box_members where box_id <> all($1::text[])) miembros,
                  (select count(*) from user_roles) roles, (select count(*) from coaches where box_id <> all($1::text[])) coaches,
                  (select count(*) from wodplace_users where id not like 'cwl-%') usuarios`,
          [[BOX, BOX2]],
        )
      ).rows[0],
    );
  const antes = await realCounts();

  try {
    // ── Cuentas, boxes, planes
    for (const k of USERS) {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: "POST",
        headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email(k), password, email_confirm: true }),
      });
      const j: any = await r.json();
      if (!j.id) throw new Error(`No se pudo crear la cuenta de prueba ${k} (${r.status})`);
      authIds[k] = j.id;
      await sql("insert into wodplace_users(id,name,email,auth_user_id) values($1,$2,$3,$4)", [wid(k), `Cwl ${k}`, email(k), j.id]);
    }
    await sql("insert into boxes(id,name,owner_user_id) values($1,'Check Lista Espera',$2),($3,'Check Lista Espera 2',$4)", [BOX, authIds.s1, BOX2, authIds.x1]);
    for (const k of USERS) await sql("insert into box_members(box_id,user_id,status) values($1,$2,'activo')", [k === "x1" ? BOX2 : BOX, wid(k)]);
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
    const finPeriodo = await dia(20); // período de 30 días: empezó hace 10 días y termina en 20

    await sql("insert into user_roles(user_id,role,box_id) values($1,'box_admin',$2),($3,'box_admin',$4),($5,'coach',$2),($6,'coach',$2)", [authIds.ad, BOX, authIds.x1, BOX2, authIds.c1, authIds.c2]);
    const permisos = (reservas: boolean) => JSON.stringify({ classes_edit: true, classes_create: false, bookings_manage: reservas });
    await sql("insert into coaches(id,box_id,name,user_id,permissions,status) values('cwl-co1',$1,'Coach c1',$2,$3::jsonb,'activo'),('cwl-co2',$1,'Coach c2',$4,$5::jsonb,'activo')", [BOX, authIds.c1, permisos(true), authIds.c2, permisos(false)]);
    await sql(
      "insert into plans(id,box_id,name,price,duration_days,classes_per_period,benefits,is_featured,is_active) values('cwl-plan2',$1,'Check Plan 2',1000,30,2,'{}',false,true),('cwl-planU',$1,'Check Plan Ilimitado',1000,30,null,'{}',false,true),('cwl-plan1',$1,'Check Plan 1',1000,30,1,'{}',false,true)",
      [BOX],
    );
    const conPlan = (k: U, plan: string) => sql("update box_members set plan_id=$1, next_payment_at=$2 where box_id=$3 and user_id=$4", [plan, finPeriodo, BOX, wid(k)]);

    // Ayudas: clases, reservas con orden de llegada explícito, avisos y estado
    let seq = 0;
    const mk = async (id: string, off: number, cap: number, name: string, coach: string | null = null, start = "19:00") =>
      sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status,coach_id) values($1,$2,$3,$4,$5,60,$6,'programada',$7)", [id, BOX, name, await dia(off), start, cap, coach]);
    const book = (sid: string, k: U, st: "inscrito" | "lista_espera") =>
      sql("insert into class_bookings(id,session_id,user_id,status,box_id,created_at) values($1,$2,$3,$4,$5, now() - ($6 || ' seconds')::interval)", [`cwl-bk-${sid}-${k}`, sid, wid(k), st, BOX, String(1000 - ++seq)]);
    const estados = async (sid: string) => Object.fromEntries((await sql("select user_id, status from class_bookings where session_id=$1 order by user_id", [sid])).rows.map((r: any) => [r.user_id.replace("cwl-", ""), r.status === "inscrito" ? "I" : "E"]));
    const avisos = async (sid: string, kind?: string) =>
      (await sql("select user_id, title, body, kind, session_id, box_id from wodplace_notifications where session_id=$1 and ($2::text is null or kind=$2) order by user_id, created_at", [sid, kind ?? null])).rows;
    const cancelar = (k: U, sid: string) => api("POST", "/bookings/cancel", jwt[k], { sessionId: sid, userId: wid(k) });
    const quitar = (who: U | null, sid: string, bid: string) => api("POST", `/class-sessions/${sid}/bookings/${bid}/remove`, who ? jwt[who] : undefined);
    const llenar = (who: U | null, sid: string) => api("POST", `/class-sessions/${sid}/promote-waitlist`, who ? jwt[who] : undefined);
    const bid = (sid: string, k: U) => `cwl-bk-${sid}-${k}`;
    const textoDe = async (nombre: string, off: number, hora = "19:00") => `${nombre} del ${fechaTxt(await dia(off))} a las ${hora}`;

    // ═════════════ 1. Cancelar la reserva propia con lista de espera ═════════════
    // ESPERADO: aforo 1; s2 inscrita, s3 y s4 en espera (en ese orden). s2 cancela -> 200, sube s3, s4 sigue en espera, s3 recibe el aviso exacto.
    await mk("cwl-a1", 3, 1, "Halterofilia");
    await book("cwl-a1", "s2", "inscrito");
    await book("cwl-a1", "s3", "lista_espera");
    await book("cwl-a1", "s4", "lista_espera");
    const k1 = await cancelar("s2", "cwl-a1");
    check("1. cancelar con lista: 200, estado cancelled y sube la primera (s3)", [k1.status, k1.json.status, k1.json.promotedUserId], [200, "cancelled", wid("s3")]);
    check("1. s3 queda inscrita, s4 sigue en espera y s2 ya no tiene reserva", await estados("cwl-a1"), { s3: "I", s4: "E" });
    const a1 = await avisos("cwl-a1");
    check(
      "1. aviso exacto a s3 (título, texto con nombre, fecha con mes y hora), tipo waitlist_promoted, con session_id y el box_id de la clase",
      a1.map((x: any) => [x.user_id, x.title, x.body, x.kind, x.session_id, x.box_id === BOX]),
      [[wid("s3"), "Te inscribimos en una clase", `Se liberó un cupo y quedaste inscrito en ${await textoDe("Halterofilia", 3)}. Esta clase cuenta en tu plan. Si no puedes ir, cancela tu reserva en Agenda hasta 1 hora antes.`, "waitlist_promoted", "cwl-a1", true]],
    );

    // ═════════════ 2. Tope del plan, plan ilimitado, no activos y "nadie cumple" ═════════════
    // s5: plan de 2 clases y YA tiene 2 inscritas en el período (sin clases). s6: sin plan. s7: plan ilimitado con 5 clases. s8: pausada.
    await conPlan("s5", "cwl-plan2");
    await conPlan("s7", "cwl-planU");
    await mk("cwl-p1", 1, 5, "Relleno 1"); await mk("cwl-p2", 2, 5, "Relleno 2");
    for (const sid of ["cwl-p1", "cwl-p2"]) await book(sid, "s5", "inscrito");
    for (let i = 0; i < 5; i++) { await mk(`cwl-u${i}`, 4 + i, 5, `Ilim ${i}`); await book(`cwl-u${i}`, "s7", "inscrito"); }
    await sql("update box_members set status='pausado' where box_id=$1 and user_id=$2", [BOX, wid("s8")]);

    // 2a. aforo 1: s9 inscrito; en espera: s5 (sin clases), s8 (pausada), s6 (sin plan), s7 (ilimitado). s9 cancela -> sube s6 (la primera que cumple).
    await mk("cwl-b1", 10, 1, "Yoga");
    await book("cwl-b1", "s9", "inscrito");
    for (const k of ["s5", "s8", "s6", "s7"] as U[]) await book("cwl-b1", k, "lista_espera");
    const k2 = await cancelar("s9", "cwl-b1");
    check("2a. se salta a la de plan agotado (s5) y a la pausada (s8): sube s6; el resto conserva su lugar", [k2.status, k2.json.promotedUserId, await estados("cwl-b1")], [200, wid("s6"), { s5: "E", s6: "I", s7: "E", s8: "E" }]);
    const b1p = await avisos("cwl-b1", "waitlist_promoted");
    const b1s = await avisos("cwl-b1", "waitlist_skipped");
    check("2a. s6 recibe 'Te inscribimos'; SOLO s5 recibe el aviso de plan agotado (con el texto exacto); s8 (pausada) no recibe nada", [b1p.map((x: any) => x.user_id), b1s.map((x: any) => [x.user_id, x.title, x.body, x.box_id === BOX])], [
      [wid("s6")],
      [[wid("s5"), "Había un cupo, pero tu plan no tiene clases", `Se liberó un cupo en ${await textoDe("Yoga", 10)}, pero ya usaste todas las clases de tu plan en este período, así que pasamos al siguiente. Sigues en la lista de espera.`, true]],
    ]);
    check("2a. s8 (pausada) no recibió ningún aviso de la clase", (await avisos("cwl-b1")).filter((x: any) => x.user_id === wid("s8")).length, 0);

    // 2b. s6 cancela: se salta otra vez a s5 y a s8; sube s7 (plan ilimitado). s5 NO recibe un segundo aviso.
    const k2b = await cancelar("s6", "cwl-b1");
    check("2b. plan ilimitado sube (s7) aunque tenga 5 clases; s5 y s8 siguen en espera", [k2b.json.promotedUserId, await estados("cwl-b1")], [wid("s7"), { s5: "E", s7: "I", s8: "E" }]);
    check("2b. el aviso de plan agotado no se repite (s5 sigue con UNO)", (await avisos("cwl-b1", "waitlist_skipped")).length, 1);

    // 2c. nadie cumple: s7 cancela; quedan s5 (sin clases) y s8 (pausada): el cupo queda libre, 200 y sin errores
    const k2c = await cancelar("s7", "cwl-b1");
    check("2c. nadie cumple: 200, no sube nadie, el cupo queda libre y los dos conservan su lugar", [k2c.status, k2c.json.promotedUserId, await estados("cwl-b1")], [200, null, { s5: "E", s8: "E" }]);
    check("2c. el cupo libre no genera más avisos de plan agotado ni de 'Te inscribimos' nuevos", [(await avisos("cwl-b1", "waitlist_skipped")).length, (await avisos("cwl-b1", "waitlist_promoted")).length], [1, 2]);

    // ═════════════ 3. Clase sobrevendida: no sube nadie hasta que haya cupo real ═════════════
    // Aforo 2 con 4 inscritos (sobrecupo puesto por el administrador) y s10 en espera. Bajan de 4 a 3 (sigue sobrevendida), a 2 (llena) y a 1 (cupo real).
    await mk("cwl-o1", 11, 2, "Sobrecupo");
    for (const k of ["s1", "s2", "s3", "s4"] as U[]) await book("cwl-o1", k, "inscrito");
    await book("cwl-o1", "s10", "lista_espera");
    const o1 = await cancelar("s1", "cwl-o1");
    check("3. sobrevendida (4 de 2): al bajar a 3 no sube nadie", [o1.status, o1.json.promotedUserId, (await estados("cwl-o1")).s10], [200, null, "E"]);
    const o2 = await cancelar("s2", "cwl-o1");
    check("3. al bajar a 2 de 2 (llena) tampoco sube nadie", [o2.json.promotedUserId, (await estados("cwl-o1")).s10], [null, "E"]);
    const o3 = await cancelar("s3", "cwl-o1");
    check("3. al bajar a 1 de 2 hay cupo real: sube s10", [o3.json.promotedUserId, await estados("cwl-o1")], [wid("s10"), { s10: "I", s4: "I" }]);

    // ═════════════ 4. Menos de 1 hora para empezar ═════════════
    // Clase que empieza en 30 minutos (hora de Chile): s11 inscrito, s12 en espera. s11 cancela -> 200, NO sube s12. Control: clase en 3 días sí (caso 1).
    await sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) select 'cwl-l1',$1,'Pronto',((now() at time zone 'America/Santiago') + interval '30 minutes')::date,((now() at time zone 'America/Santiago') + interval '30 minutes')::time(0),60,1,'programada'", [BOX]);
    await book("cwl-l1", "s11", "inscrito");
    await book("cwl-l1", "s12", "lista_espera");
    const l1 = await cancelar("s11", "cwl-l1");
    check("4. a 30 minutos de empezar: cancelar responde 200 y NO sube a nadie (el cupo queda libre)", [l1.status, l1.json.promotedUserId, await estados("cwl-l1"), (await avisos("cwl-l1")).length], [200, null, { s12: "E" }, 0]);
    const lp = await llenar("ad", "cwl-l1");
    check("4. promote-waitlist dentro de la última hora responde gate too_late y no sube a nadie", [lp.status, lp.json.gate, lp.json.promotedUserIds], [200, "too_late", []]);

    // ═════════════ 5. Quitar desde el panel (ruta nueva) y permisos ═════════════
    // Aforo 1: s2 inscrita; en espera s3, s4. Clase de c1 (coach con permiso), otra de c2.
    await mk("cwl-r1", 12, 1, "Quitar", "cwl-co1");
    await book("cwl-r1", "s2", "inscrito"); await book("cwl-r1", "s3", "lista_espera"); await book("cwl-r1", "s4", "lista_espera");
    const antesNeg = JSON.stringify(await estados("cwl-r1"));
    const negativos: Array<[string, U | null, string, number]> = [
      ["alumno", "s5", "cwl-r1", 403], ["administrador de OTRO box", "x1", "cwl-r1", 403],
      ["coach SIN permiso de reservas", "c2", "cwl-r1", 403], ["sin sesión", null, "cwl-r1", 401],
    ];
    for (const [quien, k, sid, esperado] of negativos) {
      const r = await quitar(k, sid, bid("cwl-r1", "s2"));
      check(`5. ${quien} no puede quitar (${esperado}) y no cambia nada`, [r.status, JSON.stringify(await estados("cwl-r1")) === antesNeg], [esperado, true]);
    }
    check("5. clase inexistente: 404", (await quitar("ad", "cwl-no-existe", "x")).status, 404);
    check("5. reserva inexistente: 404", (await quitar("ad", "cwl-r1", "cwl-no-existe")).status, 404);
    await mk("cwl-r2", 12, 1, "Quitar otra", "cwl-co2"); await book("cwl-r2", "s6", "inscrito");
    check("5. coach con permiso en una clase AJENA (de c2): 403 y no se borra", [(await quitar("c1", "cwl-r2", bid("cwl-r2", "s6"))).status, (await estados("cwl-r2")).s6], [403, "I"]);
    check("5. la reserva de OTRA clase no se puede quitar usando esta clase (404)", [(await quitar("ad", "cwl-r1", bid("cwl-r2", "s6"))).status, (await estados("cwl-r2")).s6], [404, "I"]);

    // coach c1 con permiso, su propia clase: quita a s2 -> sube s3 (s4 sigue); no avisa a quien se quita
    const r1 = await quitar("c1", "cwl-r1", bid("cwl-r1", "s2"));
    check("5. coach con permiso en su clase quita a la inscrita: 200, sube la primera de la lista", [r1.status, r1.json.removedStatus, r1.json.fill?.gate, r1.json.fill?.promotedUserIds, await estados("cwl-r1")], [200, "confirmed", "ok", [wid("s3")], { s3: "I", s4: "E" }]);
    check("5. a quien se quita NO se le avisa (decisión de Pía); a quien sube sí", [(await avisos("cwl-r1")).map((x: any) => x.user_id)], [[wid("s3")]]);
    // administrador quita a alguien de la LISTA: no sube a nadie
    const r1b = await quitar("ad", "cwl-r1", bid("cwl-r1", "s4"));
    check("5. quitar a alguien de la lista de espera: 200, removedStatus waiting y no sube a nadie", [r1b.status, r1b.json.removedStatus, r1b.json.fill?.promotedUserIds, await estados("cwl-r1")], [200, "waiting", [], { s3: "I" }]);
    // administrador quita a la inscrita sin nadie en lista: libera el cupo sin error
    const r1c = await quitar("ad", "cwl-r1", bid("cwl-r1", "s3"));
    check("5. quitar sin nadie en la lista: 200 y el cupo queda libre", [r1c.status, r1c.json.fill?.promotedUserIds, await estados("cwl-r1")], [200, [], {}]);
    // tope del plan al quitar: s5 sin clases primera; sube la siguiente
    await mk("cwl-r3", 13, 1, "Quitar con plan"); await book("cwl-r3", "s9", "inscrito"); await book("cwl-r3", "s5", "lista_espera"); await book("cwl-r3", "s6", "lista_espera");
    const r3 = await quitar("s1", "cwl-r3", bid("cwl-r3", "s9"));
    check("5. la DUEÑA del box (s1) también puede quitar; quitar desde el panel también salta a quien no tiene clases (s5) y sube la siguiente (s6)", [r3.json.fill?.promotedUserIds, r3.json.fill?.skippedForPlanCount, await estados("cwl-r3")], [[wid("s6")], 1, { s5: "E", s6: "I" }]);
    // clase cancelada: quitar no sube a nadie
    await mk("cwl-r4", 14, 1, "Cancelada"); await book("cwl-r4", "s2", "inscrito"); await book("cwl-r4", "s3", "lista_espera");
    await sql("update class_sessions set status='cancelada' where id='cwl-r4'");
    const r4 = await quitar("ad", "cwl-r4", bid("cwl-r4", "s2"));
    check("5. clase cancelada: se quita pero no sube nadie (gate cancelled)", [r4.status, r4.json.fill?.gate, r4.json.fill?.promotedUserIds, await estados("cwl-r4")], [200, "cancelled", [], { s3: "E" }]);

    // ═════════════ 6. El aforo sube: promote-waitlist ═════════════
    // Aforo 1 con 1 inscrita y 3 en espera (s3 sin plan, s4, s6): el administrador sube el aforo a 3 -> caben 2 (s3 y s4); s6 sigue en espera.
    await mk("cwl-f1", 15, 1, "Aforo"); await book("cwl-f1", "s2", "inscrito");
    for (const k of ["s3", "s4", "s6"] as U[]) await book("cwl-f1", k, "lista_espera");
    await sql("update class_sessions set capacity=3 where id='cwl-f1'");
    const f1 = await llenar("ad", "cwl-f1");
    check("6. el aforo sube de 1 a 3: suben los 2 que caben, en orden; la tercera sigue en espera", [f1.status, f1.json.gate, f1.json.promotedUserIds, await estados("cwl-f1")], [200, "ok", [wid("s3"), wid("s4")], { s2: "I", s3: "I", s4: "I", s6: "E" }]);
    const f1b = await llenar("ad", "cwl-f1");
    check("6. repetirlo no sube a nadie más (sin cupo real, gate no_seats)", [f1b.json.gate, f1b.json.promotedUserIds, (await avisos("cwl-f1", "waitlist_promoted")).length], ["no_seats", [], 2]);
    await mk("cwl-f2", 15, 2, "Aforo sobrevendida"); for (const k of ["s2", "s3", "s4"] as U[]) await book("cwl-f2", k, "inscrito"); await book("cwl-f2", "s6", "lista_espera");
    check("6. con la clase sobrevendida (3 de 2) promote-waitlist no sube a nadie", [(await llenar("ad", "cwl-f2")).json.gate, (await estados("cwl-f2")).s6], ["no_seats", "E"]);
    await sql("update class_sessions set capacity=4 where id='cwl-f2'");
    check("6. con el aforo en 4 (1 cupo real) el coach c1 no puede llenar: la clase no es suya (403) y s6 sigue en espera", [(await llenar("c1", "cwl-f2")).status, (await estados("cwl-f2")).s6], [403, "E"]);
    check("6. el administrador sí: sube s6 (el único cupo real)", [(await llenar("ad", "cwl-f2")).json.promotedUserIds, (await estados("cwl-f2")).s6], [[wid("s6")], "I"]);
    check("6. permisos de promote-waitlist: alumno 403, otro box 403, sin sesión 401, clase inexistente 404", [(await llenar("s5", "cwl-f1")).status, (await llenar("x1", "cwl-f1")).status, (await llenar(null, "cwl-f1")).status, (await llenar("ad", "cwl-no-existe")).status], [403, 403, 401, 404]);
    await sql("update class_sessions set status='cancelada' where id='cwl-f1'");
    check("6. clase cancelada: gate cancelled", (await llenar("ad", "cwl-f1")).json.gate, "cancelled");
    await sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values('cwl-f3',$1,'Terminada',$2,'07:00',60,5,'programada')", [BOX, await dia(-2)]);
    check("6. clase terminada: gate ended", (await llenar("ad", "cwl-f3")).json.gate, "ended");

    // ═════════════ 7. Carreras ═════════════
    // 7a. 4 cancelaciones a la vez: aforo 4 con 4 inscritos (s1..s4) y 3 en espera (s6, s7, s8). Al final quedan los 3 inscritos, cada uno una sola vez.
    await mk("cwl-c1", 16, 4, "Carrera A");
    for (const k of ["s1", "s2", "s3", "s4"] as U[]) await book("cwl-c1", k, "inscrito");
    for (const k of ["s6", "s7", "s8"] as U[]) await book("cwl-c1", k, "lista_espera");
    await sql("update box_members set status='activo' where box_id=$1 and user_id=$2", [BOX, wid("s8")]);
    const ca = await Promise.all((["s1", "s2", "s3", "s4"] as U[]).map((k) => cancelar(k, "cwl-c1")));
    const estC1 = await estados("cwl-c1");
    check("7a. 4 cancelaciones a la vez: todas 200 y suben exactamente las 3 de la lista (ninguna dos veces, nunca más que el aforo)", [ca.map((r) => r.status), Object.values(estC1).filter((v) => v === "I").length, (await avisos("cwl-c1", "waitlist_promoted")).length], [[200, 200, 200, 200], 3, 3]);

    // 7b. cancelación propia + quitar del panel + reserva nueva a la vez: aforo 2, 2 inscritas (s2, s3); en espera s4, s6. Al final nunca más de 2 inscritas.
    for (let vuelta = 0; vuelta < 6; vuelta++) {
      const sid = `cwl-c2-${vuelta}`;
      await mk(sid, 17 + vuelta, 2, `Carrera B${vuelta}`);
      await book(sid, "s2", "inscrito"); await book(sid, "s3", "inscrito"); await book(sid, "s4", "lista_espera"); await book(sid, "s6", "lista_espera");
      await Promise.all([cancelar("s2", sid), quitar("ad", sid, bid(sid, "s3")), api("POST", "/bookings", jwt.s9, { sessionId: sid, userId: wid("s9") })]);
      const inscritas = (await sql("select count(*)::int n from class_bookings where session_id=$1 and status='inscrito'", [sid])).rows[0].n;
      const repetidas = (await sql("select count(*)::int n from (select user_id from class_bookings where session_id=$1 group by 1 having count(*)>1) x", [sid])).rows[0].n;
      check(`7b. vuelta ${vuelta + 1}: cancelar + quitar + reservar a la vez no pasa el aforo (2) ni duplica a nadie`, [inscritas <= 2, repetidas], [true, 0]);
    }

    // 7c. reservar otra clase mientras suben a la persona: s11 (plan de 1 clase, 0 usadas) en espera de la clase A; a la vez s1 cancela A
    // (la promoción) y s11 reserva la clase B. Total de inscritas de s11 en el período: NUNCA más de 1.
    await conPlan("s11", "cwl-plan1");
    let mayor = 0;
    for (let vuelta = 0; vuelta < 6; vuelta++) {
      const A = `cwl-d-a${vuelta}`, B = `cwl-d-b${vuelta}`;
      await mk(A, 1, 1, `Plan A${vuelta}`); await mk(B, 2, 5, `Plan B${vuelta}`);
      await book(A, "s1", "inscrito"); await book(A, "s11", "lista_espera");
      await Promise.all([cancelar("s1", A), api("POST", "/bookings", jwt.s11, { sessionId: B, userId: wid("s11") })]);
      const n = (await sql("select count(*)::int n from class_bookings where user_id=$1 and status='inscrito' and session_id = any($2::text[])", [wid("s11"), [A, B]])).rows[0].n;
      mayor = Math.max(mayor, n);
      await sql("delete from class_bookings where user_id=$1 and session_id = any($2::text[])", [wid("s11"), [A, B]]);
    }
    check("7c. reservar otra clase a la vez que lo suben de la lista: nunca queda inscrito en más de 1 (tope de su plan, 6 vueltas)", mayor <= 1, true);

    // ═════════════ 8. La API de avisos con los tipos nuevos ═════════════
    const lista = await api("GET", `/notifications?userId=${wid("s3")}`, jwt.s3);
    const nuevo = (lista.json as any[]).find((n) => n.sessionId === "cwl-a1" && n.kind === "waitlist_promoted");
    check("8. GET /notifications entrega el aviso nuevo (kind waitlist_promoted, sessionId, sin leer) sin error (200, no 500)", [lista.status, nuevo?.kind, nuevo?.sessionId, nuevo?.read, nuevo?.title], [200, "waitlist_promoted", "cwl-a1", false, "Te inscribimos en una clase"]);
    const lista5 = await api("GET", `/notifications?userId=${wid("s5")}`, jwt.s5);
    check("8. el aviso de plan agotado (waitlist_skipped) también se entrega sin error", [lista5.status, (lista5.json as any[]).filter((n) => n.kind === "waitlist_skipped").length > 0], [200, true]);
    const ajeno = await api("GET", `/notifications?userId=${wid("s3")}`, jwt.x1);
    check("8. un alumno/administrador de OTRO box no puede leer esos avisos (403)", ajeno.status, 403);
    const x1l = await api("GET", `/notifications?userId=${wid("x1")}`, jwt.x1);
    check("8. el administrador de otro box no tiene ninguno de esos avisos propios", [x1l.status, (x1l.json as any[]).filter((n) => String(n.kind).startsWith("waitlist_")).length], [200, 0]);
    const leido = await api("POST", `/notifications/${nuevo?.id}/read`, jwt.s3, { userId: wid("s3") });
    check("8. marcar leído lo guarda el servidor (read_at)", [leido.status, (await sql("select read_at is not null leido from wodplace_notifications where id=$1", [nuevo?.id])).rows[0].leido], [204, true]);
  } finally {
    const q = async (s: string, p: unknown[] = [BOX]) => {
      try {
        await sql(s, p);
      } catch (e) {
        console.log("limpieza:", (e as Error).message.slice(0, 100));
      }
    };
    await q("delete from wodplace_notifications where box_id = any($1)", [[BOX, BOX2]]);
    await q("delete from class_bookings where box_id = any($1)", [[BOX, BOX2]]);
    await q("delete from class_sessions where box_id = any($1)", [[BOX, BOX2]]);
    await q("delete from coaches where box_id = any($1)", [[BOX, BOX2]]);
    await q("delete from user_roles where user_id = any($1::uuid[])", [Object.values(authIds)]);
    await q("delete from box_members where box_id = any($1)", [[BOX, BOX2]]);
    await q("delete from plans where box_id = any($1)", [[BOX, BOX2]]);
    await q("delete from wodplace_users where id like 'cwl-%'", []);
    await q("delete from boxes where id = any($1)", [[BOX, BOX2]]);
    for (const id of Object.values(authIds)) {
      await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    }
    const restos = (
      await sql(
        `select (select count(*) from boxes where id = any($1::text[])) cajas, (select count(*) from wodplace_users where id like 'cwl-%') usuarios,
                (select count(*) from class_sessions where box_id = any($1::text[])) clases, (select count(*) from class_bookings where box_id = any($1::text[])) reservas,
                (select count(*) from wodplace_notifications where box_id = any($1::text[])) notificaciones, (select count(*) from plans where box_id = any($1::text[])) planes,
                (select count(*) from box_members where box_id = any($1::text[])) miembros, (select count(*) from coaches where box_id = any($1::text[])) coaches,
                (select count(*) from user_roles where user_id = any($2::uuid[])) roles`,
        [[BOX, BOX2], Object.values(authIds)],
      )
    ).rows[0];
    check("limpieza: no quedó nada de lo creado (cajas, usuarios, clases, reservas, avisos, planes, miembros, coaches, roles)", Object.values(restos).map(Number), [0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const authRestos = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, { headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    const restosAuth = ((await authRestos.json()) as any).users?.filter((u: any) => String(u.email ?? "").startsWith("check-wl-")).length;
    check("limpieza: no quedó ninguna cuenta de acceso de prueba", restosAuth, 0);
    check("los datos reales (notificaciones, reservas, clases, planes, miembros, usuarios) no cambiaron", await realCounts(), antes);
    await db.end();
  }
  console.log(`\nOK=${ok} MAL=${bad}`);
  process.exit(bad > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("ERROR:", (e as Error).message);
  process.exit(1);
});
