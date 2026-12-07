import { classLabel, formatClassDate, formatClassTime } from "./classCancellation";
import { nowInChileParts } from "./dateUtils";

/**
 * LISTA DE ESPERA: reglas puras (sin base de datos), PLAN-LISTA-ESPERA.md. Decisiones aprobadas por Pía el 2026-12-06:
 *  - Opción A, inscripción directa: al liberarse un cupo se inscribe a la primera persona de la lista que cumpla.
 *  - Se salta (sin quitarle el lugar) a quien no tiene clases en su plan (se le avisa) o no está activo en el box (sin aviso).
 *  - Nadie sube con menos de 1 hora para empezar la clase (ni con la clase ya empezada, terminada o cancelada).
 *  - Clase sobrevendida (D8): no sube nadie hasta que haya cupo real (inscritos < aforo).
 *  - Aforo que sube (D9): suben los que quepan, con las mismas reglas (una sola función llena TODOS los cupos libres).
 */

/** Minutos mínimos que tienen que faltar para el inicio de la clase para que una persona de la lista pueda subir. */
export const PROMOTION_CUTOFF_MINUTES = 60;

/** Único estado de `box_members.status` que cuenta como "activo" (los demás: pausado, suspendido, vencido, bloqueado). */
export const MEMBER_ACTIVE_STATUS = "activo";

/** Tipos de aviso nuevos (`wodplace_notifications.kind`; la columna no tiene restricción de valores). */
export const NOTICE_KIND_PROMOTED = "waitlist_promoted";
export const NOTICE_KIND_SKIPPED = "waitlist_skipped";

/** Minutos que faltan para el inicio de la clase, en hora de Chile (negativo si ya empezó). Sin construir `Date` con la hora de la clase. */
export function minutesUntilStartInChile(sessionDate: string, startTime: string, reference: Date = new Date()): number {
  const now = nowInChileParts(reference);
  const [y1, m1, d1] = sessionDate.slice(0, 10).split("-").map(Number);
  const [y2, m2, d2] = now.dateKey.split("-").map(Number);
  const days = Math.round((Date.UTC(y1!, m1! - 1, d1!) - Date.UTC(y2!, m2! - 1, d2!)) / 86_400_000);
  const [h, m] = startTime.split(":").map(Number);
  return days * 1440 + ((h ?? 0) * 60 + (m ?? 0)) - now.minutesOfDay;
}

export type PromotionGate = "ok" | "cancelled" | "ended" | "too_late";

/** ¿Se puede subir gente de la lista a esta clase ahora mismo? */
export function promotionGate(
  session: { status: string; sessionDate: string; startTime: string; durationMinutes: number },
  reference: Date = new Date(),
): PromotionGate {
  if (session.status === "cancelada") return "cancelled";
  const [h, m] = session.startTime.split(":").map(Number);
  const endMinutes = (h ?? 0) * 60 + (m ?? 0) + (session.durationMinutes || 0);
  const now = nowInChileParts(reference);
  const ended = session.sessionDate.slice(0, 10) !== now.dateKey ? session.sessionDate.slice(0, 10) < now.dateKey : endMinutes <= now.minutesOfDay;
  if (ended) return "ended";
  if (minutesUntilStartInChile(session.sessionDate, session.startTime, reference) < PROMOTION_CUTOFF_MINUTES) return "too_late";
  return "ok";
}

/** Cupos reales libres (D8): con la clase sobrevendida (inscritos >= aforo) son 0, nunca negativos. */
export function freeSeats(capacity: number, confirmedCount: number): number {
  return Math.max(0, capacity - confirmedCount);
}

export type PlanUsage = { cap: number; used: number } | null;

/** ¿Se acabaron las clases de su plan? Sin plan o sin tope (ilimitado) = nunca. */
export function planLimitReached(plan: PlanUsage): boolean {
  return plan !== null && plan.used >= plan.cap;
}

export type CandidateVerdict = "ok" | "inactive" | "plan_full" | "plan_expired";

/**
 * Veredicto de una persona de la lista: no activa en el box se salta sin aviso; con el plan vencido antes de la clase
 * (`planExpired`, ver lib/bookingWindow.ts: el día de next_payment_at aún vale) o sin clases en el plan se salta con aviso.
 */
export function judgeCandidate(input: { memberStatus: string | null; plan: PlanUsage; planExpired?: boolean }): CandidateVerdict {
  if (input.memberStatus !== MEMBER_ACTIVE_STATUS) return "inactive";
  if (input.planExpired) return "plan_expired";
  if (planLimitReached(input.plan)) return "plan_full";
  return "ok";
}

export type Candidate = { bookingId: string; userId: string; boxId: string };

/**
 * Llena `seats` cupos recorriendo la lista EN ORDEN. Quien no cumple se salta (conserva su lugar); solo se revisa hasta llenar los cupos.
 * `verdicts` trae el veredicto de cada persona de `ordered` (misma posición).
 */
export function planFill(
  ordered: Candidate[],
  verdicts: CandidateVerdict[],
  seats: number,
): { promote: Candidate[]; skippedPlan: Candidate[]; skippedExpired: Candidate[]; skippedInactive: Candidate[] } {
  const promote: Candidate[] = [];
  const skippedPlan: Candidate[] = [];
  const skippedExpired: Candidate[] = [];
  const skippedInactive: Candidate[] = [];
  for (let i = 0; i < ordered.length && promote.length < seats; i++) {
    const c = ordered[i]!;
    const v = verdicts[i];
    if (v === "ok") promote.push(c);
    else if (v === "plan_full") skippedPlan.push(c);
    else if (v === "plan_expired") skippedExpired.push(c);
    else skippedInactive.push(c);
  }
  return { promote, skippedPlan, skippedExpired, skippedInactive };
}

export type Notice = { title: string; body: string };
type SessionForText = { name: string | null; sessionDate: string; startTime: string };

function when(s: SessionForText): string {
  return `${formatClassDate(s.sessionDate)} a las ${formatClassTime(s.startTime)}`;
}

/** Aviso a quien subió de la lista (decisión D6, aprobada). */
export function buildPromotedNotice(s: SessionForText): Notice {
  return {
    title: "Te inscribimos en una clase",
    body: `Se liberó un cupo y quedaste inscrito en ${classLabel(s.name)} del ${when(s)}. Esta clase cuenta en tu plan. Si no puedes ir, cancela tu reserva en Agenda hasta 1 hora antes.`,
  };
}

/** Aviso a quien se saltó por no tener clases en su plan (decisión D2, aprobada). */
export function buildSkippedNotice(s: SessionForText): Notice {
  return {
    title: "Había un cupo, pero tu plan no tiene clases",
    body: `Se liberó un cupo en ${classLabel(s.name)} del ${when(s)}, pero ya usaste todas las clases de tu plan en este período, así que pasamos al siguiente. Sigues en la lista de espera.`,
  };
}

/** Aviso a quien se saltó porque su plan vence antes de la clase (decisión de Pía, 2026-12-07; mismo trato que "sin clases en su plan"). */
export function buildExpiredNotice(s: SessionForText, expiresOn: string | null): Notice {
  const hasta = expiresOn ? ` el ${formatClassDate(expiresOn)}` : "";
  return {
    title: "Había un cupo, pero tu plan vence antes",
    body: `Se liberó un cupo en ${classLabel(s.name)} del ${when(s)}, pero tu plan vence${hasta}, antes de esa clase, así que pasamos al siguiente. Renueva tu plan para poder entrar. Sigues en la lista de espera.`,
  };
}
