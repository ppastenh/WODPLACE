-- ============================================================================
-- Lista mínima de alumnos de una clase para el coach: public.class_roster(text[])
-- ----------------------------------------------------------------------------
-- STATUS: NOT APPLIED — preparada el 2026-12-07 (solo archivo y prueba en transacción con ROLLBACK). Se aplica a la base real
-- SOLO con el OK explícito de Pía en ese momento, con respaldo previo.
-- Reversa: supabase/rollbacks/20261207120000_class_roster_function.revert.sql (carpeta aparte: se aplica solo a mano)
-- Plan: PLAN-PERMISOS-COACH.md (opción A, aprobada el 2026-12-07).
--
-- Problema: un coach SIN `members_view` ve la reserva de su clase pero no al alumno: la política de `wodplace_users` mira
-- `box_members`, y esa tabla solo se la deja leer a quien tiene members_view/members_edit. El panel dibuja "?".
-- Dar `members_view` no sirve: entrega correo, teléfono, nacimiento, plan y pagos de TODO el box.
--
-- Qué hace: devuelve SOLO (reserva, clase, usuario, estado, asistió, hora de inscripción, nombre, avatar, nivel) de las reservas
-- 'inscrito' y 'lista_espera' de las clases pedidas, y SOLO si quien llama es administrador del box, super admin o el coach
-- dueño de esa clase. Para cualquier otro caso devuelve 0 filas (sin error). Nunca devuelve correo, teléfono, nacimiento, plan,
-- pagos, contrato ni contacto de emergencia.
--
-- Seguridad:
--  * SECURITY DEFINER a propósito (debe leer wodplace_users saltándose la regla que hoy la oculta); la comprobación de quién
--    llama va DENTRO, con los ayudantes existentes (user_is_box_admin_or_super_admin, my_coach_id). NO escribe `role = 'super_admin'`
--    por su cuenta (check:super-admin-inlining). my_coach_id ya exige coach 'activo'.
--  * search_path fijo. Solo lectura. No cambia políticas, tablas ni permisos existentes.
--  * EXECUTE: se revoca a PUBLIC/anon y se concede solo a `authenticated`. Ninguna política RLS la llama (solo el panel por RPC),
--    así que no hay riesgo del tipo "permission denied for function". Va en ALLOWED_AUTHENTICATED de check-security-definer-grants.ts.
-- Idempotente (create or replace). Antes de aplicar se corren check:super-admin-inlining y check:security-definer-grants.
-- ============================================================================

begin;

set local lock_timeout = '5s';

create or replace function public.class_roster(_session_ids text[])
returns table (
  booking_id text,
  session_id text,
  user_id text,
  status text,
  attended boolean,
  created_at timestamptz,
  name text,
  avatar_url text,
  rank text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select b.id, b.session_id, b.user_id, b.status, b.attended, b.created_at, u.name, u.avatar_url, u.rank
  from public.class_bookings b
  join public.class_sessions s on s.id = b.session_id
  join public.wodplace_users u on u.id = b.user_id
  where b.session_id = any(_session_ids)
    and b.status in ('inscrito', 'lista_espera')
    and (
      public.user_is_box_admin_or_super_admin(s.box_id)
      or (s.coach_id is not null and s.coach_id = public.my_coach_id(s.box_id))
    );
$$;

revoke all on function public.class_roster(text[]) from public;
revoke all on function public.class_roster(text[]) from anon;
grant execute on function public.class_roster(text[]) to authenticated;

comment on function public.class_roster(text[]) is
  'Lista mínima (nombre, avatar, nivel) de inscritos y lista de espera de las clases pedidas. Solo admin del box, super admin o el coach dueño de la clase. Ver PLAN-PERMISOS-COACH.md.';

commit;
