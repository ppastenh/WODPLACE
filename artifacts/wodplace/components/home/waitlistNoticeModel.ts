import type { WaitlistNotice } from '../../lib/waitlistNotices';
import {
  CANCEL_NOTICE_MAX_ITEMS,
  cancelNoticeDateLabel,
  cancelNoticeTimeLabel,
  isImportantWindowPending,
  type CancelNoticeView,
  type ImportantWindowState,
} from './cancelNoticeModel';

/**
 * Modelo (lógica pura, sin React) de la ventana "Te inscribimos en una clase" de Inicio (lista de espera, PLAN-LISTA-ESPERA.md). Decide el título,
 * las filas (máximo 5), el "y N más", el texto fijo y el ORDEN respecto de las otras ventanas. Pruebas: scripts test:home-logic.
 * Los datos vienen de lib/useWaitlistNotices.ts (ya filtrados: clase reservada que aún no termina, no cerrada en esta sesión).
 * Usa la misma forma de vista que la ventana de cancelación (CancelNoticeView) para dibujarse con la misma hoja.
 */

export const WAITLIST_NOTICE_TITLE_ONE = 'Te inscribimos en una clase';
export const WAITLIST_NOTICE_TITLE_MANY = 'Te inscribimos en tus clases';
export const WAITLIST_NOTICE_NOTE = 'Se liberó un cupo y ya estás agendado. Si no puedes ir, cancela con al menos 1 hora de anticipación.';
export const WAITLIST_NOTICE_ACK_LABEL = 'Entendido';
export const WAITLIST_NOTICE_VIEW_LABEL = 'Ver mis reservas';
/** Ícono de la ventana: calendario con check (la de cancelación usa calendario con X). */
export const WAITLIST_NOTICE_ICON = 'calendar-check';

/** Vista de la ventana, o null si no hay avisos. Mismo máximo de filas que la de cancelación (5) y "y N más" para el resto. */
export function waitlistNoticeView(notices: WaitlistNotice[]): CancelNoticeView | null {
  if (notices.length === 0) return null;
  const rows = notices.slice(0, CANCEL_NOTICE_MAX_ITEMS).map((n) => ({
    id: n.id,
    name: n.className,
    when: `${cancelNoticeDateLabel(n.date)} · ${cancelNoticeTimeLabel(n.startTime)}`,
    reason: null,
  }));
  const moreCount = Math.max(0, notices.length - CANCEL_NOTICE_MAX_ITEMS);
  return {
    title: notices.length > 1 ? WAITLIST_NOTICE_TITLE_MANY : WAITLIST_NOTICE_TITLE_ONE,
    rows,
    moreCount,
    moreLabel: moreCount > 0 ? `y ${moreCount} más` : null,
    note: WAITLIST_NOTICE_NOTE,
    ids: notices.map((n) => n.id),
  };
}

/**
 * Orden de las ventanas (nunca dos a la vez): 1) la importante del box, 2) la de cancelación, 3) esta. Esta se abre solo si hay avisos, ninguna
 * ventana importante está abierta o por abrirse, y NO hay avisos de cancelación esperando (al cerrar la de cancelación, esta pasa a verse).
 */
export function shouldShowWaitlistNotice(noticeCount: number, cancellationCount: number, important: ImportantWindowState): boolean {
  return noticeCount > 0 && cancellationCount === 0 && !isImportantWindowPending(important);
}
