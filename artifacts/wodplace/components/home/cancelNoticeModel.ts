import type { CancellationNotice } from '../../lib/cancellationNotices';

/**
 * Modelo (lógica pura, sin React) de la ventana "Se canceló tu clase" de Inicio (cancelación de clases, paso 7, parte 3). Decide el título, las filas
 * (máximo 5), el "y N más", el texto fijo y el ORDEN respecto de la ventana importante. Pruebas: scripts test:home-logic.
 * Los datos vienen de lib/useCancellationNotices.ts (ya filtrados: reserva todavía cancelada, clase que aún no termina, no cerrada en esta sesión).
 */

/** Máximo de clases que se listan; el resto se resume en "y N más". */
export const CANCEL_NOTICE_MAX_ITEMS = 5;

export const CANCEL_NOTICE_TITLE_MANY = 'Se cancelaron tus clases';
export const CANCEL_NOTICE_NOTE_ONE = 'Esta clase no se descontará de tu plan.';
export const CANCEL_NOTICE_NOTE_MANY = 'Estas clases no se descontarán de tu plan.';
export const CANCEL_NOTICE_ACK_LABEL = 'Entendido';
export const CANCEL_NOTICE_VIEW_LABEL = 'Ver mis reservas';

const WEEKDAY_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** "2026-12-14" -> "lun 14 dic" (mismo formato corto que las tarjetas de clase). Sin zona horaria: solo aritmética de calendario sobre la fecha ya dada en hora de Chile. Si no se puede leer, devuelve el texto tal cual. */
export function cancelNoticeDateLabel(dateKey: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateKey);
  if (!m) return dateKey;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return dateKey;
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${WEEKDAY_SHORT[weekday]} ${day} ${MONTH_SHORT[month - 1]}`;
}

/** "18:00" o "18:00:00" -> "18:00" (24 horas, siempre con dos dígitos). Si no se puede leer, devuelve el texto tal cual. */
export function cancelNoticeTimeLabel(startTime: string): string {
  const m = /^(\d{1,2}):(\d{2})/.exec(startTime);
  if (!m) return startTime;
  return `${m[1]!.padStart(2, '0')}:${m[2]}`;
}

export interface CancelNoticeRow {
  id: string;
  name: string;
  /** "lun 14 dic · 18:00" */
  when: string;
  reason: string | null;
}

export interface CancelNoticeView {
  title: string;
  rows: CancelNoticeRow[];
  /** Cuántas clases quedan fuera de la lista (0 = ninguna). */
  moreCount: number;
  /** "y 2 más" o null. */
  moreLabel: string | null;
  note: string;
  /** Ids de TODOS los avisos de la ventana (también los que están en "y N más"): "Entendido" los marca todos como leídos. */
  ids: string[];
}

/** Vista de la ventana, o null si no hay avisos. Con un solo aviso el título es el del propio aviso (el servidor distingue "Se canceló tu clase" de "Se canceló una clase" para lista de espera). */
export function cancelNoticeView(notices: CancellationNotice[]): CancelNoticeView | null {
  if (notices.length === 0) return null;
  const many = notices.length > 1;
  const title = many ? CANCEL_NOTICE_TITLE_MANY : notices[0]!.title;
  const rows = notices.slice(0, CANCEL_NOTICE_MAX_ITEMS).map((n) => ({
    id: n.id,
    name: n.className,
    when: `${cancelNoticeDateLabel(n.date)} · ${cancelNoticeTimeLabel(n.startTime)}`,
    reason: n.reason && n.reason.trim() !== '' ? n.reason.trim() : null,
  }));
  const moreCount = Math.max(0, notices.length - CANCEL_NOTICE_MAX_ITEMS);
  const note = many ? CANCEL_NOTICE_NOTE_MANY : CANCEL_NOTICE_NOTE_ONE;
  return {
    title,
    rows,
    moreCount,
    moreLabel: moreCount > 0 ? `y ${moreCount} más` : null,
    note,
    ids: notices.map((n) => n.id),
  };
}

export interface ImportantWindowState {
  /** Avisos importantes del box en cola (la ventana que hay que confirmar). */
  pushQueueLength: number;
  /** Hoja de solo lectura del aviso fijo abierta. */
  pinnedSheetOpen: boolean;
  /** Ventana para unirse a un box abierta. */
  joinBoxOpen: boolean;
  /** Los avisos del box todavía se están consultando (aún no se sabe si hay una ventana importante). */
  announcementsLoading: boolean;
}

/** ¿Hay (o puede haber enseguida) otra ventana encima? Mientras sea verdad, la de cancelación espera: NUNCA dos ventanas a la vez, y la importante sale primero. */
export function isImportantWindowPending(s: ImportantWindowState): boolean {
  return s.pushQueueLength > 0 || s.pinnedSheetOpen || s.joinBoxOpen || s.announcementsLoading;
}

/** La ventana de cancelación se abre solo si hay avisos y ninguna otra ventana está abierta o por abrirse. */
export function shouldShowCancelNotice(noticeCount: number, important: ImportantWindowState): boolean {
  return noticeCount > 0 && !isImportantWindowPending(important);
}
