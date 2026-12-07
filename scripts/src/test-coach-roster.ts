/**
 * Prueba de la migración 20261207120000_class_roster_function.sql (PLAN-PERMISOS-COACH.md, opción A).
 * TODO ocurre dentro de UNA transacción que SIEMPRE termina en ROLLBACK: nada queda en la base real.
 * Al final comprueba que los conteos de las tablas tocadas son iguales y que la función no existe.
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

const MIGRATION = path.resolve(process.cwd(), "..", "supabase", "migrations", "20261207120000_class_roster_function.sql");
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

async function main() {
  const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await c.connect();
  const before = await counts(c);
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

    // ---- aplicar la migración (dentro de la transacción) ----
    const sql = readFileSync(MIGRATION, "utf8").replace(/^\s*begin;\s*$/gim, "").replace(/^\s*commit;\s*$/gim, "");
    await asAdmin();
    await c.query(sql);

    console.log("Función class_roster");
    const roster = async (uid: string | null, ids: string[]) => {
      await as(uid);
      try {
        return (await c.query("select * from public.class_roster($1::text[])", [ids])).rows as Record<string, unknown>[];
      } finally {
        await asAdmin();
      }
    };

    const a = await roster(U.coachA, ["rs1"]);
    check("coach propio: ve inscrito y lista de espera de su clase", a.length === 2, JSON.stringify(a));
    check("coach propio: ve nombre, avatar y nivel", a.some((r) => r.name === "Alumna Uno" && r.avatar_url === "https://x.test/uno.png" && r.rank === "rx") && a.some((r) => r.name === "Alumno Menor"));
    const cols = Object.keys(a[0] ?? {}).sort().join(",");
    check("solo salen las columnas mínimas (sin correo, teléfono, nacimiento)", cols === "attended,avatar_url,booking_id,created_at,name,rank,session_id,status,user_id", cols);
    check("ningún valor sensible en la respuesta", !JSON.stringify(a).match(/roster@|\+569|2014-|1990-/));
    check("coach propio sigue SIN poder leer wodplace_users directo (la función no abrió nada)", await (async () => { await as(U.coachA); const r = await c.query("select count(*) from public.wodplace_users where id='ru2'"); await asAdmin(); return Number(r.rows[0].count) === 0; })());

    check("coach ajeno (mismo box, otra clase): 0 filas de la clase de A", (await roster(U.coachB, ["rs1"])).length === 0);
    check("coach ajeno: sí ve la suya", (await roster(U.coachB, ["rs2"])).length === 1);
    check("coach de otro box: 0 filas de la clase de A", (await roster(U.coachX, ["rs1"])).length === 0);
    check("coach de otro box: sí ve la suya", (await roster(U.coachX, ["rs3"])).length === 1);
    check("coach pausado: 0 filas incluso de su clase", (await roster(U.coachP, ["rs4"])).length === 0);
    check("admin del box: ve las clases de su box", (await roster(U.admin1, ["rs1", "rs2", "rs4"])).length === 4);
    check("admin del box: 0 filas de otro box", (await roster(U.admin1, ["rs3"])).length === 0);
    check("admin de otro box: 0 filas del box 1", (await roster(U.admin2, ["rs1", "rs2"])).length === 0);
    check("alumno: 0 filas (ni de su box)", (await roster(U.viewer, ["rs1", "rs2", "rs3"])).length === 0);
    check("lista mezclada (propia + ajena + otro box): solo vuelve la propia", (await roster(U.coachA, ["rs1", "rs2", "rs3", "rs4"])).length === 2);
    check("lista vacía: 0 filas", (await roster(U.coachA, [])).length === 0);
    check("clase inexistente: 0 filas", (await roster(U.coachA, ["no-existe"])).length === 0);

    // sin sesión: ni siquiera puede ejecutar la función
    await as(null);
    await c.query("savepoint sp");
    let anonError = "";
    try {
      await c.query("select * from public.class_roster('{rs1}'::text[])");
    } catch (e) {
      anonError = (e as { code?: string }).code ?? "otro";
    }
    await c.query("rollback to savepoint sp");
    await asAdmin();
    check("sin sesión (anon): permission denied (42501)", anonError === "42501", anonError);

    // super admin: usa is_super_admin(); aal2 no es obligatorio en esta prueba si el interruptor global está apagado
    const SA = uuid(10);
    await c.query("insert into auth.users (id, email) values ($1,'roster-sa@wodplace.test')", [SA]);
    await c.query("insert into public.user_roles (user_id, role, box_id) values ($1,'super_admin',null)", [SA]);
    const enforced = (await c.query("select public.app_setting_bool('require_aal2_for_super_admin') as v")).rows[0].v as boolean;
    await c.query("reset role");
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: SA, role: "authenticated", aal: enforced ? "aal2" : "aal1" })]);
    await c.query("set local role authenticated");
    const sa = (await c.query("select * from public.class_roster('{rs1,rs3}'::text[])")).rows;
    await asAdmin();
    check("super admin: ve las clases de cualquier box", sa.length === 3, String(sa.length));
    if (enforced) {
      await c.query("reset role");
      await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: SA, role: "authenticated", aal: "aal1" })]);
      await c.query("set local role authenticated");
      const sa1 = (await c.query("select * from public.class_roster('{rs1,rs3}'::text[])")).rows;
      await asAdmin();
      check("super admin sin aal2: 0 filas (el aal2 obligatorio sigue mandando)", sa1.length === 0);
    }

    // ---- las dos redes de seguridad, sobre la función nueva (la prueba de los scripts reales corre aparte) ----
    console.log("Grants e inlining de super_admin");
    const f = (await c.query(
      `select p.prosecdef, has_function_privilege('anon', p.oid, 'EXECUTE') as anon_x, has_function_privilege('authenticated', p.oid, 'EXECUTE') as auth_x,
              has_function_privilege('public', p.oid, 'EXECUTE') as public_x, p.prosrc
         from pg_proc p where p.proname = 'class_roster' and p.pronamespace = 'public'::regnamespace`,
    )).rows[0];
    check("es SECURITY DEFINER", f.prosecdef === true);
    check("anon y PUBLIC sin EXECUTE; authenticated con EXECUTE", f.anon_x === false && f.public_x === false && f.auth_x === true, JSON.stringify(f));
    check("no escribe `role = 'super_admin'` por su cuenta", !/'super_admin'/i.test(f.prosrc));
    const cfg = (await c.query("select proconfig from pg_proc where proname='class_roster' and pronamespace='public'::regnamespace")).rows[0].proconfig as string[] | null;
    check("search_path fijo", !!cfg?.some((x) => x.startsWith("search_path=")));

    // ---- la reversa también se prueba (dentro de la transacción) ----
    const rev = readFileSync(path.resolve(process.cwd(), "..", "supabase", "rollbacks", "20261207120000_class_roster_function.revert.sql"), "utf8").replace(/^\s*begin;\s*$/gim, "").replace(/^\s*commit;\s*$/gim, "");
    await c.query(rev);
    const gone = (await c.query("select count(*) from pg_proc where proname='class_roster' and pronamespace='public'::regnamespace")).rows[0].count;
    check("la reversa borra la función", Number(gone) === 0);
  } finally {
    await c.query("rollback");
  }

  const after = await counts(c);
  check("datos reales sin cambios (conteos iguales)", JSON.stringify(before) === JSON.stringify(after), `${JSON.stringify(before)} vs ${JSON.stringify(after)}`);
  const exists = (await c.query("select count(*) from pg_proc where proname='class_roster' and pronamespace='public'::regnamespace")).rows[0].count;
  check("tras el ROLLBACK la función NO existe en la base real", Number(exists) === 0);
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
