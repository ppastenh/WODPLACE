/**
 * Clases CANCELADAS por el box en las que el alumno tenía reserva o lista de espera (cancelación de clases, paso 6).
 *
 * `GET /class-sessions` esconde las clases canceladas, así que la pestaña "Agendado" del Perfil no las muestra. `GET /bookings`
 * sí devuelve esas reservas, con estado `cancelled` y los datos de la clase (nombre, día, hora, motivo). Este archivo decide
 * cuáles se muestran y arma sus textos. Es lógica pura (sin React ni red) para poder probarla (scripts: test:cancelled-bookings).
 *
 * Reglas (aprobadas por Pía): se muestran las canceladas desde 7 días atrás en adelante; si el box reactiva la clase, la reserva
 * vuelve a ser "confirmed"/"waiting" y deja de aparecer aquí (el servidor ya no la manda como `cancelled`).
 */

export const CANCELLED_WINDOW_DAYS = 7;

/** Lo que usamos de cada reserva que devuelve GET /bookings (los campos de la clase solo vienen si está cancelada). */
export interface BookingRecordLike {
  id: string;
  sessionId: string;
  status: string;
  className?: string;
  date?: string;
  startTime?: string;
  cancelReason?: string | null;
}

export interface CancelledClassItem {
  /** Id de la reserva (clave estable de la lista). */
  key: string;
  name: string;
  /** "martes 10 de diciembre" */
  dateLabel: string;
  /** "19:00" (24 horas) */
  timeLabel: string;
  /** Motivo escrito por el box, ya recortado; null si no hay. */
  reason: string | null;
  /** Frase completa para lectores de pantalla: "Clase cancelada: Halterofilia, martes 10 de diciembre a las 19:00. Motivo: …" */
  accessibilityLabel: string;
}

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_KEY = /^(\d{1,2}):(\d{2})/;

/** Suma días a un "YYYY-MM-DD" con aritmética UTC (nunca depende de la zona del teléfono). */
export function addDaysToKey(dateKey: string, days: number): string {
  const m = DATE_KEY.exec(dateKey);
  if (!m) return dateKey;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) + days * 86_400_000;
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** "2026-12-08" -> "martes 8 de diciembre". null si la fecha no es válida. */
export function longDateLabel(dateKey: string): string | null {
  const m = DATE_KEY.exec(dateKey);
  if (!m) return null;
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const weekday = new Date(Date.UTC(Number(m[1]), month - 1, day)).getUTCDay();
  return `${WEEKDAYS[weekday]} ${day} de ${MONTHS[month - 1]}`;
}

/** "7:05" o "19:00:00" -> "07:05" / "19:00". null si no es una hora válida. */
export function timeLabel24(time: string): string | null {
  const m = TIME_KEY.exec(time);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

/**
 * Las reservas de clases canceladas que se muestran en "Agendado -> Canceladas", de la más próxima a la más lejana.
 * `todayKey` es el día de HOY en hora de Chile ("YYYY-MM-DD", ver nowInChileParts en lib/dateUtils.ts).
 * Se ignoran las reservas con estado distinto de `cancelled` y las que vengan sin los datos de la clase (servidor antiguo).
 */
export function selectCancelledClasses(
  bookings: readonly BookingRecordLike[] | null | undefined,
  todayKey: string,
): CancelledClassItem[] {
  const earliest = addDaysToKey(todayKey, -CANCELLED_WINDOW_DAYS);
  const seen = new Set<string>();
  const rows: Array<CancelledClassItem & { sortKey: string }> = [];
  for (const b of bookings ?? []) {
    if (b.status !== 'cancelled') continue;
    if (!b.className || !b.date || !b.startTime) continue;
    if (b.date < earliest) continue;
    if (seen.has(b.sessionId)) continue;
    const dateLabel = longDateLabel(b.date);
    const time = timeLabel24(b.startTime);
    if (!dateLabel || !time) continue;
    seen.add(b.sessionId);
    const reason = b.cancelReason?.trim() ? b.cancelReason.trim() : null;
    rows.push({
      key: b.id,
      name: b.className,
      dateLabel,
      timeLabel: time,
      reason,
      accessibilityLabel: `Clase cancelada: ${b.className}, ${dateLabel} a las ${time}.${reason ? ` Motivo: ${reason}` : ''}`,
      sortKey: `${b.date} ${time}`,
    });
  }
  rows.sort((a, b) => (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : 0));
  return rows.map(({ sortKey: _sortKey, ...item }) => item);
}

/**
 * Ids de TODAS las clases que el box canceló y en las que la persona tiene reserva o lista de espera (sin la ventana de 7 días de
 * "Canceladas": esa solo decide qué se lista). Regla: una clase cancelada por el box sale SOLO en "Canceladas", nunca como tomada
 * ni como próxima clase. Si el box la reactiva, el servidor devuelve la reserva como confirmada/en espera y deja de estar aquí.
 * Una reserva que la persona anuló ella misma NO está aquí: el servidor borra esa fila, no la marca como cancelada.
 */
export function cancelledSessionIds(bookings: readonly BookingRecordLike[] | null | undefined): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const b of bookings ?? []) if (b.status === 'cancelled') ids.add(b.sessionId);
  return ids;
}
