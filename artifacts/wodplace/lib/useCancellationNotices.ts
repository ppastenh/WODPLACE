import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useListBookings } from '@workspace/api-client-react';
import { useAuth } from '@/context/AuthContext';
import { useBooking } from '@/context/BookingContext';
import { useNotifications } from '@/context/NotificationsContext';
import { nowInChileParts } from '@/lib/dateUtils';
import { selectCancellationNotices, unmatchedCancellationSessions, type CancellationNotice } from '@/lib/cancellationNotices';
import { useRefetchOnFocusIfStale } from '@/lib/useRefetchOnFocusIfStale';

/**
 * Datos de la ventana "Se canceló tu clase" de Inicio: avisos `class_cancelled` sin leer (los de la campana, que NotificationsContext trae cada 30 s)
 * cruzados con GET /bookings, solo si la reserva sigue cancelada y la clase todavía no termina en hora de Chile (reglas en lib/cancellationNotices.ts).
 *
 *  - Si falla cualquiera de las dos consultas, `notices` es [] (nunca se muestra nada a medias).
 *  - `acknowledge` marca los avisos como leídos con el mecanismo de siempre (el servidor guarda el estado).
 *  - `dismiss` los cierra SOLO en esta sesión, sin marcarlos como leídos: vuelven a salir la próxima vez que se abra la app.
 *  - Las reservas se piden de nuevo (una vez por cada conjunto distinto) cuando llega un aviso cuya clase aún no aparece como cancelada.
 * `enabled` permite apagarlo (p. ej. si la cuenta no pertenece a un box).
 */
export function useCancellationNotices(enabled: boolean): {
  notices: CancellationNotice[];
  acknowledge: (ids: string[]) => void;
  dismiss: (ids: string[]) => void;
} {
  const { user } = useAuth();
  const { now } = useBooking();
  const { notifications, markAsRead } = useNotifications();
  const [dismissed, setDismissed] = useState<ReadonlySet<string>>(() => new Set());

  const bookingsQuery = useListBookings(
    { userId: user?.id ?? '' },
    { query: { enabled: enabled && !!user, staleTime: 60_000 } as never },
  );
  useRefetchOnFocusIfStale(bookingsQuery);

  const bookings = bookingsQuery.isError ? null : bookingsQuery.data;

  // Un aviso nuevo puede llegar antes que la reserva marcada como cancelada: se vuelve a pedir la lista una vez por cada conjunto distinto.
  const lastRequested = useRef('');
  const unmatched = useMemo(() => unmatchedCancellationSessions(notifications, bookings), [notifications, bookings]);
  useEffect(() => {
    if (!enabled || !user || bookingsQuery.isFetching || bookingsQuery.isError) return;
    if (unmatched.signature === '' || unmatched.signature === lastRequested.current) return;
    lastRequested.current = unmatched.signature;
    void bookingsQuery.refetch();
  }, [enabled, user, unmatched.signature, bookingsQuery.isFetching, bookingsQuery.isError, bookingsQuery.refetch]);

  const chileNow = nowInChileParts(now);
  const notices = useMemo(
    () => (enabled ? selectCancellationNotices({ notifications, bookings, now: chileNow, dismissedIds: dismissed }) : []),
    // chileNow se recalcula en cada render; se usa su valor (día y minuto) como dependencia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, notifications, bookings, chileNow.dateKey, chileNow.minutesOfDay, dismissed],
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
