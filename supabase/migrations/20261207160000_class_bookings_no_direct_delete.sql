-- ============================================================================
-- class_bookings: quitar SOLO el borrado directo a usuarios autenticados (lista de espera, cierre del hueco)
-- ----------------------------------------------------------------------------
-- STATUS: NOT APPLIED — preparada el 2026-12-07 (solo archivo y prueba en transacción con ROLLBACK). Se aplica SOLO con el OK
-- explícito de Pía, con respaldo previo.
-- Reversa: supabase/rollbacks/20261207160000_class_bookings_no_direct_delete.revert.sql (vuelve a las 2 políticas ALL originales).
--
-- Por qué: quitar una reserva debe pasar SIEMPRE por el servidor (POST /class-sessions/:id/bookings/:bookingId/remove), que toma el
-- candado de la clase, borra, sube a la persona que corresponde de la lista de espera y crea los avisos. Hoy las políticas
-- "admin manage class_bookings" y "coach manage own class_bookings" son FOR ALL: un administrador o un coach con `bookings_manage`
-- puede borrar directo desde el panel (o con la API pública de Supabase) sin que suba nadie. El panel ya NO lo hace (cambio del
-- 2026-12-06); esto cierra la puerta para que nadie vuelva a hacerlo.
--
-- Qué hace: reemplaza cada política FOR ALL por una de INSERT y una de UPDATE con EXACTAMENTE las mismas condiciones. No se crea
-- ninguna política de DELETE: sin política, RLS niega el borrado a `authenticated` (y `anon`). La lectura NO cambia: sigue cubierta por
-- la política SELECT existente ("box staff read class_bookings", que ya incluye a administradores y al coach dueño de la clase).
-- INSERT y UPDATE directos quedan EXACTAMENTE como hoy (no se tocan en este paso).
--
-- No se rompe el servidor: api-server se conecta con DATABASE_URL como el rol `postgres` (BYPASSRLS) y la clave de servicio de Supabase
-- también salta RLS; ninguno depende de estas políticas. Borrar una clase (class_sessions) o un box/usuario no se afecta: class_bookings
-- no tiene FK hacia class_sessions, y las cascadas por box_id/user_id las ejecuta la base como dueña de la tabla (no pasan por RLS).
-- Ninguna función ni política nueva usa `super_admin` a mano. Idempotente. Antes de aplicar: check:super-admin-inlining y
-- check:security-definer-grants.
-- ============================================================================

begin;

set local lock_timeout = '5s';

drop policy if exists "admin manage class_bookings" on public.class_bookings;
drop policy if exists "coach manage own class_bookings" on public.class_bookings;
drop policy if exists "admin insert class_bookings" on public.class_bookings;
drop policy if exists "admin update class_bookings" on public.class_bookings;
drop policy if exists "coach insert own class_bookings" on public.class_bookings;
drop policy if exists "coach update own class_bookings" on public.class_bookings;

create policy "admin insert class_bookings" on public.class_bookings
  for insert
  with check ((select public.user_is_box_admin_or_super_admin(class_bookings.box_id)));

create policy "admin update class_bookings" on public.class_bookings
  for update
  using ((select public.user_is_box_admin_or_super_admin(class_bookings.box_id)))
  with check ((select public.user_is_box_admin_or_super_admin(class_bookings.box_id)));

create policy "coach insert own class_bookings" on public.class_bookings
  for insert
  with check (
    public.user_has_box_permission(box_id, 'bookings_manage')
    and exists (
      select 1 from public.class_sessions cs
      where cs.id = class_bookings.session_id and cs.coach_id is not null and cs.coach_id = public.my_coach_id(class_bookings.box_id)
    )
  );

create policy "coach update own class_bookings" on public.class_bookings
  for update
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
