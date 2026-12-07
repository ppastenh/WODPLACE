import { hasClassEnded, type ChileNow, type NoticeNotificationLike } from './cancellationNotices';

/**
 * Avisos "Te inscribimos en una clase" que Inicio puede mostrar en una ventana (lista de espera, PLAN-LISTA-ESPERA.md). Lógica pura, sin
 * React ni red (pruebas: scripts test:waitlist-notices). El hook que la usa con datos reales es lib/useWaitlistNotices.ts.
 *
 * Un aviso entra a la ventana solo si cumple TODO esto:
 *   - es de tipo `waitlist_promoted` y todavía no está leído;
 *   - tiene `sessionId` y esa clase aparece hoy como RESERVADA por la persona (si después anuló la reserva, ya no hay nada que avisar);
 *   - la clase todavía NO terminó, en hora de Chile;
 *   - no fue cerrado ya en esta sesión sin marcarlo como leído.
 * Los avisos `waitlist_skipped` ("había un cupo, pero tu plan no tiene clases") NUNCA abren ventana: quedan solo en la campana.
 * El nombre, la fecha y la hora salen de la clase (no del texto del aviso).
 */

export const WAITLIST_PROMOTED_KIND = 'waitlist_promoted';

/** Lo que usamos de cada clase de la lista que ya tiene la app (BookingContext: ClassSession). */
export interface NoticeSessionLike {
  id: string;
  /** Nombre de la clase. */
  type: string;
  /** "YYYY-MM-DD" (hora de Chile). */
  dateKey: string;
  startMinutes: number;
  durationMin: number;
  isBooked: boolean;
}

export interface WaitlistNotice {
  /** Id del aviso (para marcarlo como leído). */
  id: string;
  sessionId: string;
  className: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:MM" (24 h) */
  startTime: string;
}

/** Minutos desde medianoche a "HH:MM" en 24 horas. */
export function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function selectWaitlistNotices(input: {
  notifications: readonly NoticeNotificationLike[] | null | undefined;
  sessions: readonly NoticeSessionLike[] | null | undefined;
  now: ChileNow;
  /** Ids de avisos ya cerrados en esta sesión sin marcarlos como leídos. */
  dismissedIds?: ReadonlySet<string>;
}): WaitlistNotice[] {
  const bookedBySession = new Map<string, NoticeSessionLike>();
  for (const s of input.sessions ?? []) if (s.isBooked) bookedBySession.set(s.id, s);
  const seen = new Set<string>();
  const out: WaitlistNotice[] = [];
  for (const n of input.notifications ?? []) {
    if (n.kind !== WAITLIST_PROMOTED_KIND || n.read || !n.sessionId) continue;
    if (seen.has(n.id) || input.dismissedIds?.has(n.id)) continue;
    const s = bookedBySession.get(n.sessionId);
    if (!s) continue;
    const startTime = toHHMM(s.startMinutes);
    if (hasClassEnded(s.dateKey, startTime, s.durationMin, input.now)) continue;
    seen.add(n.id);
    out.push({ id: n.id, sessionId: n.sessionId, className: s.type, date: s.dateKey, startTime });
  }
  out.sort((a, b) => (`${a.date} ${a.startTime}` < `${b.date} ${b.startTime}` ? -1 : `${a.date} ${a.startTime}` > `${b.date} ${b.startTime}` ? 1 : a.id < b.id ? -1 : 1));
  return out;
}

/**
 * Ids de clase de avisos `waitlist_promoted` sin leer para los que la lista de clases en memoria todavía NO muestra la clase como reservada
 * (el aviso llegó antes que la lista, que el servidor ya cambió): conviene pedirla de nuevo. La firma estable evita repetir la misma
 * petición cuando un aviso nunca va a coincidir (p. ej. la persona ya anuló esa reserva).
 */
export function unmatchedWaitlistSessions(
  notifications: readonly NoticeNotificationLike[] | null | undefined,
  sessions: readonly NoticeSessionLike[] | null | undefined,
): { sessionIds: string[]; signature: string } {
  const booked = new Set<string>();
  for (const s of sessions ?? []) if (s.isBooked) booked.add(s.id);
  const ids = new Set<string>();
  for (const n of notifications ?? []) {
    if (n.kind === WAITLIST_PROMOTED_KIND && !n.read && n.sessionId && !booked.has(n.sessionId)) ids.add(n.sessionId);
  }
  const sessionIds = [...ids].sort();
  return { sessionIds, signature: sessionIds.join('|') };
}
