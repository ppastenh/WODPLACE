import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBooking } from '@/context/BookingContext';
import { useNotifications } from '@/context/NotificationsContext';
import { nowInChileParts } from '@/lib/dateUtils';
import { selectWaitlistNotices, unmatchedWaitlistSessions, type NoticeSessionLike, type WaitlistNotice } from '@/lib/waitlistNotices';

/**
 * Datos de la ventana "Te inscribimos en una clase" de Inicio: avisos `waitlist_promoted` sin leer (los de la campana, que
 * NotificationsContext trae cada 30 s) cruzados con la lista de clases que ya tiene la app, solo si la clase aparece reservada y todavía
 * no termina en hora de Chile (reglas en lib/waitlistNotices.ts). Los `waitlist_skipped` no abren ventana.
 *
 *  - `acknowledge` marca los avisos como leídos con el mecanismo de siempre (el servidor guarda el estado).
 *  - `dismiss` los cierra SOLO en esta sesión, sin marcarlos como leídos: vuelven a salir la próxima vez que se abra la app.
 *  - Si llega un aviso cuya clase aún no aparece reservada, la lista de clases se pide de nuevo una vez por cada conjunto distinto.
 * `enabled` permite apagarlo (p. ej. si la cuenta no pertenece a un box).
 */
export function useWaitlistNotices(enabled: boolean): {
  notices: WaitlistNotice[];
  acknowledge: (ids: string[]) => void;
  dismiss: (ids: string[]) => void;
} {
  const { user } = useAuth();
  const { now, getUpcomingBooked, sessionsQuery } = useBooking();
  const { notifications, markAsRead } = useNotifications();
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(() => new Set());

  // Solo interesan las clases reservadas que todavía no terminan (las mismas que muestra la tarjeta de próxima clase).
  const booked: NoticeSessionLike[] = getUpcomingBooked(200);
  const unmatched = useMemo(() => unmatchedWaitlistSessions(notifications, booked), [notifications, booked]);
  const lastRequested = useRef('');
  const { refetch } = sessionsQuery;
  useEffect(() => {
    if (!enabled || !user) return;
    if (unmatched.signature === '' || unmatched.signature === lastRequested.current) return;
    lastRequested.current = unmatched.signature;
    void refetch();
  }, [enabled, user, unmatched.signature, refetch]);

  const chileNow = nowInChileParts(now);
  const notices = useMemo(
    () => (enabled ? selectWaitlistNotices({ notifications, sessions: booked, now: chileNow, dismissedIds: dismissed }) : []),
    // chileNow y booked se recalculan en cada render; se usan sus valores (día y minuto, y las clases) como dependencia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, notifications, booked.map((s) => s.id).join('|'), chileNow.dateKey, chileNow.minutesOfDay, dismissed],
  );

  const dismiss = useCallback((ids: string[]) => {
    setDismissed((current) => new Set([...current, ...ids]));
  }, []);
  const acknowledge = useCallback(
    (ids: string[]) => {
      for (const id of ids) markAsRead(id);
      setDismissed((current) => new Set([...current, ...ids]));
    },
    [markAsRead],
  );

  return { notices, acknowledge, dismiss };
}
