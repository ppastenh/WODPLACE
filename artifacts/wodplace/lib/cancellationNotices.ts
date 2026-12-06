/**
 * Avisos de CLASE CANCELADA que Inicio puede mostrar en una ventana (cancelación de clases, paso 7). Lógica pura, sin React ni red
 * (pruebas: scripts test:cancellation-notices). El hook que la usa con datos reales es lib/useCancellationNotices.ts.
 *
 * Un aviso entra a la ventana solo si cumple TODO esto:
 *   - es de tipo `class_cancelled` y todavía no está leído;
 *   - tiene `sessionId` y, en GET /bookings, la reserva de esa clase sigue como `cancelled` (si el box reactivó la clase, la reserva
 *     vuelve a `confirmed`/`waiting` y el aviso ya no abre ventana; el aviso que recibe un coach, que no tiene reserva, tampoco);
 *   - la clase todavía NO terminó, en hora de Chile (America/Santiago);
 *   - no fue cerrado ya en esta sesión sin marcarlo como leído.
 * El texto (título y cuerpo) es el que envió el servidor, sin cambios. Los avisos `class_restored` nunca abren ventana (quedan en la campana).
 */

export type NotificationKindLike = 'general' | 'class_cancelled' | 'class_restored' | 'waitlist_promoted' | 'waitlist_skipped';

export interface NoticeNotificationLike {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt?: string;
  kind?: NotificationKindLike;
  sessionId?: string | null;
}

/** Lo que usamos de cada reserva que devuelve GET /bookings (los datos de la clase solo vienen cuando está cancelada). */
export interface NoticeBookingLike {
  sessionId: string;
  status: string;
  className?: string;
  date?: string;
  startTime?: string;
  durationMinutes?: number;
  cancelReason?: string | null;
}

export interface ChileNow {
  /** "YYYY-MM-DD" de HOY en hora de Chile (ver nowInChileParts en lib/dateUtils.ts). */
  dateKey: string;
  minutesOfDay: number;
}

export interface CancellationNotice {
  /** Id del aviso (para marcarlo como leído). */
  id: string;
  sessionId: string;
  title: string;
  body: string;
  className: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:MM" */
  startTime: string;
  reason: string | null;
}

const DEFAULT_DURATION_MIN = 60;
const START_RE = /^(\d{1,2}):(\d{2})/;

function startMinutes(startTime: string): number | null {
  const m = START_RE.exec(startTime);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h > 23 || min > 59 ? null : h * 60 + min;
}

/** La clase ya terminó (hora de fin <= ahora, en hora de Chile). Si no se puede leer la hora, se considera terminada (no se muestra nada). */
export function hasClassEnded(date: string, startTime: string, durationMinutes: number | undefined, now: ChileNow): boolean {
  const start = startMinutes(startTime);
  if (start === null) return true;
  if (date !== now.dateKey) return date < now.dateKey;
  return start + (durationMinutes && durationMinutes > 0 ? durationMinutes : DEFAULT_DURATION_MIN) <= now.minutesOfDay;
}

export function selectCancellationNotices(input: {
  notifications: readonly NoticeNotificationLike[] | null | undefined;
  bookings: readonly NoticeBookingLike[] | null | undefined;
  now: ChileNow;
  /** Ids de avisos ya cerrados en esta sesión sin marcarlos como leídos. */
  dismissedIds?: ReadonlySet<string>;
}): CancellationNotice[] {
  const cancelledBySession = new Map<string, NoticeBookingLike>();
  for (const b of input.bookings ?? []) {
    if (b.status === 'cancelled' && b.className && b.date && b.startTime) cancelledBySession.set(b.sessionId, b);
  }
  const seen = new Set<string>();
  const out: CancellationNotice[] = [];
  for (const n of input.notifications ?? []) {
    if (n.kind !== 'class_cancelled' || n.read || !n.sessionId) continue;
    if (seen.has(n.id) || input.dismissedIds?.has(n.id)) continue;
    const booking = cancelledBySession.get(n.sessionId);
    if (!booking || !booking.className || !booking.date || !booking.startTime) continue;
    if (hasClassEnded(booking.date, booking.startTime, booking.durationMinutes, input.now)) continue;
    seen.add(n.id);
    const reason = booking.cancelReason?.trim() ? booking.cancelReason.trim() : null;
    out.push({
      id: n.id,
      sessionId: n.sessionId,
      title: n.title,
      body: n.body,
      className: booking.className,
      date: booking.date,
      startTime: booking.startTime,
      reason,
    });
  }
  out.sort((a, b) => (`${a.date} ${a.startTime}` < `${b.date} ${b.startTime}` ? -1 : `${a.date} ${a.startTime}` > `${b.date} ${b.startTime}` ? 1 : a.id < b.id ? -1 : 1));
  return out;
}

/**
 * Ids de clase de avisos `class_cancelled` sin leer para los que GET /bookings (en memoria) todavía NO muestra la reserva como cancelada:
 * si hay alguno, conviene pedir las reservas de nuevo (el aviso llegó antes que la lista). Devuelve también una firma estable para no
 * repetir la misma petición una y otra vez cuando un aviso nunca va a coincidir (p. ej. el que recibe un coach, que no tiene reserva).
 */
export function unmatchedCancellationSessions(
  notifications: readonly NoticeNotificationLike[] | null | undefined,
  bookings: readonly NoticeBookingLike[] | null | undefined,
): { sessionIds: string[]; signature: string } {
  const matched = new Set<string>();
  for (const b of bookings ?? []) if (b.status === 'cancelled') matched.add(b.sessionId);
  const ids = new Set<string>();
  for (const n of notifications ?? []) {
    if (n.kind === 'class_cancelled' && !n.read && n.sessionId && !matched.has(n.sessionId)) ids.add(n.sessionId);
  }
  const sessionIds = [...ids].sort();
  return { sessionIds, signature: sessionIds.join('|') };
}
