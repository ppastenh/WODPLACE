import { randomUUID } from "node:crypto";

import { classBookingsTable, db, wodplaceNotificationsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

import { isAfterPlanExpiry } from "./bookingWindow";
import { lockPlanOf, readPlanExpiry, readPlanUsage } from "./planLimit";
import {
  NOTICE_KIND_PROMOTED,
  NOTICE_KIND_SKIPPED,
  buildExpiredNotice,
  buildPromotedNotice,
  buildSkippedNotice,
  freeSeats,
  judgeCandidate,
  planFill,
  promotionGate,
  type Candidate,
  type CandidateVerdict,
  type PromotionGate,
} from "./waitlist";

type Tx = Pick<typeof db, "execute" | "insert" | "update">;

const DB_CONFIRMED = "inscrito";
const DB_WAITING = "lista_espera";

export type FillResult = {
  /** Por qué no se intentó subir a nadie (clase cancelada, terminada, a menos de 1 hora, o sin cupo real). `ok` = se intentó. */
  gate: PromotionGate | "no_seats" | "no_session";
  /** ids de usuario que subieron, en orden. */
  promoted: string[];
  /** Saltados por no tener clases en su plan (se les avisó) y por no estar activos (sin aviso); conservan su lugar. */
  skippedPlan: string[];
  /** Saltados porque su plan vence antes de la clase (se les avisó); conservan su lugar. */
  skippedExpired: string[];
  skippedInactive: string[];
};

/**
 * Llena con gente de la lista de espera TODOS los cupos reales libres de una clase (PLAN-LISTA-ESPERA.md). La llaman: cancelar la
 * reserva propia, quitar a alguien desde el panel y subir el aforo. DEBE correr dentro de una transacción que ya tomó el candado
 * por clase (`pg_advisory_xact_lock(hashtext(sessionId))`, el mismo de POST /bookings): así dos operaciones a la vez no suben a la
 * misma persona ni dejan la clase pasada de aforo. Todo (cambio de estado y avisos) queda junto o no queda nada.
 */
export async function fillFreeSeats(tx: Tx, sessionId: string, reference: Date = new Date()): Promise<FillResult> {
  const empty = (gate: FillResult["gate"]): FillResult => ({ gate, promoted: [], skippedPlan: [], skippedExpired: [], skippedInactive: [] });

  const sessionRows = await tx.execute<{
    box_id: string;
    name: string | null;
    session_date: string;
    start_time: string;
    duration_minutes: number;
    capacity: number;
    status: string;
  }>(sql`
    SELECT box_id, name, session_date::text AS session_date, start_time::text AS start_time, duration_minutes, capacity, status
    FROM public.class_sessions WHERE id = ${sessionId}
  `);
  const session = sessionRows.rows[0];
  if (!session) return empty("no_session");

  const gate = promotionGate(
    { status: session.status, sessionDate: session.session_date, startTime: session.start_time, durationMinutes: session.duration_minutes },
    reference,
  );
  if (gate !== "ok") return empty(gate);

  const confirmedRows = await tx.execute<{ n: number }>(sql`
    SELECT count(*)::int AS n FROM public.class_bookings WHERE session_id = ${sessionId} AND status = ${DB_CONFIRMED}
  `);
  const seats = freeSeats(session.capacity, confirmedRows.rows[0]?.n ?? 0);
  if (seats <= 0) return empty("no_seats");

  const waitingRows = await tx.execute<{ id: string; user_id: string; box_id: string }>(sql`
    SELECT id, user_id, box_id FROM public.class_bookings
    WHERE session_id = ${sessionId} AND status = ${DB_WAITING}
    ORDER BY created_at ASC, id ASC
  `);
  const ordered: Candidate[] = waitingRows.rows.map((r) => ({ bookingId: r.id, userId: r.user_id, boxId: r.box_id }));
  if (ordered.length === 0) return { ...empty("ok") };

  // Candado por persona (orden alfabético) ANTES de leer el plan de cada una: si no, reservar otra clase a la vez podría pasarse del tope.
  await lockPlanOf(tx, ordered.map((c) => c.userId));
  const statusRows = await tx.execute<{ user_id: string; status: string }>(sql`
    SELECT user_id, status FROM public.box_members WHERE box_id = ${session.box_id} AND user_id IN (${sql.join(ordered.map((c) => sql`${c.userId}`), sql`, `)})
  `);
  const statusOf = new Map(statusRows.rows.map((r) => [r.user_id, r.status]));
  const verdicts: CandidateVerdict[] = [];
  const expiryOf = new Map<string, string | null>();
  for (const c of ordered) {
    const memberStatus = statusOf.get(c.userId) ?? null;
    // Solo se calcula el plan de quien está activo (no hace falta para saltar a un inactivo).
    const plan = memberStatus === "activo" ? await readPlanUsage(tx, session.box_id, c.userId) : null;
    // Plan vencido antes de la clase (el día de next_payment_at aún vale): se salta con aviso, igual que "sin clases en su plan".
    const expiry = memberStatus === "activo" ? await readPlanExpiry(tx, session.box_id, c.userId) : null;
    if (isAfterPlanExpiry(session.session_date, expiry)) expiryOf.set(c.userId, expiry);
    verdicts.push(judgeCandidate({ memberStatus, plan, planExpired: expiryOf.has(c.userId) }));
  }

  const { promote, skippedPlan, skippedExpired, skippedInactive } = planFill(ordered, verdicts, seats);
  const text = { name: session.name, sessionDate: session.session_date, startTime: session.start_time };

  for (const c of promote) {
    await tx.update(classBookingsTable).set({ status: DB_CONFIRMED }).where(eq(classBookingsTable.id, c.bookingId));
    const n = buildPromotedNotice(text);
    await tx.insert(wodplaceNotificationsTable).values({
      id: `notification-${randomUUID()}`,
      userId: c.userId,
      boxId: c.boxId,
      title: n.title,
      body: n.body,
      kind: NOTICE_KIND_PROMOTED,
      sessionId,
    });
  }

  // Aviso a quien se saltó por no tener clases en su plan: UNA vez por clase (no se repite en cada cupo que se libera).
  for (const c of skippedPlan) {
    const prev = await tx.execute<{ n: number }>(sql`
      SELECT count(*)::int AS n FROM public.wodplace_notifications
      WHERE user_id = ${c.userId} AND session_id = ${sessionId} AND kind = ${NOTICE_KIND_SKIPPED}
    `);
    if ((prev.rows[0]?.n ?? 0) > 0) continue;
    const n = buildSkippedNotice(text);
    await tx.insert(wodplaceNotificationsTable).values({
      id: `notification-${randomUUID()}`,
      userId: c.userId,
      boxId: c.boxId,
      title: n.title,
      body: n.body,
      kind: NOTICE_KIND_SKIPPED,
      sessionId,
    });
  }

  // Aviso a quien se saltó por plan vencido: también UNA vez por clase (comparte el tipo de aviso con "sin clases en su plan").
  for (const c of skippedExpired) {
    const prev = await tx.execute<{ n: number }>(sql`
      SELECT count(*)::int AS n FROM public.wodplace_notifications
      WHERE user_id = ${c.userId} AND session_id = ${sessionId} AND kind = ${NOTICE_KIND_SKIPPED}
    `);
    if ((prev.rows[0]?.n ?? 0) > 0) continue;
    const n = buildExpiredNotice(text, expiryOf.get(c.userId) ?? null);
    await tx.insert(wodplaceNotificationsTable).values({
      id: `notification-${randomUUID()}`,
      userId: c.userId,
      boxId: c.boxId,
      title: n.title,
      body: n.body,
      kind: NOTICE_KIND_SKIPPED,
      sessionId,
    });
  }

  return {
    gate: "ok",
    promoted: promote.map((c) => c.userId),
    skippedPlan: skippedPlan.map((c) => c.userId),
    skippedExpired: skippedExpired.map((c) => c.userId),
    skippedInactive: skippedInactive.map((c) => c.userId),
  };
}

