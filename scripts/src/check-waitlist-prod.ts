/**
 * Verificación CORTA de la lista de espera para correr contra PRODUCCIÓN justo después de desplegar (PLAN-LISTA-ESPERA.md).
 * Usa cuentas, un box, un plan, clases y reservas DESECHABLES, y comprueba lo esencial con la API real de producción:
 *   1. Las rutas nuevas existen y exigen sesión (sin sesión 401, no 404: si da 404 el despliegue aún no llegó).
 *   2. Cancelar la reserva propia sube a la primera de la lista y le llega "Te inscribimos en una clase".
 *   3. Se salta a quien no tiene clases en su plan (conserva su lugar y recibe el aviso de plan agotado).
 *   4. Quitar desde el panel (administrador desechable) sube a la siguiente; un alumno no puede (403).
 *   5. Clase sobrevendida: no sube nadie hasta que haya cupo real.
 *   6. GET /notifications entrega el tipo nuevo sin error.
 * Al terminar borra TODO lo que creó (por id/box propio) y comprueba 0 restos y que los datos reales no cambiaron.
 *
 * Corre con: pnpm --filter @workspace/scripts check:waitlist-prod
 * Necesita: DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. API_URL por defecto es producción (https://api.wodplace.cl/api).
 * Antes: confirmar en Render que ya está desplegado el commit con la lista de espera.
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
const USERS = ["a", "b", "c", "d", "e", "ad"] as const; // a..e alumnos (a = dueña del box), ad = administrador
type U = (typeof USERS)[number];
const email = (k: U) => `check-wlp-${k}@wodplace.test`;
const wid = (k: U) => `cwp-${k}`;
let ok = 0, bad = 0;
const check = (name: string, actual: unknown, expected: unknown) => {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { ok++; console.log(`OK   ${name}`); } else { bad++; console.log(`MAL  ${name}: obtuve ${a}, esperaba ${e}`); }
};
async function api(method: string, path: string, jwt?: string, body?: unknown) {
  const r = await fetch(`${API_URL}${path}`, { method, headers: { "Content-Type": "application/json", ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text().catch(() => "");
  let json: any = {};
  try { json = JSON.parse(text); } catch { /* sin cuerpo */ }
  return { status: r.status, json };
}

async function main() {
  console.log(`Verificando contra ${API_URL}`);
  const db = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await db.connect();
  const authIds: Partial<Record<U, string>> = {};
  const jwt: Partial<Record<U, string>> = {};
  const sql = (s: string, p: unknown[] = []) => db.query(s, p);
  const realCounts = async () => JSON.stringify((await sql(
    `select (select count(*) from wodplace_notifications where box_id <> $1) notificaciones, (select count(*) from class_bookings where box_id <> $1) reservas,
            (select count(*) from class_sessions where box_id <> $1) clases, (select count(*) from plans where box_id <> $1) planes,
            (select count(*) from box_members where box_id <> $1) miembros, (select count(*) from user_roles) roles,
            (select count(*) from wodplace_users where id not like 'cwp-%') usuarios`, [BOX])).rows[0]);
  const antes = await realCounts();
  try {
    for (const k of USERS) {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, { method: "POST", headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ email: email(k), password, email_confirm: true }) });
      const j: any = await r.json();
      if (!j.id) throw new Error(`No se pudo crear la cuenta de prueba ${k}`);
      authIds[k] = j.id;
      await sql("insert into wodplace_users(id,name,email,auth_user_id) values($1,$2,$3,$4)", [wid(k), `Cwp ${k}`, email(k), j.id]);
    }
    await sql("insert into boxes(id,name,owner_user_id) values($1,'Check Lista Espera Prod',$2)", [BOX, authIds.a]);
    for (const k of USERS) await sql("insert into box_members(box_id,user_id,status) values($1,$2,'activo')", [BOX, wid(k)]);
    await sql("insert into user_roles(user_id,role,box_id) values($1,'box_admin',$2)", [authIds.ad, BOX]);
    for (const k of USERS) {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: SERVICE_KEY!, "Content-Type": "application/json" }, body: JSON.stringify({ email: email(k), password }) });
      jwt[k] = ((await r.json()) as any).access_token;
      if (!jwt[k]) throw new Error(`No se pudo iniciar sesión con ${k}`);
    }
    const hoy: string = (await sql("select (now() at time zone 'America/Santiago')::date::text d")).rows[0].d;
    const dia = async (n: number): Promise<string> => (await sql("select ($1::date + $2::int)::text d", [hoy, n])).rows[0].d;
    await sql("insert into plans(id,box_id,name,price,duration_days,classes_per_period,benefits,is_featured,is_active) values('cwp-plan1',$1,'Plan 1',1000,30,1,'{}',false,true)", [BOX]);
    await sql("update box_members set plan_id='cwp-plan1', next_payment_at=$1 where box_id=$2 and user_id=$3", [await dia(20), BOX, wid("c")]);
    let seq = 0;
    const mk = async (id: string, off: number, cap: number) => sql("insert into class_sessions(id,box_id,name,session_date,start_time,duration_minutes,capacity,status) values($1,$2,$3,$4,'19:00',60,$5,'programada')", [id, BOX, `Prueba ${id}`, await dia(off), cap]);
    const book = (sid: string, k: U, st: string) => sql("insert into class_bookings(id,session_id,user_id,status,box_id,created_at) values($1,$2,$3,$4,$5, now() - ($6 || ' seconds')::interval)", [`cwp-bk-${sid}-${k}`, sid, wid(k), st, BOX, String(1000 - ++seq)]);
    const estados = async (sid: string) => Object.fromEntries((await sql("select user_id, status from class_bookings where session_id=$1 order by user_id", [sid])).rows.map((r: any) => [r.user_id.replace("cwp-", ""), r.status === "inscrito" ? "I" : "E"]));

    // 1. rutas nuevas desplegadas
    const r0 = await api("POST", "/class-sessions/cwp-no-existe/promote-waitlist");
    check("1. la ruta nueva existe y exige sesión (401; un 404 significa que el despliegue aún no llegó)", r0.status, 401);

    // 2 y 3. cancelar con lista; se salta a quien no tiene clases (c: plan de 1 clase y ya la usó)
    await mk("cwp-u", 1, 5); await book("cwp-u", "c", "inscrito"); // c ya usó su única clase
    await mk("cwp-1", 3, 1);
    await book("cwp-1", "b", "inscrito"); await book("cwp-1", "c", "lista_espera"); await book("cwp-1", "d", "lista_espera");
    const k1 = await api("POST", "/bookings/cancel", jwt.b, { sessionId: "cwp-1", userId: wid("b") });
    check("2/3. cancelar con lista: 200, se salta a c (sin clases en el plan) y sube d; c conserva su lugar", [k1.status, k1.json.promotedUserId, await estados("cwp-1")], [200, wid("d"), { c: "E", d: "I" }]);
    const av = (await sql("select user_id, title, kind from wodplace_notifications where session_id='cwp-1' order by user_id")).rows.map((x: any) => [x.user_id, x.title, x.kind]);
    check("2/3. d recibe 'Te inscribimos en una clase' y c recibe el aviso de plan agotado", av, [[wid("c"), "Había un cupo, pero tu plan no tiene clases", "waitlist_skipped"], [wid("d"), "Te inscribimos en una clase", "waitlist_promoted"]]);

    // 4. quitar desde el panel
    await mk("cwp-2", 4, 1); await book("cwp-2", "a", "inscrito"); await book("cwp-2", "e", "lista_espera");
    const neg = await api("POST", `/class-sessions/cwp-2/bookings/cwp-bk-cwp-2-a/remove`, jwt.e);
    check("4. un alumno no puede quitar (403) y no cambia nada", [neg.status, await estados("cwp-2")], [403, { a: "I", e: "E" }]);
    const rm = await api("POST", `/class-sessions/cwp-2/bookings/cwp-bk-cwp-2-a/remove`, jwt.ad);
    check("4. el administrador quita a la inscrita: 200 y sube la de la lista", [rm.status, rm.json.fill?.promotedUserIds, await estados("cwp-2")], [200, [wid("e")], { e: "I" }]);

    // 5. sobrevendida
    await mk("cwp-3", 5, 1); await book("cwp-3", "a", "inscrito"); await book("cwp-3", "b", "inscrito"); await book("cwp-3", "d", "lista_espera"); // 2 inscritas en aforo 1
    const c3 = await api("POST", "/bookings/cancel", jwt.a, { sessionId: "cwp-3", userId: wid("a") });
    check("5. clase sobrevendida (2 de 1): al bajar a 1 no sube nadie", [c3.status, c3.json.promotedUserId, (await estados("cwp-3")).d], [200, null, "E"]);

    // 6. avisos
    const lst = await api("GET", `/notifications?userId=${wid("d")}`, jwt.d);
    check("6. GET /notifications entrega el tipo nuevo sin error", [lst.status, (lst.json as any[]).some((n) => n.kind === "waitlist_promoted")], [200, true]);
  } finally {
    const q = async (s: string, p: unknown[]) => { try { await sql(s, p); } catch (e) { console.log("limpieza:", (e as Error).message.slice(0, 100)); } };
    await q("delete from wodplace_notifications where box_id = $1", [BOX]);
    await q("delete from class_bookings where box_id = $1", [BOX]);
    await q("delete from class_sessions where box_id = $1", [BOX]);
    await q("delete from user_roles where user_id = any($1::uuid[])", [Object.values(authIds)]);
    await q("delete from box_members where box_id = $1", [BOX]);
    await q("delete from plans where box_id = $1", [BOX]);
    await q("delete from wodplace_users where id like 'cwp-%'", []);
    await q("delete from boxes where id = $1", [BOX]);
    for (const id of Object.values(authIds)) await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    const r = (await sql(`select (select count(*) from boxes where id=$1) a, (select count(*) from wodplace_users where id like 'cwp-%') b, (select count(*) from class_sessions where box_id=$1) c,
      (select count(*) from class_bookings where box_id=$1) d, (select count(*) from wodplace_notifications where box_id=$1) e, (select count(*) from plans where box_id=$1) f,
      (select count(*) from box_members where box_id=$1) g, (select count(*) from user_roles where user_id = any($2::uuid[])) h`, [BOX, Object.values(authIds)])).rows[0];
    check("limpieza: 0 restos (box, usuarios, clases, reservas, avisos, planes, miembros, roles)", Object.values(r).map(Number), [0, 0, 0, 0, 0, 0, 0, 0]);
    const au = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, { headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` } });
    check("limpieza: 0 cuentas de acceso de prueba", ((await au.json()) as any).users?.filter((u: any) => String(u.email ?? "").startsWith("check-wlp-")).length, 0);
    check("los datos reales no cambiaron", await realCounts(), antes);
    await db.end();
  }
  console.log(`\nOK=${ok} MAL=${bad}`);
  process.exit(bad > 0 ? 1 : 0);
}
main().catch((e) => { console.error("ERROR:", (e as Error).message); process.exit(1); });
