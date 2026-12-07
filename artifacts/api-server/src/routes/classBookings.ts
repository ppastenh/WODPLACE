import { PromoteClassWaitlistResponse, RemoveClassBookingResponse } from "@workspace/api-zod";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

import { canManageClassBookings } from "../lib/classSessionAccess";
import { resolveSessionCaller } from "../lib/panelAccess";
import { fillFreeSeats, type FillResult } from "../lib/waitlistPromotion";

/**
 * Quitar una reserva y llenar cupos desde la lista de espera, para el panel de administración (PLAN-LISTA-ESPERA.md).
 * Hoy el panel borra la fila directo en la base (sin subir a nadie); estas rutas hacen lo mismo pero con la lista de espera.
 *
 * Seguridad: la sesión de Supabase VERIFICADA decide quién llama; el box sale de la fila de la clase, nunca del cliente; pueden
 * administrador/dueño de ESE box, super admin (aal2 si corresponde) y un coach solo en SU clase y con `bookings_manage`
 * (canManageClassBookings, la misma regla que la base exige hoy para borrar reservas). Todo corre en UNA transacción con el
 * mismo candado por clase que POST /bookings.
 */
const router: IRouter = Router();

type SessionRow = { id: string; box_id: string; coach_id: string | null };

async function loadAndAuthorize(req: Request, res: Response) {
  const caller = await resolveSessionCaller(req, res);
  if (!caller) return null;
  const sessionId = String(req.params.sessionId ?? "");
  if (!sessionId) {
    res.status(400).json({ error: "Falta la clase." });
    return null;
  }
  const rows = await db.execute<SessionRow>(sql`SELECT id, box_id, coach_id FROM public.class_sessions WHERE id = ${sessionId}`);
  const session = rows.rows[0];
  if (!session) {
    res.status(404).json({ error: "Clase no encontrada." });
    return null;
  }
  if (!(await canManageClassBookings(caller, { boxId: session.box_id, coachId: session.coach_id }))) {
    res.status(403).json({ error: "Forbidden" });
    return null;
  }
  return { sessionId, boxId: session.box_id };
}

/** `no_session` no llega aquí (la clase ya se leyó y existe), pero el tipo lo incluye. */
function fillPayload(sessionId: string, fill: FillResult) {
  return {
    sessionId,
    gate: fill.gate === "no_session" ? ("no_seats" as const) : fill.gate,
    promotedUserIds: fill.promoted,
    skippedForPlanCount: fill.skippedPlan.length + fill.skippedExpired.length,
    skippedInactiveCount: fill.skippedInactive.length,
  };
}

/** POST /class-sessions/:sessionId/bookings/:bookingId/remove  (sin cuerpo). No avisa a quien se quita (decisión de Pía, 2026-12-06). */
router.post("/class-sessions/:sessionId/bookings/:bookingId/remove", async (req: Request, res: Response) => {
  try {
    const auth = await loadAndAuthorize(req, res);
    if (!auth) return;
    const { sessionId, boxId } = auth;
    const bookingId = String(req.params.bookingId ?? "");

    const outcome = await db.transaction(async (tx): Promise<{ http: number; payload: unknown }> => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))`); // el mismo candado de POST /bookings
      const found = await tx.execute<{ status: string }>(sql`
        SELECT status FROM public.class_bookings WHERE id = ${bookingId} AND session_id = ${sessionId} AND box_id = ${boxId}
      `);
      const booking = found.rows[0];
      if (!booking) return { http: 404, payload: { error: "No encontramos esa reserva." } };

      await tx.execute(sql`DELETE FROM public.class_bookings WHERE id = ${bookingId} AND session_id = ${sessionId} AND box_id = ${boxId}`);
      const wasConfirmed = booking.status === "inscrito";
      // Solo quitar a alguien INSCRITO libera un cupo; quitar a alguien de la lista no sube a nadie.
      const fill: FillResult = wasConfirmed ? await fillFreeSeats(tx, sessionId) : { gate: "ok", promoted: [], skippedPlan: [], skippedExpired: [], skippedInactive: [] };
      return {
        http: 200,
        payload: { sessionId, bookingId, removedStatus: wasConfirmed ? "confirmed" : "waiting", fill: fillPayload(sessionId, fill) },
      };
    });

    res.status(outcome.http).json(outcome.http === 200 ? RemoveClassBookingResponse.parse(outcome.payload) : outcome.payload);
  } catch (error) {
    req.log.error({ err: error }, "Error removing class booking");
    res.status(500).json({ error: "No se pudo quitar la reserva. Intenta de nuevo." });
  }
});

/** POST /class-sessions/:sessionId/promote-waitlist  (sin cuerpo). Llena con la lista de espera los cupos reales libres (p. ej. tras subir el aforo). */
router.post("/class-sessions/:sessionId/promote-waitlist", async (req: Request, res: Response) => {
  try {
    const auth = await loadAndAuthorize(req, res);
    if (!auth) return;
    const { sessionId } = auth;

    const fill = await db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))`);
      return fillFreeSeats(tx, sessionId);
    });
    res.json(PromoteClassWaitlistResponse.parse(fillPayload(sessionId, fill)));
  } catch (error) {
    req.log.error({ err: error }, "Error promoting class waitlist");
    res.status(500).json({ error: "No se pudo llenar desde la lista de espera. Intenta de nuevo." });
  }
});

export default router;
