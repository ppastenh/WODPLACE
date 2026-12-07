/**
 * Prueba de la migración 20261207120000_class_roster_function.sql (PLAN-PERMISOS-COACH.md, opción A).
 * TODO ocurre dentro de UNA transacción que SIEMPRE termina en ROLLBACK: nada queda en la base real.
 * Al final comprueba que los conteos son iguales y que las funciones quedaron exactamente como estaban (aplicada o no la v2).
 *
 *   pnpm --filter @workspace/scripts test:coach-roster   (necesita DATABASE_URL)
 *
 * Paso 0: reproduce el "?" (un coach sin members_view ve la reserva pero no al alumno).
 * Luego aplica la migración (dentro de la transacción) y prueba: coach propio, coach ajeno, coach de otro box, coach pausado,
 * administrador, administrador de otro box, alumno, sin sesión, lista mezclada, y que no salgan columnas sensibles.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";

const MIG_DIR = path.resolve(process.cwd(), "..", "supabase");
const sqlOf = (rel: string) => readFileSync(path.join(MIG_DIR, rel), "utf8").replace(/^s*begin;s*$/gim, "").replace(/^s*commit;s*$/gim, "");
const V1 = "migrations/20261207120000_class_roster_function.sql";
const V1_REVERT = "rollbacks/20261207120000_class_roster_function.revert.sql";
const V2 = "migrations/20261207140000_class_roster_v2_emergency_contact.sql";
const V2_REVERT = "rollbacks/20261207140000_class_roster_v2_emergency_contact.revert.sql";
const TABLES = ["boxes", "user_roles", "coaches", "wodplace_users", "box_members", "class_sessions", "class_bookings"];

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean, extra = "") {
  if (ok) passed++;
  else {
    failed++;
    console.error(`  FALLA: ${name} ${extra}`);
  }
}

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const U = { admin1: uuid(1), admin2: uuid(2), coachA: uuid(3), coachB: uuid(4), coachX: uuid(5), coachP: uuid(6), viewer: uuid(7), owner: uuid(8), coachM: uuid(9) };

async function counts(c: Client): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of TABLES) out[t] = Number((await c.query(`select count(*) from public.${t}`)).rows[0].count);
  out["auth.users"] = Number((await c.query(`select count(*) from auth.users`)).rows[0].count);
  return out;
}

const fnState = async (c: Client) => JSON.stringify((await c.query("select proname, md5(pg_get_functiondef(oid)) h from pg_proc where pronamespace = 'public'::regnamespace and proname in ('class_roster','class_student_emergency_contact') order by 1")).rows);

async function main() {
  const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await c.connect();
  const before = await counts(c);
  const fnBefore = await fnState(c);
  await c.query("begin");
  try {
    const as = async (uid: string | null) => {
      await c.query("reset role");
      if (uid === null) {
        await c.query("select set_config('request.jwt.claims', '', true)");
        await c.query("set local role anon");
      } else {
        await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid, role: "authenticated", aal: "aal1" })]);
        await c.query("set local role authenticated");
      }
    };
    const asAdmin = async () => { await c.query("reset role"); };

    // ---- datos desechables (dentro de la transacción) ----
    for (const id of Object.values(U)) await c.query("insert into auth.users (id, email) values ($1, $2)", [id, `roster-${id.slice(-2)}@wodplace.test`]);
    await c.query("insert into public.boxes (id, name, owner_user_id, status) values ('rb1','Box roster 1',$1,'activo'),('rb2','Box roster 2',$2,'activo')", [U.owner, U.owner]);
    const roles: [string, string, string][] = [
      [U.admin1, "box_admin", "rb1"], [U.admin2, "box_admin", "rb2"], [U.coachA, "coach", "rb1"], [U.coachB, "coach", "rb1"],
      [U.coachX, "coach", "rb2"], [U.coachP, "coach", "rb1"], [U.viewer, "alumno", "rb1"], [U.coachM, "coach", "rb1"],
    ];
    for (const [uid, role, box] of roles) await c.query("insert into public.user_roles (user_id, role, box_id) values ($1,$2,$3)", [uid, role, box]);
    const perms = JSON.stringify({ bookings_manage: true });
    await c.query(
      `insert into public.coaches (id, box_id, name, user_id, permissions, status) values
        ('rca','rb1','Coach A',$1,$6,'activo'),('rcb','rb1','Coach B',$2,$6,'activo'),('rcx','rb2','Coach X',$3,$6,'activo'),
        ('rcp','rb1','Coach Pausado',$4,$6,'pausado'),('rcm','rb1','Coach Miembros',$5,$7,'activo')`,
      [U.coachA, U.coachB, U.coachX, U.coachP, U.coachM, perms, JSON.stringify({ bookings_manage: true, members_view: true })],
    );
    // alumnos (uno con foto y nivel, un menor con fecha de nacimiento, uno con correo/teléfono para comprobar que no salen)
    await c.query(
      `insert into public.wodplace_users (id, name, email, avatar_url, rank, birthdate, phone, auth_user_id) values
        ('ru1','Alumna Uno','uno-roster@wodplace.test','https://x.test/uno.png','rx','1990-05-05','+56911111111',null),
        ('ru2','Alumno Menor','menor-roster@wodplace.test',null,'beginner','2014-03-03','+56922222222',null),
        ('ru3','Alumna Box Dos','tres-roster@wodplace.test',null,'scaled',null,null,null),
        ('ru4','Alumno Visor','visor-roster@wodplace.test',null,null,null,null,$1)`,
      [U.viewer],
    );
    await c.query("insert into public.box_members (box_id, user_id, status) values ('rb1','ru1','activo'),('rb1','ru2','activo'),('rb1','ru4','activo'),('rb2','ru3','activo')");
    await c.query("insert into public.contract_acceptances (user_id, box_id, emergency_contact_name, emergency_contact_phone, accepted_at, guardian_name) values ('ru1','rb1','Contacto Uno','+56933333333', now(), 'Apoderado Secreto')");
    await c.query("update public.box_members set emergency_contact_name = 'Contacto Dos', emergency_contact_phone = '+56944444444' where box_id = 'rb1' and user_id = 'ru2'");
    await c.query(
      `insert into public.class_sessions (id, box_id, name, session_date, start_time, capacity, coach_id, status) values
        ('rs1','rb1','Clase de A', current_date + 3,'19:00',10,'rca','programada'),
        ('rs2','rb1','Clase de B', current_date + 3,'20:00',10,'rcb','programada'),
        ('rs3','rb2','Clase de X', current_date + 3,'19:00',10,'rcx','programada'),
        ('rs4','rb1','Clase pausada', current_date + 3,'21:00',10,'rcp','programada')`,
    );
    await c.query(
      `insert into public.class_bookings (id, session_id, user_id, status, box_id) values
        ('rbk1','rs1','ru1','inscrito','rb1'),('rbk2','rs1','ru2','lista_espera','rb1'),('rbk3','rs2','ru1','inscrito','rb1'),
        ('rbk4','rs3','ru3','inscrito','rb2'),('rbk5','rs4','ru1','inscrito','rb1')`,
    );

    // ---- PASO 0: reproducir el "?" ----
    console.log("Paso 0: reproducir el '?'");
    const embed = `select b.id, u.name from public.class_bookings b left join public.wodplace_users u on u.id = b.user_id where b.session_id = 'rs1' order by b.id`;
    await as(U.coachA);
    const hoy = (await c.query(embed)).rows;
    check("coach A sin members_view ve las 2 reservas de su clase", hoy.length === 2, JSON.stringify(hoy));
    check("...pero los nombres llegan vacíos (el '?')", hoy.every((r) => r.name === null), JSON.stringify(hoy));
    await asAdmin(); // probamos el efecto de members_view dándoselo a A
    await c.query("update public.coaches set permissions = $1 where id = 'rca'", [JSON.stringify({ bookings_manage: true, members_view: true })]);
    await as(U.coachA);
    const conVista = (await c.query(embed)).rows;
    check("con members_view el nombre SÍ aparece (confirma la causa)", conVista.every((r) => r.name !== null), JSON.stringify(conVista));
    const fuga = (await c.query(`select email, phone, birthdate from public.wodplace_users where id = 'ru2'`)).rows[0];
    check("...y con members_view ese coach también lee correo, teléfono y nacimiento (el todo-o-nada)", !!fuga?.email && !!fuga?.phone && !!fuga?.birthdate);
    await asAdmin();
    await c.query("update public.coaches set permissions = $1 where id = 'rca'", [perms]);

    // ---- versión 1 (ya aplicada en la base real; aquí es idempotente) ----
    await asAdmin();
    await c.query(sqlOf(V1));
    const roster = async (uid: string | null, ids: string[]) => {
      await as(uid);
      try {
        return (await c.query("select * from public.class_roster($1::text[])", [ids])).rows as Record<string, unknown>[];
      } finally {
        await asAdmin();
      }
    };
    console.log("Versión 1 (línea base)");
    check("v1: coach de otra clase del mismo box ve 0 filas", (await roster(U.coachB, ["rs1"])).length === 0);
    await c.query(sqlOf(V1_REVERT));
    check("la reversa de v1 borra la función", Number((await c.query("select count(*) from pg_proc where proname='class_roster' and pronamespace='public'::regnamespace")).rows[0].count) === 0);
    await c.query(sqlOf(V1));

    // ---- versión 2 (la migración nueva) ----
    await c.query(sqlOf(V2));
    console.log("class_roster v2");
    const a = await roster(U.coachA, ["rs1"]);
    check("coach dueño: inscritos y lista de espera de su clase", a.length === 2, JSON.stringify(a));
    check("coach dueño: nombre, avatar y nivel", a.some((r) => r.name === "Alumna Uno" && r.avatar_url === "https://x.test/uno.png" && r.rank === "rx") && a.some((r) => r.name === "Alumno Menor"));
    const cols = Object.keys(a[0] ?? {}).sort().join(",");
    check("solo salen las columnas mínimas", cols === "attended,avatar_url,booking_id,created_at,name,rank,session_id,status,user_id", cols);
    check("ningún dato sensible en la respuesta", !JSON.stringify(a).match(/roster@|\+569|2014-|1990-|Contacto|Apoderado/));
    check("el coach sigue SIN poder leer wodplace_users directo", await (async () => { await as(U.coachA); const r = await c.query("select count(*) from public.wodplace_users where id='ru2'"); await asAdmin(); return Number(r.rows[0].count) === 0; })());

    const b = await roster(U.coachB, ["rs1"]);
    check("coach de OTRA clase del mismo box: ve solo los inscritos (1), sin lista de espera", b.length === 1 && b[0].status === "inscrito", JSON.stringify(b));
    check("...y solo el nombre (avatar, nivel y asistencia nulos)", b[0]?.name === "Alumna Uno" && b[0].avatar_url === null && b[0].rank === null && b[0].attended === null, JSON.stringify(b));
    check("...y no ve a la persona en lista de espera", !JSON.stringify(b).includes("Alumno Menor"));
    check("coach de otro box: 0 filas del box 1", (await roster(U.coachX, ["rs1", "rs2", "rs4"])).length === 0);
    check("coach de otro box: sí ve su propia clase completa", (await roster(U.coachX, ["rs3"])).length === 1);
    check("coach pausado: 0 filas (ni de su clase ni de las ajenas)", (await roster(U.coachP, ["rs1", "rs4"])).length === 0);
    check("admin del box: ve todo lo de su box con avatar", (await roster(U.admin1, ["rs1", "rs2", "rs4"])).length === 4);
    check("admin del box: 0 filas de otro box", (await roster(U.admin1, ["rs3"])).length === 0);
    check("admin de otro box: 0 filas del box 1", (await roster(U.admin2, ["rs1", "rs2"])).length === 0);
    check("alumno: 0 filas", (await roster(U.viewer, ["rs1", "rs2", "rs3"])).length === 0);
    check("lista mezclada (coach A): su clase completa (2) + inscritos ajenos del box (rs2: 1, rs4: 1) y nada de otro box", (await roster(U.coachA, ["rs1", "rs2", "rs3", "rs4"])).length === 4);
    check("lista vacía / clase inexistente: 0 filas", (await roster(U.coachA, [])).length === 0 && (await roster(U.coachA, ["no-existe"])).length === 0);
    await c.query("update public.class_sessions set status = 'cancelada' where id = 'rs2'");
    check("clase CANCELADA: otro coach del box ve 0 filas (como un alumno)", (await roster(U.coachA, ["rs2"])).length === 0);
    check("clase cancelada: el dueño y el admin siguen viéndola", (await roster(U.coachB, ["rs2"])).length === 1 && (await roster(U.admin1, ["rs2"])).length === 1);
    await c.query("update public.class_sessions set status = 'programada' where id = 'rs2'");

    await as(null);
    await c.query("savepoint sp");
    let anonError = "";
    try { await c.query("select * from public.class_roster('{rs1}'::text[])"); } catch (e) { anonError = (e as { code?: string }).code ?? "otro"; }
    await c.query("rollback to savepoint sp");
    await asAdmin();
    check("sin sesión (anon): permission denied en class_roster", anonError === "42501", anonError);

    // super admin
    const SA = uuid(10);
    await c.query("insert into auth.users (id, email) values ($1,'roster-sa@wodplace.test')", [SA]);
    await c.query("insert into public.user_roles (user_id, role, box_id) values ($1,'super_admin',null)", [SA]);
    const enforced = (await c.query("select public.app_setting_bool('require_aal2_for_super_admin') as v")).rows[0].v as boolean;
    const asSuper = async (aal: string) => { await c.query("reset role"); await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: SA, role: "authenticated", aal })]); await c.query("set local role authenticated"); };
    await asSuper(enforced ? "aal2" : "aal1");
    const sa = (await c.query("select * from public.class_roster('{rs1,rs3}'::text[])")).rows;
    const saEm = (await c.query("select public.class_student_emergency_contact('rs3','ru3') as r")).rows[0].r;
    await asAdmin();
    check("super admin: ve las clases de cualquier box", sa.length === 3, String(sa.length));
    check("super admin: ve el contacto de emergencia (ru3 no tiene datos: objeto con nulos)", saEm !== null && saEm.source === "admin", JSON.stringify(saEm));
    if (enforced) {
      await asSuper("aal1");
      const sa1 = (await c.query("select * from public.class_roster('{rs1,rs3}'::text[])")).rows;
      await asAdmin();
      check("super admin sin aal2: 0 filas (el aal2 obligatorio sigue mandando)", sa1.length === 0);
    }

    // ---- contacto de emergencia ----
    console.log("class_student_emergency_contact");
    const em = async (uid: string | null, session: string, user: string) => {
      await as(uid);
      try { return (await c.query("select public.class_student_emergency_contact($1,$2) as r", [session, user])).rows[0].r as Record<string, unknown> | null; } finally { await asAdmin(); }
    };
    const own = await em(U.coachA, "rs1", "ru1");
    check("coach dueño ve el contacto del contrato (nombre y teléfono)", own?.name === "Contacto Uno" && own?.phone === "+56933333333" && own?.source === "contrato", JSON.stringify(own));
    check("...y SOLO esas tres claves, sin apoderado ni nada más", Object.keys(own ?? {}).sort().join(",") === "name,phone,source" && !JSON.stringify(own).includes("Apoderado"));
    const ownWait = await em(U.coachA, "rs1", "ru2");
    check("coach dueño: también de quien está en lista de espera (dato escrito por el admin)", ownWait?.name === "Contacto Dos" && ownWait?.phone === "+56944444444" && ownWait?.source === "admin", JSON.stringify(ownWait));
    check("coach de OTRA clase del mismo box: null", (await em(U.coachB, "rs1", "ru1")) === null);
    check("coach de otro box: null", (await em(U.coachX, "rs1", "ru1")) === null);
    check("coach pausado: null (incluso en su clase)", (await em(U.coachP, "rs4", "ru1")) === null);
    check("alumno: null", (await em(U.viewer, "rs1", "ru1")) === null);
    check("coach dueño pidiendo a alguien que NO está en esa clase: null", (await em(U.coachA, "rs1", "ru3")) === null);
    check("coach dueño con la clase de otro coach: null", (await em(U.coachA, "rs2", "ru1")) === null);
    const adm = await em(U.admin1, "rs1", "ru1");
    check("admin del box: ve el contacto", adm?.name === "Contacto Uno", JSON.stringify(adm));
    check("admin de otro box: null", (await em(U.admin2, "rs1", "ru1")) === null);
    await c.query("update public.class_sessions set status = 'cancelada' where id = 'rs1'");
    check("clase cancelada: null incluso para el dueño", (await em(U.coachA, "rs1", "ru1")) === null);
    await c.query("update public.class_sessions set status = 'programada' where id = 'rs1'");
    await as(null);
    await c.query("savepoint sp2");
    let anonEm = "";
    try { await c.query("select public.class_student_emergency_contact('rs1','ru1')"); } catch (e) { anonEm = (e as { code?: string }).code ?? "otro"; }
    await c.query("rollback to savepoint sp2");
    await asAdmin();
    check("sin sesión (anon): permission denied en el contacto de emergencia", anonEm === "42501", anonEm);

    // ---- las dos redes de seguridad, sobre las dos funciones ----
    console.log("Grants e inlining de super_admin");
    for (const fn of ["class_roster", "class_student_emergency_contact"]) {
      const f = (await c.query(
        `select p.prosecdef, has_function_privilege('anon', p.oid, 'EXECUTE') as anon_x, has_function_privilege('authenticated', p.oid, 'EXECUTE') as auth_x,
                has_function_privilege('public', p.oid, 'EXECUTE') as public_x, p.prosrc, p.proconfig
           from pg_proc p where p.proname = $1 and p.pronamespace = 'public'::regnamespace`, [fn])).rows[0];
      check(`${fn}: SECURITY DEFINER`, f.prosecdef === true);
      check(`${fn}: anon y PUBLIC sin EXECUTE; authenticated con EXECUTE`, f.anon_x === false && f.public_x === false && f.auth_x === true, JSON.stringify(f));
      check(`${fn}: no escribe role = super_admin por su cuenta`, !/'super_admin'/i.test(f.prosrc));
      check(`${fn}: search_path fijo`, !!(f.proconfig as string[] | null)?.some((x) => x.startsWith("search_path=")));
    }

    // ---- la reversa de v2 deja la versión 1 ----
    await c.query(sqlOf(V2_REVERT));
    check("reversa v2: la función de contacto ya no existe", Number((await c.query("select count(*) from pg_proc where proname='class_student_emergency_contact' and pronamespace='public'::regnamespace")).rows[0].count) === 0);
    check("reversa v2: class_roster vuelve a v1 (coach de otra clase ve 0 filas)", (await roster(U.coachB, ["rs1"])).length === 0);
    check("reversa v2: el dueño sigue viendo lo de siempre (2 filas)", (await roster(U.coachA, ["rs1"])).length === 2);
  } finally {
    await c.query("rollback");
  }

  const after = await counts(c);
  check("datos reales sin cambios (conteos iguales)", JSON.stringify(before) === JSON.stringify(after), `${JSON.stringify(before)} vs ${JSON.stringify(after)}`);
  check("tras el ROLLBACK las funciones quedaron EXACTAMENTE como estaban (mismo código)", (await fnState(c)) === fnBefore, `${fnBefore} vs ${await fnState(c)}`);
  const live = (await c.query("select p.prosecdef, has_function_privilege('anon', p.oid, 'EXECUTE') as anon_x, has_function_privilege('public', p.oid, 'EXECUTE') as public_x from pg_proc p where p.proname = 'class_roster' and p.pronamespace = 'public'::regnamespace")).rows[0];
  check("la función class_roster existe en la base real, es SECURITY DEFINER y sin EXECUTE para anon ni PUBLIC", !!live && live.prosecdef === true && live.anon_x === false && live.public_x === false, JSON.stringify(live));
  const rest = (await c.query("select (select count(*) from public.boxes where id in ('rb1','rb2')) + (select count(*) from auth.users where email like 'roster-%@wodplace.test') as n")).rows[0].n;
  check("0 restos de datos de prueba", Number(rest) === 0);
  await c.end();
  console.log(`\n${passed} bien, ${failed} con falla.`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
