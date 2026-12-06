-- ============================================================================
-- Reversa de supabase/migrations/20261205180000_class_sessions_cancellation_trigger.sql: quita el disparador y su función.
-- ----------------------------------------------------------------------------
-- STATUS: not applied — se corre SOLO a mano en el SQL Editor y solo con el OK de Pía (vive en rollbacks/ para que ninguna
-- herramienta la aplique sola en orden). No toca datos: las clases y su auditoría quedan como están; solo se deja de sellar
-- la auditoría en las escrituras directas.
-- ============================================================================

begin;

set local lock_timeout = '5s';

drop trigger if exists class_sessions_stamp_cancellation on public.class_sessions;
drop function if exists public.class_sessions_stamp_cancellation();

commit;
