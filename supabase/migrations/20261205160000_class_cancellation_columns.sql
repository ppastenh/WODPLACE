-- ============================================================================
-- Cancelación de clases, PASO 2: columnas nuevas (solo agrega; no cambia ni borra ningún dato ni ninguna política)
-- ----------------------------------------------------------------------------
-- STATUS: applied — do not re-run. APLICADA el 2026-12-05 a wiwpaekdykxernegicdv (rol postgres) con el OK explícito de Pía; respaldo previo de class_sessions y wodplace_notifications en Documentswodplace-respaldoncelacion-clases-paso2-antes-de-migrar.
-- Reversa: supabase/rollbacks/20261205160000_class_cancellation_columns.revert.sql (carpeta aparte: se aplica solo a mano)
-- Plan: PLAN-CANCELACION-CLASES.md (secciones 3, 4, 6 y 11; decisiones 7 y 9 aprobadas por Pía el 2026-12-05).
--
-- public.class_sessions (auditoría de la cancelación; todas nulas = "no cancelada"):
--   cancelled_at     cuándo se canceló
--   cancelled_by     quién canceló (auth.uid() de quien cancela; sin llave foránea, igual que announcements.created_by)
--   cancel_reason    motivo opcional, máximo 140 caracteres (decisión 9)
--   cancel_notified  si al cancelar se eligió avisar (decisión 7: si NO se avisó, al reactivar tampoco se avisa)
--
-- public.wodplace_notifications (para distinguir los avisos de clase del resto):
--   kind        'general' (todo lo de hoy) | 'class_cancelled' | 'class_restored'. NOT NULL con valor por defecto
--               constante: en Postgres 11 o más es solo un cambio de catálogo (no reescribe la tabla); las filas
--               existentes pasan a 'general'. Sin CHECK a propósito: un tipo nuevo no debe exigir otra migración.
--   session_id  la clase a la que se refiere el aviso (nula en los avisos generales). Sin llave foránea: la clase puede
--               borrarse y el aviso se conserva, igual que class_bookings.session_id.
-- Más un índice parcial para encontrar rápido los avisos de clase sin leer de una persona.
--
-- Seguridad: no se crea ninguna función, política ni permiso nuevo. Las columnas heredan las políticas RLS de su tabla
-- (class_sessions: admin y coach; wodplace_notifications: RLS activada y sin políticas = solo el servidor).
-- El disparador de auditoría NO va aquí: queda para el paso 3, junto con la ruta que cancela y su prueba.
--
-- Bloqueo: cada ALTER TABLE pide un candado exclusivo durante milisegundos (solo catálogo). lock_timeout hace que, si
-- hubiera una consulta larga usando la tabla, esto falle limpio a los 5 segundos en vez de quedarse en cola bloqueando
-- a los demás; si falla, nada queda a medias (todo va en una transacción) y se reintenta.
-- Idempotente: IF NOT EXISTS. Antes de aplicar se corrieron check:super-admin-inlining y check:security-definer-grants.
-- ============================================================================

begin;

set local lock_timeout = '5s';

alter table public.class_sessions
  add column if not exists cancelled_at    timestamptz,
  add column if not exists cancelled_by    uuid,
  add column if not exists cancel_reason   text check (cancel_reason is null or char_length(cancel_reason) <= 140),
  add column if not exists cancel_notified boolean;

alter table public.wodplace_notifications
  add column if not exists kind       text not null default 'general',
  add column if not exists session_id text;

create index if not exists wodplace_notifications_user_kind_idx
  on public.wodplace_notifications (user_id, kind)
  where read_at is null;

commit;
