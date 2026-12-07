import { nowInChileParts } from "./time";

/**
 * LISTA DE ESPERA, reglas puras para ADELANTAR en pantalla qué pasará (PLAN-LISTA-ESPERA.md). La decisión REAL la toma siempre el
 * servidor (api-server, lib/waitlist.ts); esto es solo la vista previa de la confirmación y debe decir lo mismo. Una prueba
 * (scripts/src/test-waitlist-panel.ts) compara estas funciones con las del servidor para que no se desvíen.
 * Sin imports de red ni de la base: se puede probar sola.
 */

/** Minutos mínimos que tienen que faltar para el inicio para que alguien de la lista pueda subir (igual que el servidor). */
export const PROMOTION_CUTOFF_MINUTES = 60;

export type SessionForGate = { status: string; session_date: string; start_time: string; duration_minutes: number };
export type PromotionGate = "ok" | "cancelled" | "ended" | "too_late";

function minutesUntilStart(sessionDate: string, startTime: string, reference: Date): number {
  const now = nowInChileParts(reference);
  const [y1, m1, d1] = sessionDate.slice(0, 10).split("-").map(Number);
  const [y2, m2, d2] = now.dateKey.split("-").map(Number);
  const days = Math.round((Date.UTC(y1!, m1! - 1, d1!) - Date.UTC(y2!, m2! - 1, d2!)) / 86_400_000);
  const [h, m] = startTime.split(":").map(Number);
  return days * 1440 + ((h ?? 0) * 60 + (m ?? 0)) - now.minutesOfDay;
}

export function promotionGate(s: SessionForGate, reference: Date = new Date()): PromotionGate {
  if (s.status === "cancelada") return "cancelled";
  const [h, m] = s.start_time.split(":").map(Number);
  const endMinutes = (h ?? 0) * 60 + (m ?? 0) + (s.duration_minutes || 0);
  const now = nowInChileParts(reference);
  const date = s.session_date.slice(0, 10);
  const ended = date !== now.dateKey ? date < now.dateKey : endMinutes <= now.minutesOfDay;
  if (ended) return "ended";
  if (minutesUntilStart(date, s.start_time, reference) < PROMOTION_CUTOFF_MINUTES) return "too_late";
  return "ok";
}

export function freeSeats(capacity: number, confirmed: number): number {
  return Math.max(0, capacity - confirmed);
}

export type WaitingPerson = {
  userId: string;
  name: string;
  /** `box_members.status` de la persona en este box (solo "activo" puede subir). */
  memberStatus: string | null;
  /** Clases usadas / incluidas en el período; null = sin tope. */
  plan: { used: number; cap: number } | null;
};

export type Verdict = "ok" | "inactive" | "plan_full";

export function judge(p: WaitingPerson): Verdict {
  if (p.memberStatus !== "activo") return "inactive";
  if (p.plan !== null && p.plan.used >= p.plan.cap) return "plan_full";
  return "ok";
}

/** Recorre la lista EN ORDEN y llena `seats` cupos; quien no cumple se salta (igual que el servidor). */
export function fillOrder(waiting: WaitingPerson[], seats: number): { promote: WaitingPerson[]; planFull: WaitingPerson[]; inactive: WaitingPerson[] } {
  const promote: WaitingPerson[] = [];
  const planFull: WaitingPerson[] = [];
  const inactive: WaitingPerson[] = [];
  for (let i = 0; i < waiting.length && promote.length < seats; i++) {
    const p = waiting[i]!;
    const v = judge(p);
    if (v === "ok") promote.push(p);
    else if (v === "plan_full") planFull.push(p);
    else inactive.push(p);
  }
  return { promote, planFull, inactive };
}

export type Preview =
  | { kind: "none" } // no hay lista de espera o quitar no libera cupo: no se dice nada de la lista
  | { kind: "promote"; names: string[] }
  | { kind: "nobody"; reason: string };

const REASON_GATE: Record<Exclude<PromotionGate, "ok">, string> = {
  cancelled: "la clase está cancelada",
  ended: "la clase ya terminó",
  too_late: "falta menos de 1 hora para que empiece",
};

function skipReason(planFull: number, inactive: number): string {
  const parts: string[] = [];
  if (planFull > 0) parts.push(planFull === 1 ? "1 persona ya usó todas las clases de su plan" : `${planFull} personas ya usaron todas las clases de su plan`);
  if (inactive > 0) parts.push(inactive === 1 ? "1 persona no está activa en el box" : `${inactive} personas no están activas en el box`);
  return parts.join(" y ");
}

/**
 * Vista previa de QUITAR una reserva. `confirmedBefore` = inscritos ahora (con la persona que se quita adentro).
 * Si se quita a alguien de la lista, o no hay lista, no cambia nada para nadie más.
 */
export function previewRemoval(input: {
  removedStatus: "inscrito" | "lista_espera";
  session: SessionForGate & { capacity: number };
  confirmedBefore: number;
  waiting: WaitingPerson[]; // en orden, SIN la persona que se quita
  reference?: Date;
}): Preview {
  if (input.removedStatus !== "inscrito" || input.waiting.length === 0) return { kind: "none" };
  const gate = promotionGate(input.session, input.reference);
  if (gate !== "ok") return { kind: "nobody", reason: REASON_GATE[gate] };
  const seats = freeSeats(input.session.capacity, input.confirmedBefore - 1);
  if (seats <= 0) return { kind: "nobody", reason: "la clase sigue sin cupo (tiene más inscritos que cupos)" };
  return summarize(fillOrder(input.waiting, seats));
}

/** Vista previa de SUBIR el aforo de una clase: quién subirá de la lista con los cupos nuevos. */
export function previewCapacityRaise(input: {
  session: SessionForGate & { capacity: number }; // con el aforo NUEVO
  confirmed: number;
  waiting: WaitingPerson[];
  reference?: Date;
}): Preview {
  if (input.waiting.length === 0) return { kind: "none" };
  const gate = promotionGate(input.session, input.reference);
  if (gate !== "ok") return { kind: "nobody", reason: REASON_GATE[gate] };
  const seats = freeSeats(input.session.capacity, input.confirmed);
  if (seats <= 0) return { kind: "nobody", reason: "los cupos nuevos no alcanzan para nadie más" };
  return summarize(fillOrder(input.waiting, seats));
}

function summarize(f: ReturnType<typeof fillOrder>): Preview {
  if (f.promote.length > 0) return { kind: "promote", names: f.promote.map((p) => p.name) };
  return { kind: "nobody", reason: skipReason(f.planFull.length, f.inactive.length) || "nadie de la lista cumple las condiciones" };
}

/** Lista de nombres en español: "Ana", "Ana y Luis", "Ana, Luis y Rosa". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
}

/** Texto de la vista previa para la confirmación. `null` = no agregar nada. */
export function previewText(p: Preview): string | null {
  if (p.kind === "none") return null;
  if (p.kind === "promote") return `Subirá ${joinNames(p.names)} de la lista de espera.`;
  return `Nadie de la lista puede subir: ${p.reason}.`;
}

/** Texto del resultado REAL (lo que respondió el servidor) para el aviso en pantalla. `null` = no hubo lista que mover. */
export function resultText(input: { promotedNames: string[]; gate: string; skippedForPlan: number; skippedInactive: number; hadWaiting: boolean }): string | null {
  if (input.promotedNames.length > 0) return `Subió ${joinNames(input.promotedNames)} de la lista de espera.`;
  if (!input.hadWaiting) return null;
  if (input.gate === "cancelled") return "Nadie de la lista pudo subir: la clase está cancelada.";
  if (input.gate === "ended") return "Nadie de la lista pudo subir: la clase ya terminó.";
  if (input.gate === "too_late") return "Nadie de la lista pudo subir: falta menos de 1 hora para que empiece.";
  if (input.gate === "no_seats") return "Nadie de la lista pudo subir: la clase no tiene cupo libre.";
  return `Nadie de la lista pudo subir: ${skipReason(input.skippedForPlan, input.skippedInactive) || "nadie cumple las condiciones"}.`;
}
