-- ============================================================================
-- Reversa de supabase/migrations/20261205160000_class_cancellation_columns.sql (vive en rollbacks/ para que ninguna herramienta la aplique sola en orden): quita las columnas y el índice nuevos.
-- ----------------------------------------------------------------------------
-- STATUS: not applied (la migración que deshace SÍ está aplicada desde el 2026-12-05). Solo se usa si hay que deshacerla, a mano.
--
-- Ojo: esto BORRA lo que se haya guardado en esas columnas (auditoría de cancelaciones y el tipo/clase de los avisos).
-- Los avisos que ya existan no se borran: solo pierden su tipo y pasan a verse como cualquier aviso general.
-- Antes de revertir con la función de cancelar ya en uso, sacar un respaldo de esas columnas.
-- Importante: el esquema de Drizzle y el código del servidor desplegados deben ser los de ANTES de esta migración
-- (si el servidor declara kind/session_id y la columna no existe, TODA lectura y escritura de avisos falla).
-- ============================================================================

begin;

set local lock_timeout = '5s';

drop index if exists public.wodplace_notifications_user_kind_idx;

alter table public.wodplace_notifications
  drop column if exists kind,
  drop column if exists session_id;

alter table public.class_sessions
  drop column if exists cancelled_at,
  drop column if exists cancelled_by,
  drop column if exists cancel_reason,
  drop column if exists cancel_notified;

commit;
