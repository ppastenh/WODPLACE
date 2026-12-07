-- Reversa de 20261207160000_class_bookings_no_direct_delete.sql. Se corre SOLO a mano, en el SQL Editor de Supabase, con el OK de Pía.
-- Vuelve a las dos políticas FOR ALL originales (admin y coach con bookings_manage en su clase), con lo que el borrado directo desde
-- el panel o la API pública de Supabase vuelve a ser posible. No toca la política SELECT ni datos.
begin;

drop policy if exists "admin insert class_bookings" on public.class_bookings;
drop policy if exists "admin update class_bookings" on public.class_bookings;
drop policy if exists "coach insert own class_bookings" on public.class_bookings;
drop policy if exists "coach update own class_bookings" on public.class_bookings;
drop policy if exists "admin manage class_bookings" on public.class_bookings;
drop policy if exists "coach manage own class_bookings" on public.class_bookings;

create policy "admin manage class_bookings" on public.class_bookings
  for all
  using ((select public.user_is_box_admin_or_super_admin(class_bookings.box_id)))
  with check ((select public.user_is_box_admin_or_super_admin(class_bookings.box_id)));

create policy "coach manage own class_bookings" on public.class_bookings
  for all
  using (
    public.user_has_box_permission(box_id, 'bookings_manage')
    and exists (
      select 1 from public.class_sessions cs
      where cs.id = class_bookings.session_id and cs.coach_id is not null and cs.coach_id = public.my_coach_id(class_bookings.box_id)
    )
  )
  with check (
    public.user_has_box_permission(box_id, 'bookings_manage')
    and exists (
      select 1 from public.class_sessions cs
      where cs.id = class_bookings.session_id and cs.coach_id is not null and cs.coach_id = public.my_coach_id(class_bookings.box_id)
    )
  );

commit;
