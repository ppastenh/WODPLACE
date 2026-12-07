-- Reversa de 20261207140000_class_roster_v2_emergency_contact.sql. Se corre SOLO a mano, en el SQL Editor de Supabase, con el OK de Pía.
-- Deja class_roster tal como la dejó 20261207120000 (solo admin, super admin o coach dueño; inscritos y lista de espera) y borra la
-- función de contacto de emergencia. No toca tablas ni políticas. Si el panel ya usa el botón "Ver contacto de emergencia", revertir
-- también ese cambio del panel (sin la función, el botón mostraría un error).
begin;

drop function if exists public.class_student_emergency_contact(text, text);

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
