-- ============================================================================
-- Coach ve a los inscritos de las clases de SU box + contacto de emergencia de SUS alumnos
-- ----------------------------------------------------------------------------
-- STATUS: NOT APPLIED — preparada el 2026-12-07 (solo archivo y prueba en transacción con ROLLBACK). Se aplica SOLO con el OK
-- explícito de Pía, con respaldo previo. Requiere 20261207120000_class_roster_function.sql (ya aplicada; NO se edita).
-- Reversa: supabase/rollbacks/20261207140000_class_roster_v2_emergency_contact.revert.sql (deja la versión anterior de class_roster
-- y borra la función nueva).
--
-- Decisión de Pía (2026-12-07): "si un alumno del box puede ver quién está inscrito en las clases, el coach también".
-- Hoy un alumno ve (api-server, GET /class-sessions): TODAS las clases no canceladas de su box en el rango pedido, y de cada clase solo
-- el NOMBRE de los 'inscrito' (nunca la lista de espera, ni foto, ni nivel, ni si asistió). Por eso, la versión 2 de class_roster:
--   * administrador, super admin o el coach DUEÑO de la clase: igual que la versión 1 (nombre, avatar, nivel, asistió; inscritos y
--     lista de espera);
--   * cualquier OTRO coach ACTIVO del mismo box (my_coach_id no nulo): solo NOMBRE de los 'inscrito' de clases no canceladas
--     (avatar, nivel y asistió salen nulos; sin lista de espera) = lo que ya ve un alumno;
--   * coach de otro box, coach pausado/removido, alumno, sin sesión: 0 filas (o permission denied sin sesión).
--
-- Función NUEVA, aparte de la lista de nombres: class_student_emergency_contact(_session_id, _user_id). Se llama solo al tocar
-- "Ver contacto de emergencia". Devuelve {name, phone, source} (source 'contrato' o 'admin') SOLO si quien llama es administrador/
-- super admin del box o el coach DUEÑO de esa clase, la clase no está cancelada y la persona está 'inscrito' o en 'lista_espera' de
-- ESA clase. Si no, devuelve null. De dónde sale el dato: contract_acceptances.emergency_contact_name/phone (lo que la persona dio en
-- el contrato, tiene prioridad) y, si no hay, box_members.emergency_contact_name/phone (lo escribió el administrador). Nunca
-- devuelve apoderado, parentesco, consentimiento de menores, plan, pagos ni nada más.
--
-- Seguridad (ambas): SECURITY DEFINER, comprobación de quién llama DENTRO con user_is_box_admin_or_super_admin y my_coach_id (nada de
-- `role = 'super_admin'` a mano), search_path fijo, solo lectura, EXECUTE solo para authenticated (no anon, no PUBLIC). Ninguna
-- política RLS las llama. No cambia tablas ni políticas. Idempotente. Antes de aplicar: check:super-admin-inlining y
-- check:security-definer-grants.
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
  select b.id, b.session_id, b.user_id, b.status,
         case when p.full_view then b.attended end,
         b.created_at, u.name,
         case when p.full_view then u.avatar_url end,
         case when p.full_view then u.rank end
  from public.class_bookings b
  join public.class_sessions s on s.id = b.session_id
  join public.wodplace_users u on u.id = b.user_id
  cross join lateral (
    select (
             public.user_is_box_admin_or_super_admin(s.box_id)
             or (s.coach_id is not null and s.coach_id = public.my_coach_id(s.box_id))
           ) as full_view,
           (public.my_coach_id(s.box_id) is not null) as is_coach
  ) p
  where b.session_id = any(_session_ids)
    and (
      (p.full_view and b.status in ('inscrito', 'lista_espera'))
      or (p.is_coach and b.status = 'inscrito' and s.status <> 'cancelada')
    );
$$;

revoke all on function public.class_roster(text[]) from public;
revoke all on function public.class_roster(text[]) from anon;
grant execute on function public.class_roster(text[]) to authenticated;

comment on function public.class_roster(text[]) is
  'v2: admin/super admin/coach dueño ven nombre, avatar, nivel y asistencia de inscritos y lista de espera; otro coach activo del box solo ve el nombre de los inscritos (como un alumno). Ver PLAN-PERMISOS-COACH.md.';

create or replace function public.class_student_emergency_contact(_session_id text, _user_id text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
           when coalesce(ca.n, ca.p) is not null
             then jsonb_build_object('name', ca.n, 'phone', ca.p, 'source', 'contrato')
           else jsonb_build_object('name', bm.emergency_contact_name, 'phone', bm.emergency_contact_phone, 'source', 'admin')
         end
  from public.class_sessions s
  join public.class_bookings b
    on b.session_id = s.id and b.user_id = _user_id and b.status in ('inscrito', 'lista_espera')
  left join public.box_members bm on bm.box_id = s.box_id and bm.user_id = _user_id
  left join lateral (
    select c.emergency_contact_name as n, c.emergency_contact_phone as p
    from public.contract_acceptances c
    where c.box_id = s.box_id and c.user_id = _user_id
    order by c.accepted_at desc
    limit 1
  ) ca on true
  where s.id = _session_id
    and s.status <> 'cancelada'
    and (
      public.user_is_box_admin_or_super_admin(s.box_id)
      or (s.coach_id is not null and s.coach_id = public.my_coach_id(s.box_id))
    )
  limit 1;
$$;

revoke all on function public.class_student_emergency_contact(text, text) from public;
revoke all on function public.class_student_emergency_contact(text, text) from anon;
grant execute on function public.class_student_emergency_contact(text, text) to authenticated;

comment on function public.class_student_emergency_contact(text, text) is
  'Nombre y teléfono del contacto de emergencia de una persona inscrita (o en lista de espera) de una clase, solo para admin/super admin o el coach dueño de esa clase. null si no está permitido.';

commit;
