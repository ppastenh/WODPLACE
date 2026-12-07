/**
 * Chequeo permanente de clases CANCELADAS (plan de cancelación de clases, paso 1, 2026-12-05).
 *
 * Por qué existe: una clase con estado "cancelada" conserva sus reservas (así se puede reactivar), por eso TODA consulta
 * que cuenta o muestra reservas tiene que excluirla. Antes de este paso, GET /bookings las mostraba como "confirmed",
 * el plan (my-plans, tope al reservar, tope diario) las seguía contando y cancelar una reserva en una clase cancelada
 * subía a alguien de la lista de espera. Este script usa la API real, como la app, con cuentas, box, plan y clases
 * DESECHABLES, y comprueba (numeración de la matriz de PLAN-CANCELACION-CLASES.md):
 *   4. my-plans (plan por cantidad): una reserva en clase cancelada no cuenta como realizada ni como reservada.
 *   5. my-plans (plan ilimitado): igual.
 *   6. GET /class-sessions no devuelve la clase cancelada.
 *   7. Lo "próximo agendado" (clases futuras con myStatus confirmado, de donde sale "Tu próxima clase") salta a la siguiente.
 *   8. GET /bookings devuelve la reserva (y la de lista de espera) de una clase cancelada como "cancelled", nunca "confirmed".
 *   8b. (paso 6) esas reservas traen además className, date, startTime, durationMinutes y cancelReason; las vigentes no los traen.
 *   9. POST /bookings a una clase cancelada responde 400 "Esta clase fue cancelada.".
 *  10. POST /bookings/cancel en una clase cancelada responde 200 y NO sube a nadie de la lista de espera ni crea avisos
 *      (con una clase normal, como control, sí sube y avisa).
 *  10b/10c. Una reserva en clase cancelada no bloquea reservar otra el mismo día ni gasta el tope del plan al reservar.
 * Paso 3 (rutas POST /class-sessions/:id/cancel y /restore; matriz 1-3 y 11-22 más los tres agregados de Pía):
 *   1-3. Cancelar con inscritos y lista de espera: avisos con el NOMBRE REAL de la clase, fecha con mes, hora y motivo;
 *        auditoría (cancelled_at/by, cancel_reason, cancel_notified); sin avisar (notify=false); clase sin agendados.
 *   11-13. Cancelar dos veces, clase terminada (409), clase en curso (200).  14. Reactivar con y sin aviso previo (decisión 7).
 *   15-18. Alumno, admin de otro box, coach (propia / ajena / sin permiso / inactivo), dueño, sin sesión, clase inexistente.
 *   19. Reservar y cancelar a la vez, 10 veces.  20-22. Otro box no ve los avisos, leído lo guarda el servidor, menor de edad.
 *   (a) nombre real; (b) solo reservas vigentes (quien canceló la suya no recibe nada); (c) el coach asignado recibe el aviso
 *   cuando lo hace otra persona y no cuando se cancela él mismo.
 * super_admin NO se prueba aquí (no se crean roles de super admin de prueba); usa el mismo resolvePanelAccess de otras rutas.
 * El estado "cancelada" se pone directo en la base (la ruta de cancelar llega en el paso 3). Al terminar borra TODO lo que
 * creó (por id/box propio) y comprueba que los datos reales no cambiaron.
 *
 * Corre con: pnpm --filter @workspace/scripts check:class-cancellation
 * Necesita en el entorno: DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY y, opcional, API_URL
 * (por defecto https://api.wodplace.cl/api). Sale con código 1 si algo falla.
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
// u1..u6 alumnos (u1 es la DUEÑA del box); ad = administrador del box; c1..c4 = coaches; x1 = administrador de OTRO box
const USERS = ["u1", "u2", "u3", "u4", "u5", "u6", "ad", "c1", "c2", "c3", "c4", "x1"] as const;
type U = (typeof USERS)[number];
const email = (k: U) => `check-cancel-${k}@wodplace.test`;
const wid = (k: U) => `ccc-${k}`;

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
          `select (select count(*) from wodplace_notifications where box_id <> all($1::text[])) notificaciones,
                  (select count(*) from class_bookings where box_id <> all($1::text[])) reservas,
                  (select count(*) from class_sessions where box_id <> all($1::text[])) clases,
                  (select count(*) from plans where box_id <> all($1::text[])) planes,
                  (select count(*) from box_members where box_id <> all($1::text[])) miembros,
                  (select count(*) from user_roles) roles, (select count(*) from coaches where box_id <> all($1::text[])) coaches,
                  (select count(*) from wodplace_users where id not like 'ccc-%') usuarios`,
          [[BOX, BOX2]],
        )
      ).rows[0],
    );
  const antes = await realCounts();

  try {
    // ── Cuentas, box, planes
    for (const k of USERS) {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: "POST",
        headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email(k), password, email_confirm: true }),
      });
      const j: any = await r.json();
      if (!j.id) throw new Error(`No se pudo crear la cuenta de prueba ${k} (${r.status})`);
      authIds[k] = j.id;
      await sql("insert into wodplace_users(id,name,email,auth_user_id) values($1,$2,$3,$4)", [wid(k), `Ccc ${k}`, email(k), j.id]);
    }
    await sql("insert into boxes(id,name,owner_user_id) values($1,'Check Cancelacion',$2),($3,'Check Cancelacion 2',$4)", [BOX, authIds.u1, BOX2, authIds.x1]);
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

    await sql(
      "insert into plans(id,box_id,name,price,duration_days,classes_per_period,benefits,is_featured,is_active) values('ccc-plan8',$1,'Check Plan 8',1000,30,8,'{}',false,true),('ccc-planU',$1,'Check Plan Ilimitado',2000,30,null,'{}',false,true),('ccc-plan1',$1,'Check Plan 1',500,30,1,'{}',false,true)",
      [BOX],
    );
    await sql("update box_members set plan_id='ccc-plan8', next_payment_at=$1 where box_id=$2 and user_id=$3", [finPeriodo, BOX, wid("u1")]);
    await sql("update box_members set plan_id='ccc-planU', next_payment_at=$1 where box_id=$2 and user_id=$3", [finPeriodo, BOX, wid("u2")]);
    await sql("update box_members set plan_id='ccc-plan1', next_payment_at=$1 where box_id=$2 and user_id=$3", [finPeriodo, BOX, wid("u6")]);

    // Clases de los puntos 4 a 8: S3 pasada (hace 3 días, ya realizada), S1 (+2), S2 (+5), S4 (+6). u1 (plan 8) y u2 (ilimitado) en las cuatro.
    const sesiones: Array<[string, number]> = [["ccc-s3", -3], ["ccc-s1", 2], ["ccc-s2", 5], ["ccc-s4", 6]];
    for (const [id, off] of sesiones) {
      await sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values($1,$2,$3,$4,'07:00',60,10,'programada')", [id, BOX, `Check ${id}`, await dia(off)]);
      for (const k of ["u1", "u2"] as U[]) await sql("insert into class_bookings(id,session_id,user_id,status,box_id) values($1,$2,$3,'inscrito',$4)", [`ccc-b-${k}-${id}`, id, wid(k), BOX]);
    }
    // u3 en lista de espera de S2 (clase que se cancelará): su reserva también debe salir "cancelled", no "waiting"
    await sql("insert into class_bookings(id,session_id,user_id,status,box_id) values('ccc-b-u3-ccc-s2','ccc-s2',$1,'lista_espera',$2)", [wid("u3"), BOX]);

    const miPlan = async (k: U) => {
      const r = await api("GET", `/box-memberships/my-plans?userId=${wid(k)}`, jwt[k]);
      return (r.json.plans ?? []).find((p: any) => p.isSubscribed);
    };
    const upcomingConfirmed = async (k: U): Promise<string[]> => {
      const r = await api("GET", `/class-sessions?userId=${wid(k)}&from=${hoy}&to=${await dia(30)}`, jwt[k]);
      return (r.json as any[]).filter((s) => s.myStatus === "confirmed").map((s) => s.id).sort();
    };

    // ── Línea base (nada cancelado)
    // ESPERADO: plan 8: realizadas 1 (S3), reservadas 3 (S1,S2,S4), cupo gastado 4, quedan 4. Ilimitado: 1 y 3, sin tope.
    const base1 = await miPlan("u1");
    check("base. plan 8 sin cancelar: realizadas 1, reservadas 3, quedan 4", [base1?.classesCompletedInPeriod, base1?.classesReservedInPeriod, base1?.classesRemaining], [1, 3, 4]);
    check("base. u1 ve sus 3 clases próximas agendadas (S1, S2, S4)", await upcomingConfirmed("u1"), ["ccc-s1", "ccc-s2", "ccc-s4"]);

    // ── 4 y 5: cancelar S2 (futura)
    // ESPERADO: plan 8: realizadas 1, reservadas 2, quedan 5. Ilimitado: realizadas 1, reservadas 2, sin tope (null).
    await sql("update class_sessions set status='cancelada' where id='ccc-s2'");
    const c1 = await miPlan("u1");
    check("4. plan 8 con S2 cancelada: realizadas 1, reservadas 2, quedan 5 (la clase se devuelve)", [c1?.classesCompletedInPeriod, c1?.classesReservedInPeriod, c1?.classesRemaining], [1, 2, 5]);
    const c2 = await miPlan("u2");
    check("5. plan ilimitado con S2 cancelada: realizadas 1, reservadas 2, sin tope", [c2?.classesCompletedInPeriod, c2?.classesReservedInPeriod, c2?.classesRemaining], [1, 2, null]);
    // ESPERADO al cancelar también S3 (ya pasada): realizadas 0, quedan 6 (una cancelada nunca cuenta como realizada)
    await sql("update class_sessions set status='cancelada' where id='ccc-s3'");
    const c3 = await miPlan("u1");
    check("4. una clase pasada cancelada no cuenta como realizada: realizadas 0, reservadas 2, quedan 6", [c3?.classesCompletedInPeriod, c3?.classesReservedInPeriod, c3?.classesRemaining], [0, 2, 6]);

    // ── 6 y 7: agenda y próxima clase (S2 y S3 canceladas; ahora también S1, la más próxima)
    // ESPERADO: GET /class-sessions no trae S2 ni S3; con S1 también cancelada lo próximo agendado es solo S4.
    const lista = await api("GET", `/class-sessions?userId=${wid("u1")}&from=${await dia(-5)}&to=${await dia(30)}`, jwt.u1);
    const ids = (lista.json as any[]).map((s) => s.id).sort();
    check("6. la agenda de u1 no trae las clases canceladas (S2, S3), sí S1 y S4", [lista.status, ids], [200, ["ccc-s1", "ccc-s4"]]);
    await sql("update class_sessions set status='cancelada' where id='ccc-s1'");
    check("7. con la más próxima (S1) cancelada, lo próximo agendado salta a S4 (nunca una cancelada)", await upcomingConfirmed("u1"), ["ccc-s4"]);

    // ── 8: GET /bookings
    // ESPERADO: S1, S2, S3 -> "cancelled" (position null) para u1; S4 -> "confirmed". La espera de u3 en S2 -> "cancelled", no "waiting".
    const bk = await api("GET", `/bookings?userId=${wid("u1")}`, jwt.u1);
    const porSesion = Object.fromEntries((bk.json as any[]).map((b) => [b.sessionId, [b.status, b.position]]).sort((x, y) => String(x[0]).localeCompare(String(y[0]))));
    check("8. GET /bookings: las 3 canceladas salen 'cancelled' y la vigente 'confirmed'", [bk.status, porSesion], [200, { "ccc-s1": ["cancelled", null], "ccc-s2": ["cancelled", null], "ccc-s3": ["cancelled", null], "ccc-s4": ["confirmed", null] }]);
    const bk3 = await api("GET", `/bookings?userId=${wid("u3")}`, jwt.u3);
    check("8. la lista de espera de una clase cancelada sale 'cancelled', no 'waiting'", (bk3.json as any[]).map((b) => [b.sessionId, b.status, b.position]), [["ccc-s2", "cancelled", null]]);

    // 8b. (paso 6) GET /bookings agrega nombre, día, hora y motivo SOLO a las reservas de clases canceladas; las demás quedan igual.
    await sql("update class_sessions set cancel_reason='Se cortó la luz' where id='ccc-s2'");
    const bk8 = await api("GET", `/bookings?userId=${wid("u1")}`, jwt.u1);
    const rec = (sid: string) => (bk8.json as any[]).find((b) => b.sessionId === sid);
    check("8b. reserva de clase cancelada trae className, date, startTime, durationMinutes y cancelReason (motivo)", [rec("ccc-s2")?.className, rec("ccc-s2")?.date, rec("ccc-s2")?.startTime, rec("ccc-s2")?.durationMinutes, rec("ccc-s2")?.cancelReason], ["Check ccc-s2", await dia(5), "07:00", 60, "Se cortó la luz"]);
    check("8b. sin motivo, cancelReason viene null", [rec("ccc-s1")?.className, rec("ccc-s1")?.cancelReason], ["Check ccc-s1", null]);
    check("8b. una reserva vigente NO trae los campos nuevos y conserva los de siempre", [Object.keys(rec("ccc-s4") ?? {}).sort()], [["createdAt", "id", "position", "sessionId", "status", "userId"]]);
    check("8b. la lista de espera cancelada de u3 también trae los datos de la clase", [(await api("GET", `/bookings?userId=${wid("u3")}`, jwt.u3)).json[0]?.className], ["Check ccc-s2"]);
    const otroUsuario = await api("GET", `/bookings?userId=${wid("u1")}`, jwt.u2);
    check("8b. otra cuenta no puede leer las reservas de u1 (403)", otroUsuario.status, 403);
    await sql("update class_sessions set cancel_reason=null where id='ccc-s2'");

    // ── 9: reservar en una clase cancelada
    // ESPERADO: 400 y el mensaje "Esta clase fue cancelada."; no se crea ninguna reserva.
    const r9 = await api("POST", "/bookings", jwt.u4, { sessionId: "ccc-s2", userId: wid("u4") });
    check("9. reservar en una clase cancelada responde 400 'Esta clase fue cancelada.'", [r9.status, r9.json.error], [400, "Esta clase fue cancelada."]);
    check("9. y no crea ninguna reserva", (await sql("select count(*)::int n from class_bookings where session_id='ccc-s2' and user_id=$1", [wid("u4")])).rows[0].n, 0);

    // ── 10: cancelar la reserva propia en una clase cancelada no sube a nadie
    // ESPERADO: clase cancelada (cupo 1): u4 confirmada, u5 en espera. u4 cancela -> 200, estado "cancelled", promotedUserId null,
    //   u5 sigue en lista_espera y no se crea ninguna notificación. Control: clase normal igual -> u5 asciende y recibe la notificación.
    const futura = await dia(5); // dentro de la ventana de agendamiento (hoy..hoy+6)
    await sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values('ccc-x1',$1,'Check cupo 1 cancelada',$2,'18:00',60,1,'programada'),('ccc-x2',$1,'Check cupo 1 normal',$2,'19:00',60,1,'programada')", [BOX, futura]);
    const reservar = (k: U, sid: string) => api("POST", "/bookings", jwt[k], { sessionId: sid, userId: wid(k) });
    // u4 y u5 no pueden reservar dos clases el mismo día (tope diario): la clase normal va otro día
    await sql("update class_sessions set session_date=$1 where id='ccc-x2'", [await dia(6)]);
    const [a4, a5] = [await reservar("u4", "ccc-x1"), await reservar("u5", "ccc-x1")];
    check("10. preparación: u4 confirmada y u5 en lista de espera", [a4.json.status, a5.json.status], ["confirmed", "waiting"]);
    await sql("update class_sessions set status='cancelada' where id='ccc-x1'");
    const notif0 = (await sql("select count(*)::int n from wodplace_notifications where box_id=$1", [BOX])).rows[0].n;
    const k10 = await api("POST", "/bookings/cancel", jwt.u4, { sessionId: "ccc-x1", userId: wid("u4") });
    check("10. cancelar la reserva en una clase cancelada responde 200 'cancelled' sin promover a nadie", [k10.status, k10.json.status, k10.json.promotedUserId], [200, "cancelled", null]);
    check("10. u5 sigue en lista de espera (nadie subió) y no hay avisos nuevos", [(await sql("select status from class_bookings where session_id='ccc-x1' and user_id=$1", [wid("u5")])).rows[0]?.status, (await sql("select count(*)::int n from wodplace_notifications where box_id=$1", [BOX])).rows[0].n], ["lista_espera", notif0]);
    const [b4, b5] = [await reservar("u4", "ccc-x2"), await reservar("u5", "ccc-x2")];
    check("10. control (clase normal): u4 confirmada, u5 en espera", [b4.status, b4.json.status, b5.json.status], [200, "confirmed", "waiting"]);
    const kc = await api("POST", "/bookings/cancel", jwt.u4, { sessionId: "ccc-x2", userId: wid("u4") });
    check("10. control (clase normal): al cancelar, u5 asciende y recibe 'Te inscribimos en una clase'", [kc.status, kc.json.promotedUserId, (await sql("select title from wodplace_notifications where user_id=$1", [wid("u5")])).rows.map((x: any) => x.title)], [200, wid("u5"), ["Te inscribimos en una clase"]]);

    // ── 10b: una reserva en clase cancelada no bloquea otra el mismo día
    // ESPERADO: u3 tiene su espera en S2 cancelada (día +5); reservar otra clase ese día responde 200 y queda confirmada.
    await sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values('ccc-d1',$1,'Check mismo dia',$2,'20:00',60,10,'programada')", [BOX, await dia(5)]);
    const d1 = await reservar("u3", "ccc-d1");
    check("10b. una espera en clase cancelada no bloquea reservar otra el mismo día (tope diario)", [d1.status, d1.json.status], [200, "confirmed"]);

    // ── 10c: una reserva en clase cancelada no gasta el tope del plan al reservar
    // ESPERADO: u6 (plan de 1 clase) tiene su única clase en una clase cancelada; reservar otra responde 200 (sin el arreglo: 409 PLAN_LIMIT_REACHED).
    await sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values('ccc-p1',$1,'Check plan cancelada',$2,'08:00',60,10,'cancelada'),('ccc-p2',$1,'Check plan nueva',$3,'08:00',60,10,'programada')", [BOX, await dia(3), await dia(4)]);
    await sql("insert into class_bookings(id,session_id,user_id,status,box_id) values('ccc-b-u6-p1','ccc-p1',$1,'inscrito',$2)", [wid("u6"), BOX]);
    const p6 = await reservar("u6", "ccc-p2");
    check("10c. el tope del plan (1 clase) no cuenta la reserva de una clase cancelada", [p6.status, p6.json.status], [200, "confirmed"]);
    const p6b = await api("POST", "/bookings", jwt.u6, { sessionId: "ccc-s4", userId: wid("u6") });
    check("10c. control: ahora sí está en el tope (1 de 1) y otra reserva responde 409", [p6b.status, p6b.json.code], [409, "PLAN_LIMIT_REACHED"]);

    // ═════════════ PASO 3: rutas cancel y restore ═════════════
    // Roles de prueba (solo cuentas desechables; se borran al final y se comprueba que no quede ninguna fila)
    await sql("insert into user_roles(user_id,role,box_id) values($1,'box_admin',$2),($3,'box_admin',$4)", [authIds.ad, BOX, authIds.x1, BOX2]);
    const permisos = (edit: boolean) => JSON.stringify({ classes_edit: edit, classes_create: false, bookings_manage: true });
    const coachRow = async (k: U, id: string, edit: boolean, estado: string) => {
      await sql("insert into user_roles(user_id,role,box_id) values($1,'coach',$2)", [authIds[k], BOX]);
      await sql("insert into coaches(id,box_id,name,user_id,permissions,status) values($1,$2,$3,$4,$5::jsonb,$6)", [id, BOX, `Coach ${k}`, authIds[k], permisos(edit), estado]);
    };
    await coachRow("c1", "ccc-co1", true, "activo");
    await coachRow("c2", "ccc-co2", false, "activo");
    await coachRow("c3", "ccc-co3", true, "activo");
    await coachRow("c4", "ccc-co4", true, "inactivo");

    const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    const fechaTxt = (key: string) => {
      const [y, m, d] = key.split("-").map(Number);
      return `${DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d} de ${MESES[m - 1]}`;
    };
    const mk = async (id: string, off: number, name: string, coach: string | null = null, start = "19:00") =>
      sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status,coach_id) values($1,$2,$3,$4,$5,60,10,'programada',$6)", [id, BOX, name, await dia(off), start, coach]);
    const book = (sid: string, k: U, st = "inscrito") => sql("insert into class_bookings(id,session_id,user_id,status,box_id) values($1,$2,$3,$4,$5)", [`ccc-bk-${sid}-${k}`, sid, wid(k), st, BOX]);
    const cancelar = (k: U, sid: string, body?: unknown) => api("POST", `/class-sessions/${sid}/cancel`, jwt[k], body ?? {});
    const reactivar = (k: U, sid: string) => api("POST", `/class-sessions/${sid}/restore`, jwt[k], {});
    const avisos = async (sid: string) => (await sql("select user_id, title, body, kind, session_id, box_id from wodplace_notifications where session_id=$1 order by user_id, created_at", [sid])).rows;
    const estado = async (sid: string) => (await sql("select status, cancelled_at, cancelled_by::text cancelled_by, cancel_reason, cancel_notified from class_sessions where id=$1", [sid])).rows[0];

    // u3 es MENOR de edad (prueba 22): su aviso no debe llevar edad ni año
    await sql("update wodplace_users set birthdate = ($1::date - interval '10 years')::date where id=$2", [hoy, wid("u3")]);

    // ── 1 y (a), (b), (c): cancelar con inscritos y lista de espera; nombre real; coach asignado
    // ESPERADO: 200, notifiedCount 3 (u2, u3 inscritos; u5 en espera), bookings {2,1}. u4 canceló su reserva ANTES (fila borrada): 0 avisos.
    //   El coach c1 (asignado) recibe "Se canceló una clase tuya" porque cancela otra persona (ad). Texto con el nombre real "Yoga Suave".
    const f1 = await dia(14);
    await mk("ccc-n1", 14, "Yoga Suave", "ccc-co1");
    await book("ccc-n1", "u2"); await book("ccc-n1", "u3"); await book("ccc-n1", "u4"); await book("ccc-n1", "u5", "lista_espera");
    await sql("delete from class_bookings where session_id='ccc-n1' and user_id=$1", [wid("u4")]); // u4 canceló su reserva
    const c1r = await cancelar("ad", "ccc-n1", { reason: "Se cortó la luz" });
    check("1. cancelar con inscritos y espera: 200, 3 avisados, 2 inscritos y 1 en espera", [c1r.status, c1r.json.status, c1r.json.alreadyInState, c1r.json.notifiedCount, c1r.json.bookings], [200, "cancelada", false, 3, { confirmed: 2, waiting: 1 }]);
    const a1 = await avisos("ccc-n1");
    const textoN1 = `de Yoga Suave del ${fechaTxt(f1)} a las 19:00`;
    const enrolledBody = `Se canceló tu clase ${textoN1}. Esta clase no se descontará de tu plan. Motivo: Se cortó la luz.`;
    const waitingBody = `Se canceló la clase ${textoN1}, en la que estabas en lista de espera. Motivo: Se cortó la luz.`;
    const coachBody = `Se canceló la clase ${textoN1}. Motivo: Se cortó la luz.`;
    check("1. avisos exactos, con el nombre real, fecha con mes y hora (inscritos, espera y coach), con box_id y session_id", a1.map((x: any) => [x.user_id, x.title, x.body, x.kind, x.session_id, x.box_id === BOX]), [
      [wid("c1"), "Se canceló una clase tuya", coachBody, "class_cancelled", "ccc-n1", true],
      [wid("u2"), "Se canceló tu clase", enrolledBody, "class_cancelled", "ccc-n1", true],
      [wid("u3"), "Se canceló tu clase", enrolledBody, "class_cancelled", "ccc-n1", true],
      [wid("u5"), "Se canceló una clase", waitingBody, "class_cancelled", "ccc-n1", true],
    ]);
    check("(a) el texto lleva el nombre real de la clase, no uno fijo", a1.every((x: any) => x.body.includes("Yoga Suave") && !x.body.includes("CrossFit")), true);
    check("(b) quien canceló su reserva antes (u4) no recibe aviso", a1.filter((x: any) => x.user_id === wid("u4")).length, 0);
    check("22. el aviso del menor (u3) es el texto exacto: sin edad, año ni datos personales", a1.find((x: any) => x.user_id === wid("u3"))?.body === enrolledBody && !/edad|años|nacimiento|2016|2015/.test(enrolledBody), true);
    const e1 = await estado("ccc-n1");
    check("1. auditoría: estado cancelada, cancelled_at lleno, cancelled_by = quien canceló, motivo y aviso guardados", [e1.status, e1.cancelled_at !== null, e1.cancelled_by === authIds.ad, e1.cancel_reason, e1.cancel_notified], ["cancelada", true, true, "Se cortó la luz", true]);
    check("1. las reservas no se tocaron (siguen 2 inscritos y 1 en espera)", (await sql("select status, count(*)::int n from class_bookings where session_id='ccc-n1' group by 1 order by 1")).rows.map((x: any) => [x.status, x.n]), [["inscrito", 2], ["lista_espera", 1]]);

    // ── 11: cancelar dos veces
    // ESPERADO: 200 con alreadyInState y 0 avisos nuevos; cancelled_at no cambia.
    const c11 = await cancelar("ad", "ccc-n1");
    const e11 = await estado("ccc-n1");
    check("11. cancelar dos veces: 200, alreadyInState, 0 avisados, sin avisos nuevos y misma fecha de cancelación", [c11.status, c11.json.alreadyInState, c11.json.notifiedCount, (await avisos("ccc-n1")).length, e11.cancelled_at.getTime() === e1.cancelled_at.getTime()], [200, true, 0, 4, true]);

    // ── 14: reactivar con aviso previo (decisión 7)
    // ESPERADO: 200, estado programada, cancelled_* nulos, reservas intactas; avisan a u2, u3 (inscritos), u5 (espera) y al coach c1.
    const c14 = await reactivar("ad", "ccc-n1");
    const e14 = await estado("ccc-n1");
    check("14. reactivar: 200, programada y auditoría limpia", [c14.status, c14.json.status, c14.json.notifiedCount, e14.status, e14.cancelled_at, e14.cancelled_by, e14.cancel_reason, e14.cancel_notified], [200, "programada", 3, "programada", null, null, null, null]);
    const r14 = (await avisos("ccc-n1")).filter((x: any) => x.kind === "class_restored");
    check("14. avisos de reactivación (con aviso previo): inscritos, espera y coach, con el texto exacto", r14.map((x: any) => [x.user_id, x.title, x.body]), [
      [wid("c1"), "Se reactivó una clase tuya", `La clase ${textoN1} se reactivó.`],
      [wid("u2"), "La clase se reactivó", `La clase ${textoN1} se reactivó. Tu reserva sigue vigente.`],
      [wid("u3"), "La clase se reactivó", `La clase ${textoN1} se reactivó. Tu reserva sigue vigente.`],
      [wid("u5"), "La clase se reactivó", `La clase ${textoN1} se reactivó. Sigues en la lista de espera.`],
    ]);
    check("14. reactivar una clase que no está cancelada: 200, alreadyInState, sin avisos", await reactivar("ad", "ccc-n1").then((r) => [r.status, r.json.alreadyInState, r.json.notifiedCount]), [200, true, 0]);

    // ── 2 y 14 sin aviso: cancelar SIN avisar; reactivar tampoco avisa a los alumnos (decisión 7); el coach sí se entera
    // ESPERADO: cancelar notify=false: notifiedCount 0, cancel_notified false; solo el coach c1 recibe aviso (lo cancela otra persona);
    //   reactivar: 0 alumnos avisados; el coach recibe "Se reactivó una clase tuya".
    const f2 = await dia(15);
    await mk("ccc-n2", 15, "Halterofilia", "ccc-co1");
    await book("ccc-n2", "u2"); await book("ccc-n2", "u5", "lista_espera");
    const c2r = await cancelar("ad", "ccc-n2", { notify: false });
    check("2. cancelar sin avisar: 200, 0 alumnos avisados y cancel_notified false", [c2r.status, c2r.json.notifiedCount, (await estado("ccc-n2")).cancel_notified], [200, 0, false]);
    check("2. solo el coach asignado recibe aviso (con el nombre real Halterofilia)", (await avisos("ccc-n2")).map((x: any) => [x.user_id, x.title, x.body]), [[wid("c1"), "Se canceló una clase tuya", `Se canceló la clase de Halterofilia del ${fechaTxt(f2)} a las 19:00.`]]);
    const r2 = await reactivar("ad", "ccc-n2");
    check("14. reactivar tras 'No avisar': 200, 0 alumnos avisados; el coach sí", [r2.status, r2.json.notifiedCount, (await avisos("ccc-n2")).filter((x: any) => x.kind === "class_restored").map((x: any) => [x.user_id, x.title])], [200, 0, [[wid("c1"), "Se reactivó una clase tuya"]]]);

    // ── 3: clase sin agendados ni coach
    await mk("ccc-n3", 16, "Movilidad");
    const c3r = await cancelar("ad", "ccc-n3");
    check("3. clase sin agendados: 200, 0 avisados y 0 avisos creados", [c3r.status, c3r.json.notifiedCount, c3r.json.bookings, (await avisos("ccc-n3")).length], [200, 0, { confirmed: 0, waiting: 0 }, 0]);

    // ── 12 y 13: terminada (409) y en curso (200)
    // ESPERADO: clase de ayer: cancelar 409 SESSION_ENDED y el estado no cambia; una cancelada de ayer: reactivar 409. Clase que empezó hace 10 minutos: cancelar 200.
    await mk("ccc-n4", -1, "Terminada");
    const c12 = await cancelar("ad", "ccc-n4");
    check("12. cancelar una clase terminada: 409 SESSION_ENDED y no cambia nada", [c12.status, c12.json.code, (await estado("ccc-n4")).status], [409, "SESSION_ENDED", "programada"]);
    await sql("update class_sessions set status='cancelada' where id='ccc-n4'");
    const r12 = await reactivar("ad", "ccc-n4");
    check("12. reactivar una clase terminada: 409 y sigue cancelada", [r12.status, r12.json.code, (await estado("ccc-n4")).status], [409, "SESSION_ENDED", "cancelada"]);
    const min = (await sql("select (extract(hour from (now() at time zone 'America/Santiago')) * 60 + extract(minute from (now() at time zone 'America/Santiago')))::int m")).rows[0].m;
    if (min >= 15 && min <= 24 * 60 - 5) {
      const inicio = (await sql("select to_char((now() at time zone 'America/Santiago')::time - interval '10 minutes','HH24:MI') t")).rows[0].t;
      await mk("ccc-n5", 0, "En curso", null, inicio);
      const c13 = await cancelar("ad", "ccc-n5");
      check("13. cancelar una clase en curso (empezó hace 10 minutos): 200", [c13.status, (await estado("ccc-n5")).status], [200, "cancelada"]);
    } else console.log("OMITIDA 13 (muy cerca de la medianoche)");

    // ── motivo de 141 caracteres y datos inválidos
    await mk("ccc-n6", 17, "Validación");
    const v1 = await cancelar("ad", "ccc-n6", { reason: "x".repeat(141) });
    const v2 = await cancelar("ad", "ccc-n6", { notify: "si" });
    const v3 = await cancelar("ad", "ccc-n6", { reason: "x".repeat(140) });
    check("motivo: 141 caracteres → 400, notify inválido → 400, 140 caracteres → 200 y se guarda", [v1.status, v2.status, v3.status, (await estado("ccc-n6")).cancel_reason?.length], [400, 400, 200, 140]);

    // ── 15 y 16 y 18: quién NO puede
    // ESPERADO: alumnos (u2 inscrito, u5 sin nada), admin de OTRO box (x1), cuenta sin sesión y clase inexistente: 403/403/403/401/404; la clase no cambia.
    await mk("ccc-n7", 18, "Protegida", "ccc-co1");
    await book("ccc-n7", "u2");
    const noPuede = [
      ["alumno inscrito", await cancelar("u2", "ccc-n7")],
      ["alumno cualquiera", await cancelar("u5", "ccc-n7")],
      ["alumno reactivar", await reactivar("u2", "ccc-n7")],
      ["admin de otro box", await cancelar("x1", "ccc-n7")],
      ["admin de otro box reactivar", await reactivar("x1", "ccc-n7")],
    ] as const;
    check("15/16. alumno y administrador de otro box: 403 en cancelar y reactivar", noPuede.map(([n, r]) => [n, r.status]), noPuede.map(([n]) => [n, 403]));
    const sinSesion = await api("POST", "/class-sessions/ccc-n7/cancel", undefined, {});
    const inexistente = await cancelar("ad", "ccc-no-existe");
    check("18. sin sesión: 401; clase inexistente: 404", [sinSesion.status, inexistente.status], [401, 404]);
    check("15/16/18. la clase no cambió y no hay avisos", [(await estado("ccc-n7")).status, (await avisos("ccc-n7")).length], ["programada", 0]);

    // ── 17: coach
    // ESPERADO: c1 (permiso, clase propia) 200 y NO recibe aviso de su propia cancelación pero sí u2; c1 en la clase de c3: 403; c2 (sin classes_edit)
    //   en su propia clase: 403; c4 (inactivo) en su propia clase: 403; c3 en la suya: 200. La dueña (u1) cancela: 200.
    await mk("ccc-n8", 19, "Del coach 1", "ccc-co1"); await book("ccc-n8", "u2");
    await mk("ccc-n9", 19, "Del coach 3", "ccc-co3");
    await mk("ccc-n10", 20, "Del coach 2", "ccc-co2");
    await mk("ccc-n11", 20, "Del coach 4", "ccc-co4");
    await mk("ccc-n12", 21, "De la dueña");
    const k17 = [
      ["c1 en la clase de c3 (ajena)", await cancelar("c1", "ccc-n9"), 403],
      ["c2 sin classes_edit, clase propia", await cancelar("c2", "ccc-n10"), 403],
      ["c4 inactivo, clase propia", await cancelar("c4", "ccc-n11"), 403],
      ["c1 en una clase sin coach", await cancelar("c1", "ccc-n12"), 403],
      ["c1 en su propia clase", await cancelar("c1", "ccc-n8"), 200],
      ["c3 en su propia clase", await cancelar("c3", "ccc-n9"), 200],
      ["la dueña (u1)", await cancelar("u1", "ccc-n12"), 200],
    ] as const;
    check("17. coach: solo su clase y con classes_edit y activo; la dueña puede", k17.map(([n, r]) => [n, r.status]), k17.map(([n, , e]) => [n, e]));
    check("17. las clases con 403 no cambiaron", await Promise.all(["ccc-n10", "ccc-n11"].map(async (id) => (await estado(id)).status)), ["programada", "programada"]);
    check("(c) el coach que cancela su propia clase no recibe aviso; el alumno sí", (await avisos("ccc-n8")).map((x: any) => [x.user_id, x.title]), [[wid("u2"), "Se canceló tu clase"]]);

    // ── 19: reservar y cancelar a la vez (10 veces)
    // ESPERADO: ningún 500; si la reserva quedó, u3 tiene EXACTAMENTE 1 aviso de esa clase; si no quedó (400 "fue cancelada"), 0 avisos. Nunca reserva sin aviso.
    let incoherentes = 0, errores500 = 0;
    for (let i = 0; i < 10; i++) {
      const id = `ccc-r${i}`;
      await mk(id, 22 + i, "Carrera");
      const [rb, rc] = await Promise.all([api("POST", "/bookings", jwt.u3, { sessionId: id, userId: wid("u3") }), cancelar("ad", id)]);
      if (rb.status >= 500 || rc.status >= 500) errores500++;
      const reserva = (await sql("select count(*)::int n from class_bookings where session_id=$1 and user_id=$2", [id, wid("u3")])).rows[0].n;
      const nAvisos = (await avisos(id)).filter((x: any) => x.user_id === wid("u3")).length;
      if (reserva !== nAvisos || rc.status !== 200) incoherentes++;
    }
    check("19. reservar y cancelar a la vez ×10: 0 errores 500 y 0 reservas sin aviso (ni avisos sin reserva)", [errores500, incoherentes], [0, 0]);

    // ── 20 y 21: otro box no ve los avisos; leído lo guarda el servidor
    const otro = await api("GET", `/notifications?userId=${wid("x1")}`, jwt.x1);
    check("20. un usuario de otro box ve 0 avisos", [otro.status, (otro.json as any[]).length], [200, 0]);
    const lista2 = await api("GET", `/notifications?userId=${wid("u2")}`, jwt.u2);
    const delN1 = (lista2.json as any[]).find((n) => n.sessionId === "ccc-n1" && n.kind === "class_cancelled");
    check("21. la API entrega kind y sessionId del aviso de clase y viene sin leer", [lista2.status, delN1?.kind, delN1?.sessionId, delN1?.read], [200, "class_cancelled", "ccc-n1", false]);
    const leido = await api("POST", `/notifications/${delN1?.id}/read`, jwt.u2, { userId: wid("u2") });
    check("21. marcar leído lo guarda el servidor (read_at)", [leido.status, (await sql("select read_at is not null leido from wodplace_notifications where id=$1", [delN1?.id])).rows[0].leido], [204, true]);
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
    await q("delete from wodplace_users where id like 'ccc-%'", []);
    await q("delete from boxes where id = any($1)", [[BOX, BOX2]]);
    for (const id of Object.values(authIds)) {
      await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    }
    const restos = (
      await sql(
        `select (select count(*) from boxes where id = $1) cajas, (select count(*) from wodplace_users where id like 'ccc-%') usuarios,
                (select count(*) from class_sessions where box_id = $1) clases, (select count(*) from class_bookings where box_id = $1) reservas,
                (select count(*) from wodplace_notifications where box_id = $1) notificaciones, (select count(*) from plans where box_id = $1) planes,
                (select count(*) from box_members where box_id = $1) miembros,
                (select count(*) from coaches where box_id = $1) coaches,
                (select count(*) from user_roles where user_id = any($2::uuid[])) roles, (select count(*) from boxes where id = $3) cajas2`,
        [BOX, Object.values(authIds), BOX2],
      )
    ).rows[0];
    check("limpieza: no quedó nada de lo creado (cajas, usuarios, clases, reservas, avisos, planes, miembros, coaches, roles)", [restos.cajas, restos.cajas2, restos.usuarios, restos.clases, restos.reservas, restos.notificaciones, restos.planes, restos.miembros, restos.coaches, restos.roles], ["0", "0", "0", "0", "0", "0", "0", "0", "0", "0"]);
    const authRestos = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, { headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    const restosAuth = ((await authRestos.json()) as any).users?.filter((u: any) => String(u.email ?? "").startsWith("check-cancel-")).length;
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
