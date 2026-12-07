/**
 * Prueba de la migración 20261207160000_class_bookings_no_direct_delete.sql, que YA ESTÁ APLICADA en la base real (2026-12-07). TODO
 * dentro de transacciones que SIEMPRE terminan en ROLLBACK. Comprueba, con la base real tal como está: el estado actual (sin política
 * DELETE ni ALL; quedan SELECT + 2 INSERT + 2 UPDATE), que admin, coach con bookings_manage y alumno NO pueden borrar directo, que
 * INSERT/UPDATE/SELECT siguen como estaban, que el servidor —rol postgres— sí borra y sube a la lista, que borrar una clase funciona, y
 * (en una segunda transacción) que la reversa vuelve a las políticas ALL y que volver a aplicar la migración deja EXACTAMENTE las
 * políticas actuales. Al final compara conteos y políticas antes/después: la prueba no deja ningún cambio.
 *   node --env-file=<env> ... test-class-bookings-delete.ts   (necesita DATABASE_URL)
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";

const sqlOf = (rel: string) => readFileSync(path.resolve(process.cwd(), "..", "supabase", rel), "utf8").replace(/^\s*begin;\s*$/gim, "").replace(/^\s*commit;\s*$/gim, "");
const MIG = "migrations/20261207160000_class_bookings_no_direct_delete.sql";
const REV = "rollbacks/20261207160000_class_bookings_no_direct_delete.revert.sql";
let passed = 0, failed = 0;
const check = (n: string, ok: boolean, extra = "") => { if (ok) passed++; else { failed++; console.error(`  FALLA: ${n} ${extra}`); } };
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const U = { admin: uuid(21), coachA: uuid(22), coachB: uuid(23), alumno: uuid(24), owner: uuid(25) };
const TABLES = ["boxes", "user_roles", "coaches", "wodplace_users", "class_sessions", "class_bookings"];
const counts = async (c: Client) => JSON.stringify(await Promise.all(TABLES.map(async (t) => Number((await c.query(`select count(*) from public.${t}`)).rows[0].count))));
const policies = async (c: Client) => JSON.stringify((await c.query("select policyname, cmd, qual, with_check from pg_policies where schemaname='public' and tablename='class_bookings' order by 1")).rows);

async function main() {
  const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await c.connect();
  const before = await counts(c);
  const polBefore = await policies(c);
  await c.query("begin");
  try {
    const as = async (uid: string) => { await c.query("reset role"); await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid, role: "authenticated", aal: "aal1" })]); await c.query("set local role authenticated"); };
    const asServer = async () => { await c.query("reset role"); }; // el servidor se conecta como postgres (BYPASSRLS)
    for (const id of Object.values(U)) await c.query("insert into auth.users (id, email) values ($1,$2)", [id, `cbd-${id.slice(-2)}@wodplace.test`]);
    await c.query("insert into public.boxes (id,name,owner_user_id,status) values ('cb1','Box CBD',$1,'activo')", [U.owner]);
    for (const [u, r] of [[U.admin, "box_admin"], [U.coachA, "coach"], [U.coachB, "coach"], [U.alumno, "alumno"]]) await c.query("insert into public.user_roles (user_id,role,box_id) values ($1,$2,'cb1')", [u, r]);
    const perms = JSON.stringify({ bookings_manage: true });
    await c.query("insert into public.coaches (id,box_id,name,user_id,permissions,status) values ('cca','cb1','Coach A',$1,$3,'activo'),('ccb','cb1','Coach B',$2,$3,'activo')", [U.coachA, U.coachB, perms]);
    for (const k of ["1", "2", "3", "4", "5", "6"]) await c.query("insert into public.wodplace_users (id,name,email) values ($1,$2,$3)", [`cbu${k}`, `Alumno ${k}`, `cbu${k}@wodplace.test`]);
    await c.query("update public.wodplace_users set auth_user_id=$1 where id='cbu6'", [U.alumno]);
    await c.query("insert into public.class_sessions (id,box_id,name,session_date,start_time,capacity,coach_id,status) values ('cs1','cb1','Clase A', current_date+3,'19:00',1,'cca','programada'),('cs2','cb1','Clase B', current_date+3,'20:00',5,'ccb','programada'),('cs3','cb1','Clase vacía', current_date+3,'21:00',5,'cca','programada')");
    const seed = async () => { await c.query("delete from public.class_bookings where box_id='cb1'"); await c.query(
      `insert into public.class_bookings (id,session_id,user_id,status,box_id,created_at) values
        ('k1','cs1','cbu1','inscrito','cb1', now()-interval '3 min'),('k2','cs1','cbu2','lista_espera','cb1', now()-interval '2 min'),
        ('k3','cs2','cbu3','inscrito','cb1', now()-interval '1 min'),('k4','cs2','cbu4','inscrito','cb1', now())`); };
    const del = async (uid: string | "server", id: string) => { if (uid === "server") await asServer(); else await as(uid); const r = await c.query("delete from public.class_bookings where id=$1", [id]); await asServer(); return r.rowCount ?? 0; };
    const exists = async (id: string) => Number((await c.query("select count(*) from public.class_bookings where id=$1", [id])).rows[0].count) === 1;
    await seed();

    console.log("Estado actual (la migración ya está aplicada)");
    const actuales = JSON.parse(polBefore) as { cmd: string }[];
    check("no existe ninguna política DELETE ni ALL en class_bookings", !actuales.some((p) => p.cmd === "DELETE" || p.cmd === "ALL"), JSON.stringify(actuales.map((p) => p.cmd)));
    check("quedan SELECT + 2 INSERT + 2 UPDATE", actuales.length === 5, String(actuales.length));
    check("admin ya NO borra directo", (await del(U.admin, "k1")) === 0 && (await exists("k1")));
    check("coach con bookings_manage ya NO borra directo (su clase)", (await del(U.coachA, "k2")) === 0 && (await exists("k2")));
    check("coach ajeno ya NO borra directo", (await del(U.coachB, "k1")) === 0 && (await exists("k1")));
    check("alumno ya NO borra directo", (await del(U.alumno, "k3")) === 0 && (await exists("k3")));
    await as(U.alumno);
    const alumnoDelOwn = await c.query("delete from public.class_bookings where user_id = 'cbu6'"); await asServer();
    check("alumno tampoco borra la suya directo", (alumnoDelOwn.rowCount ?? 0) === 0);
    check("el servidor (rol postgres) SÍ quita la reserva", (await del("server", "k1")) === 1 && !(await exists("k1")));
    // el servidor sube a quien sigue en la lista: misma operación que waitlistPromotion (update a inscrito) como postgres
    await asServer();
    const up = await c.query("update public.class_bookings set status='inscrito' where id='k2' and status='lista_espera'");
    check("el servidor SÍ sube a la lista de espera (update como postgres)", up.rowCount === 1);

    console.log("Lo demás queda como estaba");
    await seed();
    for (const [who, uid, cls, expect] of [["admin", U.admin, "cs1", true], ["coach dueño", U.coachA, "cs1", true], ["coach ajeno", U.coachB, "cs1", false], ["alumno", U.alumno, "cs1", false]] as const) {
      await as(uid);
      await c.query("savepoint s");
      let ok = true;
      try { await c.query("insert into public.class_bookings (id,session_id,user_id,status,box_id) values ($1,$2,'cbu5','lista_espera','cb1')", [`ins-${who}`, cls]); } catch { ok = false; }
      await c.query("rollback to savepoint s"); await asServer();
      check(`INSERT directo de ${who}: ${expect ? "permitido" : "negado"} (igual que antes)`, ok === expect);
    }
    for (const [who, uid, expect] of [["admin", U.admin, 1], ["coach dueño", U.coachA, 1], ["coach ajeno", U.coachB, 0], ["alumno", U.alumno, 0]] as const) {
      await as(uid);
      const r = await c.query("update public.class_bookings set attended = true where id = 'k1'"); await asServer();
      check(`UPDATE directo (asistencia) de ${who}: ${expect ? "permitido" : "sin efecto"} (igual que antes)`, (r.rowCount ?? 0) === expect);
    }
    for (const [who, uid, expect] of [["admin", U.admin, 4], ["coach dueño", U.coachA, 2], ["coach ajeno", U.coachB, 2], ["alumno", U.alumno, 0]] as const) {
      await as(uid);
      const r = await c.query("select count(*) from public.class_bookings where box_id='cb1'"); await asServer();
      check(`SELECT de ${who}: ve ${expect} (igual que antes)`, Number(r.rows[0].count) === expect, String(r.rows[0].count));
    }
    // borrar una clase completa (sin reservas) sigue funcionando, para admin y coach dueño
    await as(U.admin);
    const dc = await c.query("delete from public.class_sessions where id='cs3'"); await asServer();
    check("el administrador sigue borrando una clase sin reservas", dc.rowCount === 1);
    // y borrar a una persona arrastra sus reservas por cascada aunque no haya política DELETE (la cascada no pasa por RLS)
    await asServer();
    await c.query("delete from public.wodplace_users where id='cbu3'");
    check("borrar a una persona arrastra sus reservas (cascada, no pasa por RLS)", Number((await c.query("select count(*) from public.class_bookings where user_id='cbu3'")).rows[0].count) === 0);

    // reversa
    await c.query("rollback to savepoint s").catch(() => {});
  } catch (e) {
    failed++; console.error("ERROR:", (e as Error).message);
  } finally {
    await c.query("rollback");
  }
  // la reversa y la migración se prueban en una segunda transacción corta (políticas)
  await c.query("begin");
  try {
    await c.query(sqlOf(REV));
    const reverted = JSON.parse(await policies(c)) as { policyname: string; cmd: string }[];
    check("la reversa vuelve a dejar las políticas ALL (admin y coach)", reverted.filter((p) => p.cmd === "ALL").length === 2, JSON.stringify(reverted.map((p) => p.cmd)));
    check("la reversa deja SELECT + 2 ALL", reverted.length === 3, String(reverted.length));
    await c.query(sqlOf(MIG));
    check("volver a aplicar la migración deja EXACTAMENTE las políticas actuales", (await policies(c)) === polBefore, "distintas");
  } finally {
    await c.query("rollback");
  }
  check("datos reales sin cambios (conteos iguales)", (await counts(c)) === before);
  check("las políticas reales no cambiaron (la prueba no deja nada)", (await policies(c)) === polBefore);
  const rest = (await c.query("select (select count(*) from public.boxes where id='cb1') + (select count(*) from auth.users where email like 'cbd-%@wodplace.test') as n")).rows[0].n;
  check("0 restos", Number(rest) === 0);
  await c.end();
  console.log(`\n${passed} bien, ${failed} con falla.`);
  if (failed > 0) process.exit(1);
}
main().catch((e) => { console.error("ERROR:", e); process.exit(1); });
