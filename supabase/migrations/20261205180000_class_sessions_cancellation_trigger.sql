-- ============================================================================
-- Cancelación de clases, PASO 3 (parte 5): disparador de auditoría en public.class_sessions
-- ----------------------------------------------------------------------------
-- STATUS: NOT APPLIED — preparada el 2026-12-05 (Fase A, solo archivos y prueba en un esquema aparte). Se aplica a la base real
-- SOLO con el OK explícito de Pía en ese momento. Requiere la migración 20261205160000_class_cancellation_columns.sql (ya aplicada).
-- Reversa: supabase/rollbacks/20261205180000_class_sessions_cancellation_trigger.revert.sql (carpeta aparte: se aplica solo a mano)
-- Plan: PLAN-CANCELACION-CLASES.md (sección 4, "Auditoría") y plan del paso 3 aprobado el 2026-12-05.
--
-- Para qué: la ruta del servidor (POST /class-sessions/:id/cancel) escribe la auditoría (cancelled_at, cancelled_by, ...) y crea los
-- avisos. Pero las políticas RLS dejan a un administrador (y a un coach con permiso en su clase) cambiar `status` directo desde el
-- panel sin pasar por la ruta. Eso dejaría una clase cancelada SIN autor ni fecha. Este disparador cierra ese hueco de la auditoría:
--   1) cuando `status` pasa a 'cancelada' por una escritura directa: pone cancelled_at = now() (si falta) y cancelled_by = la
--      cuenta que escribe (auth.uid()), IGNORANDO cualquier cancelled_by que ella misma haya enviado (no se puede falsear);
--   2) mientras la clase sigue cancelada, una escritura directa no puede cambiar cancelled_at, cancelled_by, cancel_reason ni cancel_notified;
--   3) cuando `status` sale de 'cancelada' por una escritura directa: limpia cancelled_at/by/reason/notified.
-- La ruta del servidor escribe con el rol de la base, SIN sesión de usuario (auth.uid() es nulo): el disparador respeta lo que ella puso.
--
-- NO crea avisos (solo el servidor puede escribir en wodplace_notifications): el aviso a los alumnos sigue siendo cosa de la ruta.
-- Un endurecimiento posterior (que SOLO el servidor pueda poner 'cancelada') queda para después del paso 5, cuando el panel use la ruta.
--
-- Seguridad: función SECURITY INVOKER (no SECURITY DEFINER): corre con los permisos de quien escribe, así que no hay EXECUTE que
-- cerrar para anon/authenticated ni escalada posible; a un disparador no se le revisa EXECUTE al dispararse. Sin permisos nuevos.
-- search_path fijo. No cambia ninguna política RLS. Solo se dispara al tocar status, cancelled_at, cancelled_by, cancel_reason o cancel_notified.
-- Bloqueo: CREATE TRIGGER pide un candado breve (milisegundos) sobre class_sessions; lock_timeout de 5 s falla limpio si hubiera algo largo.
-- Idempotente (create or replace / drop trigger if exists). Antes de aplicar se corren check:super-admin-inlining y
-- check:security-definer-grants.
-- ============================================================================

begin;

set local lock_timeout = '5s';

create or replace function public.class_sessions_stamp_cancellation()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if new.status = 'cancelada' and old.status is distinct from 'cancelada' then
    -- pasa a cancelada: sella fecha y autor (el autor es SIEMPRE la cuenta que escribe; sin sesión de usuario = el servidor, que ya lo puso)
    new.cancelled_at := coalesce(new.cancelled_at, now());
    new.cancelled_by := coalesce(auth.uid(), new.cancelled_by);
  elsif new.status = 'cancelada' and old.status = 'cancelada' then
    -- sigue cancelada: una escritura directa (con sesión de usuario) no puede reescribir quién, cuándo, con qué motivo ni si se avisó
    if auth.uid() is not null then
      new.cancelled_at := old.cancelled_at;
      new.cancelled_by := old.cancelled_by;
      new.cancel_reason := old.cancel_reason;
      new.cancel_notified := old.cancel_notified;
    end if;
  elsif old.status = 'cancelada' and new.status is distinct from 'cancelada' then
    -- sale de cancelada: se limpia la auditoría
    new.cancelled_at := null;
    new.cancelled_by := null;
    new.cancel_reason := null;
    new.cancel_notified := null;
  end if;
  return new;
end;
$$;

drop trigger if exists class_sessions_stamp_cancellation on public.class_sessions;
create trigger class_sessions_stamp_cancellation
  before update of status, cancelled_at, cancelled_by, cancel_reason, cancel_notified on public.class_sessions
  for each row execute function public.class_sessions_stamp_cancellation();

commit;
