import { randomUUID } from "node:crypto";

import { CancelClassSessionResponse, RestoreClassSessionResponse } from "@workspace/api-zod";
import { db, wodplaceNotificationsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

import {
  buildCancelNotices,
  buildRestoreNotices,
  decideCancel,
  decideRestore,
  normalizeReason,
  pickStudentRecipients,
  shouldNotifyCoach,
  shouldNotifyOnRestore,
  type Notice,
  type SessionForNotice,
} from "../lib/classCancellation";
import { canManageClassSession } from "../lib/classSessionAccess";
import { isSessionEndedInChile } from "../lib/dateUtils";
import { resolveSessionCaller } from "../lib/panelAccess";

/**
 * Cancelar y reactivar una clase (plan de cancelación de clases, paso 3). Estas rutas las usa el panel de administración
 * (paso 5). Cancelar NO borra nada: la clase queda con estado "cancelada" y sus reservas y su lista de espera se conservan
 * (así se puede reactivar); la reserva de una clase cancelada no cuenta para el plan (ver el paso 1).
 *
 * Seguridad: la sesión de Supabase VERIFICADA decide quién llama; el box sale de la fila de la clase en la base, nunca del
 * cliente; admin/dueño de ese box y super admin (aal2 si corresponde) pueden; un coach solo SU clase y con classes_edit;
 * un alumno nunca (canManageClassSession). Todo ocurre en UNA transacción con el mismo candado por clase que POST
 * /bookings, y el estado se vuelve a leer dentro del candado: o queda todo (estado, auditoría y avisos) o no queda nada.
 */
const router: IRouter = Router();

const SESSION_CANCELLED = "cancelada";
const SESSION_SCHEDULED = "programada";

type SessionRow = {
  id: string;
  box_id: string;
  name: string | null;
  session_date: string;
  start_time: string;
  duration_minutes: number;
  status: string;
  coach_id: string | null;
  cancel_notified: boolean | null;
};

type Executor = Pick<typeof db, "execute">;

async function readSession(executor: Executor, sessionId: string, forUpdate: boolean): Promise<SessionRow | null> {
  const rows = await executor.execute<SessionRow>(
    forUpdate
      ? sql`
          SELECT id, box_id, name, session_date::text AS session_date, start_time::text AS start_time,
                 duration_minutes, status, coach_id, cancel_notified
          FROM public.class_sessions WHERE id = ${sessionId} FOR UPDATE`
      : sql`
          SELECT id, box_id, name, session_date::text AS session_date, start_time::text AS start_time,
                 duration_minutes, status, coach_id, cancel_notified
          FROM public.class_sessions WHERE id = ${sessionId}`,
  );
  return rows.rows[0] ?? null;
}

function hasEnded(s: SessionRow): boolean {
  const [h, m] = s.start_time.split(":").map(Number);
  return isSessionEndedInChile(s.session_date, (h ?? 0) * 60 + (m ?? 0) + (s.duration_minutes || 0));
}

function forNotice(s: SessionRow): SessionForNotice {
  return { name: s.name, sessionDate: s.session_date, startTime: s.start_time };
}

type Result = {
  sessionId: string;
  status: "cancelada" | "programada";
  alreadyInState: boolean;
  notifiedCount: number;
  bookings: { confirmed: number; waiting: number };
};

type NoticeSet = { enrolled: Notice; waiting: Notice; coach: Notice };

/**
 * Crea los avisos DENTRO de la transacción: solo a reservas vigentes (inscritos y lista de espera; quien ya canceló su
 * reserva no tiene fila) y, aparte, al coach asignado si lo hace otra persona. Devuelve cuántos alumnos se avisaron.
 */
async function createNotices(
  tx: Executor & Pick<typeof db, "insert">,
  session: SessionRow,
  kind: "class_cancelled" | "class_restored",
  notices: NoticeSet,
  actorAuthUserId: string,
  notifyStudents: boolean,
  recipients: ReturnType<typeof pickStudentRecipients>,
): Promise<number> {
  const rows: Array<typeof wodplaceNotificationsTable.$inferInsert> = [];
  if (notifyStudents) {
    for (const r of recipients) {
      const n = r.kind === "enrolled" ? notices.enrolled : notices.waiting;
      rows.push({ id: `notification-${randomUUID()}`, userId: r.userId, boxId: session.box_id, title: n.title, body: n.body, kind, sessionId: session.id });
    }
  }
  const studentCount = rows.length;

  if (session.coach_id) {
    const coachRows = await tx.execute<{ id: string; auth_id: string }>(sql`
      SELECT wu.id AS id, wu.auth_user_id::text AS auth_id
      FROM public.coaches c
      JOIN public.wodplace_users wu ON wu.auth_user_id = c.user_id
      WHERE c.id = ${session.coach_id} AND c.box_id = ${session.box_id}
      LIMIT 1
    `);
    const coach = coachRows.rows[0];
    if (
      coach &&
      shouldNotifyCoach({
        coachUserId: coach.auth_id,
        actorUserId: actorAuthUserId,
        alreadyRecipient: rows.some((x) => x.userId === coach.id),
      })
    ) {
      rows.push({ id: `notification-${randomUUID()}`, userId: coach.id, boxId: session.box_id, title: notices.coach.title, body: notices.coach.body, kind, sessionId: session.id });
    }
  }

  if (rows.length > 0) await tx.insert(wodplaceNotificationsTable).values(rows);
  return studentCount;
}

async function loadAndAuthorize(req: Request, res: Response) {
  const caller = await resolveSessionCaller(req, res);
  if (!caller) return null;
  const sessionId = String(req.params.sessionId ?? "");
  if (!sessionId) {
    res.status(400).json({ error: "Falta la clase." });
    return null;
  }
  const session = await readSession(db, sessionId, false);
  if (!session) {
    res.status(404).json({ error: "Clase no encontrada." });
    return null;
  }
  if (!(await canManageClassSession(caller, { boxId: session.box_id, coachId: session.coach_id }))) {
    res.status(403).json({ error: "Forbidden" });
    return null;
  }
  return { caller, sessionId };
}

/** POST /class-sessions/:sessionId/cancel  { notify?: boolean (por defecto true), reason?: string (máx. 140) } */
router.post("/class-sessions/:sessionId/cancel", async (req: Request, res: Response) => {
  try {
    const auth = await loadAndAuthorize(req, res);
    if (!auth) return;
    const { caller, sessionId } = auth;

    const body = (req.body ?? {}) as { notify?: unknown; reason?: unknown };
    if (body.notify !== undefined && typeof body.notify !== "boolean") {
      res.status(400).json({ error: "Datos inválidos." });
      return;
    }
    const notify = body.notify !== false;
    const reason = normalizeReason(body.reason);
    if (!reason.ok) {
      res.status(400).json({ error: "El motivo puede tener como máximo 140 caracteres." });
      return;
    }

    const outcome = await db.transaction(async (tx): Promise<{ http: number; payload: unknown }> => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))`); // el mismo candado de POST /bookings
      const session = await readSession(tx, sessionId, true);
      if (!session) return { http: 404, payload: { error: "Clase no encontrada." } };

      const decision = decideCancel(session.status, hasEnded(session));
      if (decision === "ended") return { http: 409, payload: { error: "Esta clase ya terminó.", code: "SESSION_ENDED" } };

      const bookingRows = await tx.execute<{ user_id: string; status: string }>(sql`
        SELECT user_id, status FROM public.class_bookings
        WHERE session_id = ${sessionId} AND box_id = ${session.box_id} AND status IN ('inscrito', 'lista_espera')
      `);
      const recipients = pickStudentRecipients(bookingRows.rows.map((r) => ({ userId: r.user_id, status: r.status })));
      const counts = {
        confirmed: recipients.filter((r) => r.kind === "enrolled").length,
        waiting: recipients.filter((r) => r.kind === "waiting").length,
      };
      if (decision === "already") {
        const payload: Result = { sessionId, status: "cancelada", alreadyInState: true, notifiedCount: 0, bookings: counts };
        return { http: 200, payload };
      }

      await tx.execute(sql`
        UPDATE public.class_sessions
        SET status = ${SESSION_CANCELLED}, cancelled_at = now(), cancelled_by = ${caller.authUserId}::uuid,
            cancel_reason = ${reason.reason}, cancel_notified = ${notify}, updated_at = now()
        WHERE id = ${sessionId}
      `);
      const notifiedCount = await createNotices(tx, session, "class_cancelled", buildCancelNotices(forNotice(session), reason.reason), caller.authUserId, notify, recipients);
      const payload: Result = { sessionId, status: "cancelada", alreadyInState: false, notifiedCount, bookings: counts };
      return { http: 200, payload };
    });

    res.status(outcome.http).json(outcome.http === 200 ? CancelClassSessionResponse.parse(outcome.payload) : outcome.payload);
  } catch (error) {
    req.log.error({ err: error }, "Error cancelling class session");
    res.status(500).json({ error: "No se pudo cancelar la clase. Intenta de nuevo." });
  }
});

/** POST /class-sessions/:sessionId/restore  (sin cuerpo). Decisión 7: solo avisa a los alumnos si al cancelar se avisó. */
router.post("/class-sessions/:sessionId/restore", async (req: Request, res: Response) => {
  try {
    const auth = await loadAndAuthorize(req, res);
    if (!auth) return;
    const { caller, sessionId } = auth;

    const outcome = await db.transaction(async (tx): Promise<{ http: number; payload: unknown }> => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))`);
      const session = await readSession(tx, sessionId, true);
      if (!session) return { http: 404, payload: { error: "Clase no encontrada." } };

      const decision = decideRestore(session.status, hasEnded(session));
      if (decision === "ended") return { http: 409, payload: { error: "Esta clase ya terminó.", code: "SESSION_ENDED" } };

      const bookingRows = await tx.execute<{ user_id: string; status: string }>(sql`
        SELECT user_id, status FROM public.class_bookings
        WHERE session_id = ${sessionId} AND box_id = ${session.box_id} AND status IN ('inscrito', 'lista_espera')
      `);
      const recipients = pickStudentRecipients(bookingRows.rows.map((r) => ({ userId: r.user_id, status: r.status })));
      const counts = {
        confirmed: recipients.filter((r) => r.kind === "enrolled").length,
        waiting: recipients.filter((r) => r.kind === "waiting").length,
      };
      if (decision === "already") {
        const payload: Result = { sessionId, status: session.status === SESSION_CANCELLED ? "cancelada" : "programada", alreadyInState: true, notifiedCount: 0, bookings: counts };
        return { http: 200, payload };
      }

      const notifyStudents = shouldNotifyOnRestore(session.cancel_notified);
      await tx.execute(sql`
        UPDATE public.class_sessions
        SET status = ${SESSION_SCHEDULED}, cancelled_at = NULL, cancelled_by = NULL, cancel_reason = NULL,
            cancel_notified = NULL, updated_at = now()
        WHERE id = ${sessionId}
      `);
      const notifiedCount = await createNotices(tx, session, "class_restored", buildRestoreNotices(forNotice(session)), caller.authUserId, notifyStudents, recipients);
      const payload: Result = { sessionId, status: "programada", alreadyInState: false, notifiedCount, bookings: counts };
      return { http: 200, payload };
    });

    res.status(outcome.http).json(outcome.http === 200 ? RestoreClassSessionResponse.parse(outcome.payload) : outcome.payload);
  } catch (error) {
    req.log.error({ err: error }, "Error restoring class session");
    res.status(500).json({ error: "No se pudo reactivar la clase. Intenta de nuevo." });
  }
});

export default router;
