/**
 * REGLAS PURAS de cuándo se puede agendar (sin base de datos), decisión de Pía del 2026-12-07:
 *  - Ventana de 7 días corridos contando hoy, en hora de Chile: se puede agendar desde hoy hasta hoy + 6 (cada día, a las 00:00 de Chile,
 *    se abre un día nuevo). No es la semana de lunes a domingo.
 *  - El plan vence en `box_members.next_payment_at`; ese día CUENTA como vigente (igual que el panel, que marca "Vigente" si la fecha
 *    es mayor o igual que hoy). Una clase posterior a esa fecha no se puede agendar. Sin plan o sin fecha: sin esta regla.
 * Solo aplican al autoservicio del alumno (POST /bookings). El panel escribe directo y no pasa por aquí; las reservas ya hechas no se tocan.
 * Todo con claves de fecha "YYYY-MM-DD" y aritmética en UTC al mediodía: nunca un `Date` en la hora local del servidor.
 */
export const BOOKING_WINDOW_DAYS = 7;

/** Suma días a una clave "YYYY-MM-DD" (puede ser negativo). */
export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.slice(0, 10).split("-").map(Number);
  const t = new Date(Date.UTC(y!, m! - 1, d!, 12) + days * 86_400_000);
  return t.toISOString().slice(0, 10);
}

/** Último día que se puede agendar hoy: hoy + 6. */
export function lastBookableDateKey(todayKey: string): string {
  return addDaysToDateKey(todayKey, BOOKING_WINDOW_DAYS - 1);
}

/** Primer día en que se abre una clase de esa fecha: la fecha de la clase menos 6 días. */
export function windowOpensOnDateKey(sessionDateKey: string): string {
  return addDaysToDateKey(sessionDateKey, -(BOOKING_WINDOW_DAYS - 1));
}

/** ¿La clase cae después de la ventana (todavía no se abre)? */
export function isBeyondBookingWindow(sessionDateKey: string, todayKey: string): boolean {
  return sessionDateKey.slice(0, 10) > lastBookableDateKey(todayKey);
}

/** ¿La clase cae DESPUÉS del vencimiento del plan? El día de `next_payment_at` aún es válido. `null` = sin plan o sin fecha: nunca. */
export function isAfterPlanExpiry(sessionDateKey: string, nextPaymentAt: string | null | undefined): boolean {
  if (!nextPaymentAt) return false;
  return sessionDateKey.slice(0, 10) > nextPaymentAt.slice(0, 10);
}
