import { addDays, isAfterDay, isSameDay, MONTH_NAMES } from '../../lib/dateUtils';

/**
 * Cómo se DIBUJA la ventana de agendamiento y el vencimiento del plan (Agenda v2, 2026-12). Solo presentación: quien decide si se puede
 * reservar es el servidor (409 BOOKING_WINDOW_CLOSED / PLAN_EXPIRED); esto solo evita mostrar un botón "Agendar" que se sabe que va a
 * ser rechazado. Misma regla que el servidor (artifacts/api-server/src/lib/bookingWindow.ts): se puede agendar de hoy a hoy+6, y el día
 * del vencimiento del plan aún cuenta como vigente. Puro: recibe fechas ya calculadas (el "hoy" de Chile lo calcula la pantalla).
 */
export type DayLock =
  | { kind: 'opens'; on: Date }
  | { kind: 'expired'; on: Date }
  | null;

/** "YYYY-MM-DD" → medianoche local de ese día; null si viene vacío o mal formado. */
export function parseDateKey(key: string | null | undefined): Date | null {
  const m = typeof key === 'string' ? /^(\d{4})-(\d{2})-(\d{2})/.exec(key) : null;
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/**
 * Qué impide agendar ese día, si algo lo impide. Si la clase es posterior al vencimiento del plan manda el vencimiento (esperar no lo
 * arregla; hay que renovar); si no, y está más allá de hoy+6, "se abre" 6 días antes. Un día pasado no tiene candado (eso lo cubre
 * "Terminada").
 */
export function dayLock(day: Date, maxDate: Date, planExpiresOn: Date | null): DayLock {
  if (planExpiresOn && isAfterDay(day, planExpiresOn)) return { kind: 'expired', on: planExpiresOn };
  if (isAfterDay(day, maxDate)) return { kind: 'opens', on: addDays(day, -6) };
  return null;
}

const WEEKDAY_SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/** "lun 14 dic" */
export function shortDayText(date: Date): string {
  return `${WEEKDAY_SHORT[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()].slice(0, 3).toLowerCase()}`;
}

/** "14 dic" (sin día de la semana: el vencimiento del plan es una fecha, no un día de clase). */
export function dateOnlyText(date: Date): string {
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()].slice(0, 3).toLowerCase()}`;
}

/** Texto de una clase con candado (sin forma de botón). */
export function lockLabel(lock: NonNullable<DayLock>): string {
  return lock.kind === 'opens' ? `Se abre el ${shortDayText(lock.on)}` : 'Plan vencido';
}

/**
 * Agenda v3: un día POSTERIOR al vencimiento del plan no se puede tocar ni elegir (esperar no lo arregla; hay que renovar). El día del
 * vencimiento aún cuenta. Sin dato de vencimiento no se bloquea nada (el servidor igual rechaza con PLAN_EXPIRED).
 */
export function isAfterPlanExpiry(day: Date, planExpiresOn: Date | null): boolean {
  return !!planExpiresOn && isAfterDay(day, planExpiresOn);
}

/** Frase bajo el calendario: vigente → "Tu plan vence el 14 dic"; ya vencido → con la indicación de renovar. null si no hay dato. */
export function planExpiryNotice(today: Date, planExpiresOn: Date | null): { expired: boolean; text: string } | null {
  if (!planExpiresOn) return null;
  if (isAfterDay(today, planExpiresOn)) {
    return { expired: true, text: `Tu plan venció el ${dateOnlyText(planExpiresOn)}. Renuévalo con tu box para agendar.` };
  }
  return { expired: false, text: `Tu plan vence el ${dateOnlyText(planExpiresOn)}` };
}

/** ¿Es este día el del vencimiento del plan? (para marcarlo en el calendario) */
export function isExpiryDay(day: Date, planExpiresOn: Date | null): boolean {
  return !!planExpiresOn && isSameDay(day, planExpiresOn);
}
