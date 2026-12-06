import {
  CancelBookingBody,
  CancelBookingResponse,
  CreateBookingBody,
  CreateBookingResponse,
  ListBookingsQueryParams,
  ListBookingsResponse,
  ListClassSessionsQueryParams,
  ListClassSessionsResponse,
} from "@workspace/api-zod";
import {
  classBookingsTable,
  db,
  wodplaceNotificationsTable,
} from "@workspace/db";
import { and, asc, eq, sql } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

import { resolveBoxIdForAthlete } from "../lib/boxContext";
import { isAnyStaff } from "../lib/boxOwnership";
import { computePendingSlugs } from "./contracts";
import { isContractAcceptanceEnforced } from "../lib/featureFlags";
import { assertOwnsAccount, resolveSupabaseUser } from "../lib/supabaseAuth";
import { isSessionEndedInChile } from "../lib/dateUtils";

const router: IRouter = Router();
const WAITLIST_LIMIT = 5;

// class_bookings' real status vocabulary — the SAME strings box-admin's own
// class-scheduling UI already writes/reads on this table (see
// classes.$id.tsx). The wire contract this app's own client sees
// (BookingRecord.status / CreateBookingResponse.status) stays
// "confirmed"/"waiting" regardless — only these two constants ever touch
// the database.
const DB_CONFIRMED = "inscrito";
const DB_WAITING = "lista_espera";
// class_sessions.status de una clase cancelada por el box (plan de cancelación de clases, paso 1). Las reservas de
// una clase cancelada NO se tocan (así se puede reactivar), por eso toda consulta que cuenta reservas la excluye.
const SESSION_CANCELLED = "cancelada";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Human label for the promotion notification — looks up the real session
 *  since `sessionId` is now an opaque class_sessions.id (a uuid), not the
 *  old "date_time" string a label could be parsed back out of. */
async function describeSession(sessionId: string): Promise<string> {
  const rows = await db.execute<{
    name: string;
    session_date: string;
    start_time: string;
  }>(sql`
    SELECT name, session_date, start_time FROM public.class_sessions WHERE id = ${sessionId}
  `);
  const row = rows.rows[0];
  if (!row) return "la clase seleccionada";
  const [year, month, day] = row.session_date.split("-");
  const time = row.start_time.slice(0, 5);
  const label = row.name?.trim() || "tu clase";
  return `${label} del ${day}/${month} a las ${time}`;
}

function positionInWaitingRows(
  waiting: Array<{ id: string }>,
  bookingId: string,
): number | null {
  const index = waiting.findIndex((row) => row.id === bookingId);
  return index === -1 ? null : index + 1;
}

async function positionFor(
  tx: Pick<typeof db, "select">,
  sessionId: string,
  bookingId: string,
): Promise<number | null> {
  const waiting = await tx
    .select({ id: classBookingsTable.id })
    .from(classBookingsTable)
    .where(
      and(
        eq(classBookingsTable.sessionId, sessionId),
        eq(classBookingsTable.status, DB_WAITING),
      ),
    )
    .orderBy(asc(classBookingsTable.createdAt), asc(classBookingsTable.id));

  return positionInWaitingRows(waiting, bookingId);
}

/**
 * GET /class-sessions?userId=&from=&to=
 *
 * Replaces the old client-side fixed mock schedule — real class_sessions
 * for this athlete's box (via box_members, see resolveBoxIdForAthlete), in
 * one range query rather than one call per calendar day. No box -> empty
 * list, never another box's (or nobody's) schedule.
 */
router.get("/class-sessions", async (req: Request, res: Response) => {
  const parsed = ListClassSessionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "userId, from and to are required" });
    return;
  }
  const { userId, from, to } = parsed.data;
  if (!(await assertOwnsAccount(req, res, userId))) return;

  try {
    const boxId = await resolveBoxIdForAthlete(userId);
    if (!boxId) {
      res.json(ListClassSessionsResponse.parse([]));
      return;
    }

    const sessions = await db.execute<{
      id: string;
      box_id: string;
      name: string;
      session_date: string;
      start_time: string;
      duration_minutes: number;
      capacity: number;
      level: string;
      coach_name: string | null;
      notes: string | null;
    }>(sql`
      SELECT cs.id, cs.box_id, coalesce(nullif(cs.name, ''), cl.name, 'Clase') AS name,
             cs.session_date::text AS session_date, cs.start_time::text AS start_time,
             cs.duration_minutes, cs.capacity, cs.level,
             co.name AS coach_name, cs.notes
      FROM public.class_sessions cs
      LEFT JOIN public.classes cl ON cl.id = cs.class_id
      LEFT JOIN public.coaches co ON co.id = cs.coach_id
      WHERE cs.box_id = ${boxId}
        AND cs.session_date >= ${from}
        AND cs.session_date <= ${to}
        AND cs.status != 'cancelada'
      ORDER BY cs.session_date ASC, cs.start_time ASC
    `);

    if (sessions.rows.length === 0) {
      res.json(ListClassSessionsResponse.parse([]));
      return;
    }

    const sessionIds = sessions.rows.map((r) => r.id);
    // `= ANY(${array})` doesn't work with drizzle's `sql` tag — interpolating
    // an array renders as a parenthesized scalar list "($1, $2, ...)", which
    // Postgres's ANY() rejects ("requires array on right side"); sql.join
    // builds a real `IN (...)` list instead. sessionIds is never empty here
    // (guarded by the early return above).
    const bookings = await db.execute<{
      session_id: string;
      user_id: string;
      status: string;
      created_at: string;
      user_name: string;
    }>(sql`
      SELECT cb.session_id, cb.user_id, cb.status, cb.created_at, wu.name AS user_name
      FROM public.class_bookings cb
      JOIN public.wodplace_users wu ON wu.id = cb.user_id
      WHERE cb.session_id IN (${sql.join(sessionIds.map((id) => sql`${id}`), sql`, `)})
      ORDER BY cb.created_at ASC
    `);

    const bySession = new Map<string, typeof bookings.rows>();
    for (const row of bookings.rows) {
      const list = bySession.get(row.session_id) ?? [];
      list.push(row);
      bySession.set(row.session_id, list);
    }

    const result = sessions.rows.map((s) => {
      const rows = bySession.get(s.id) ?? [];
      const confirmed = rows.filter((r) => r.status === DB_CONFIRMED);
      const waiting = rows.filter((r) => r.status === DB_WAITING);
      const mine = rows.find((r) => r.user_id === userId);

      let myStatus: "none" | "confirmed" | "waiting" = "none";
      let myWaitlistPosition: number | null = null;
      if (mine?.status === DB_CONFIRMED) {
        myStatus = "confirmed";
      } else if (mine?.status === DB_WAITING) {
        myStatus = "waiting";
        myWaitlistPosition = waiting.findIndex((r) => r.user_id === userId) + 1;
      }

      return {
        id: s.id,
        boxId: s.box_id,
        name: s.name,
        date: s.session_date,
        startTime: s.start_time.slice(0, 5),
        durationMinutes: s.duration_minutes,
        capacity: s.capacity,
        level: s.level,
        coachName: s.coach_name,
        confirmedCount: confirmed.length,
        remaining: Math.max(0, s.capacity - confirmed.length),
        myStatus,
        myWaitlistPosition,
        attendeeNames: confirmed.map((r) => r.user_name),
        // Only for athletes actually booked into it -- never leak a
        // coach's class notes to someone just browsing the calendar.
        notes: myStatus !== "none" ? s.notes : null,
      };
    });

    res.json(ListClassSessionsResponse.parse(result));
  } catch (error) {
    req.log.error({ err: error }, "Error listing class sessions");
    res.status(500).json({ error: "Failed to list class sessions" });
  }
});

router.get("/bookings", async (req: Request, res: Response) => {
  const parsed = ListBookingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "userId is required" });
    return;
  }
  if (!(await assertOwnsAccount(req, res, parsed.data.userId))) return;

  try {
    const rows = await db
      .select()
      .from(classBookingsTable)
      .where(eq(classBookingsTable.userId, parsed.data.userId))
      .orderBy(asc(classBookingsTable.createdAt));

    // Las reservas de una clase CANCELADA se devuelven como "cancelled" (nunca como "confirmed" ni en espera): la
    // persona la tenía agendada y la ve como "Cancelada" en sus reservas. Las reservas no se tocan en la base.
    // Para esas reservas se agregan los datos de la clase (nombre, día, hora, motivo): la app no los tiene porque
    // GET /class-sessions esconde las clases canceladas. Solo campos nuevos; los de siempre no cambian.
    type CancelledSessionInfo = {
      id: string;
      name: string;
      date: string;
      start_time: string;
      duration_minutes: number;
      cancel_reason: string | null;
    };
    const cancelledSessions = new Map<string, CancelledSessionInfo>();
    const sessionIdsOfUser = [...new Set(rows.map((r) => r.sessionId))];
    if (sessionIdsOfUser.length > 0) {
      const cancelledRows = await db.execute<CancelledSessionInfo>(sql`
        SELECT id, name, session_date::text AS date, to_char(start_time, 'HH24:MI') AS start_time, duration_minutes, cancel_reason
        FROM public.class_sessions
        WHERE status = ${SESSION_CANCELLED}
          AND id IN (${sql.join(sessionIdsOfUser.map((id) => sql`${id}`), sql`, `)})
      `);
      for (const r of cancelledRows.rows) cancelledSessions.set(r.id, r);
    }

    const result = await Promise.all(
      rows.map(async (row) => {
        const cancelledSession = cancelledSessions.get(row.sessionId);
        if (cancelledSession) {
          return {
            id: row.id,
            sessionId: row.sessionId,
            userId: row.userId,
            status: "cancelled" as const,
            createdAt: row.createdAt.toISOString(),
            position: null,
            className: cancelledSession.name,
            date: cancelledSession.date,
            startTime: cancelledSession.start_time,
            durationMinutes: cancelledSession.duration_minutes,
            cancelReason: cancelledSession.cancel_reason,
          };
        }
        return {
          id: row.id,
          sessionId: row.sessionId,
          userId: row.userId,
          status: (row.status === DB_WAITING ? "waiting" : "confirmed") as "confirmed" | "waiting",
          createdAt: row.createdAt.toISOString(),
          position:
            row.status === DB_WAITING
              ? await positionFor(db, row.sessionId, row.id)
              : null,
        };
      }),
    );

    res.json(ListBookingsResponse.parse(result));
  } catch (error) {
    req.log.error({ err: error }, "Error listing class bookings");
    res.status(500).json({ error: "Failed to list bookings" });
  }
});

router.post("/bookings", async (req: Request, res: Response) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid booking fields" });
    return;
  }

  const { sessionId, userId } = parsed.data;
  if (!(await assertOwnsAccount(req, res, userId))) return;

  try {
    const boxId = await resolveBoxIdForAthlete(userId);
    if (!boxId) {
      res.status(403).json({ error: "Necesitás pertenecer a un box para agendar." });
      return;
    }

    // Fase B/B1: a pending contract (never read, or reset by a replacement
    // that required re-acceptance) blocks NEW bookings only — existing
    // ones stay valid, nothing here touches them. Staff (box_admin, coach,
    // super_admin) are exempt even if this same identity also happens to
    // have an athlete membership — same rule as AuthContext's account
    // status. Kill switch: set ENFORCE_CONTRACT_ACCEPTANCE=false in Render
    // to disable without a redeploy if this misfires.
    // computePendingSlugs already resolves to [] for a box with no
    // contract documents of its own.
    if (isContractAcceptanceEnforced()) {
      const callerAal = (await resolveSupabaseUser(req))?.aal ?? null;
      const isStaff = await isAnyStaff(userId, callerAal);
      const pendingSlugs = isStaff ? [] : await computePendingSlugs(userId);
      if (pendingSlugs.length > 0) {
        // Generic message, no slugs — the app's own GET /contracts/acceptance
        // call (already shown before this screen, via the Home aviso) is
        // where the specifics belong. `code` is what BookingContext.tsx
        // switches on to show the "Ir a contratos" action, same pattern as
        // the other 409s this endpoint already returns (WAITLIST_FULL,
        // DAILY_LIMIT_REACHED, PLAN_LIMIT_REACHED).
        res.status(409).json({
          error: "No puedes reservar mientras tengas contratos pendientes.",
          code: "CONTRACTS_PENDING",
        });
        return;
      }
    }

    // Real capacity, read straight from the session this box actually
    // scheduled — never trusted from the client (the old mock template
    // used to send its own capacity/baseAttendees guesses here).
    const sessionRows = await db.execute<{
      capacity: number;
      status: string;
      session_date: string;
      start_time: string;
      duration_minutes: number;
    }>(sql`
      SELECT capacity, status, session_date::text AS session_date, start_time::text AS start_time, duration_minutes
      FROM public.class_sessions
      WHERE id = ${sessionId} AND box_id = ${boxId}
    `);
    const sessionRow = sessionRows.rows[0];
    if (!sessionRow) {
      res.status(404).json({ error: "Clase no encontrada." });
      return;
    }
    if (sessionRow.status === "cancelada") {
      res.status(400).json({ error: "Esta clase fue cancelada." });
      return;
    }
    // Solo la ruta de autoservicio del alumno -- box-admin reserva por el
    // staff escribe class_bookings directo (RLS), nunca pasa por aquí, así
    // que esto nunca le bloquea nada al staff. Una clase que YA EMPEZÓ
    // pero no ha terminado sigue permitida (con el aviso "¿reservar
    // igual?" que ya existe en el cliente) -- sin cambios ahí.
    const [sh, sm] = sessionRow.start_time.split(":").map(Number);
    const endMinutes = (sh ?? 0) * 60 + (sm ?? 0) + (sessionRow.duration_minutes || 0);
    if (isSessionEndedInChile(sessionRow.session_date, endMinutes)) {
      res.status(409).json({ error: "Esta clase ya terminó.", code: "SESSION_ENDED" });
      return;
    }
    const capacity = sessionRow.capacity;
    const sessionDate = sessionRow.session_date;

    const result = await db.transaction(async (tx) => {
      // Serialize changes for one class so two users cannot take the last
      // seat or fifth waitlist position at the same time.
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))`);
      // Serialize per (athlete, day) too — otherwise two concurrent requests
      // for two DIFFERENT sessions the same day could both pass the daily
      // limit check below before either has inserted its row.
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${userId + sessionDate}))`);
      // La revisión de "clase cancelada" de más arriba corre ANTES de esta transacción: si el box cancela la clase justo
      // entre esa revisión y este candado, esta reserva se colaría en una clase cancelada y quedaría sin aviso. Cancelar
      // (routes/classSessions.ts) toma el mismo candado por clase, así que aquí, ya dentro del candado, el estado es el
      // definitivo: se vuelve a leer y se rechaza igual que arriba.
      const lockedStatus = await tx.execute<{ status: string }>(sql`
        SELECT status FROM public.class_sessions WHERE id = ${sessionId}
      `);
      if (lockedStatus.rows[0]?.status === SESSION_CANCELLED) throw new Error("SESSION_CANCELLED");

      const existing = await tx
        .select()
        .from(classBookingsTable)
        .where(
          and(
            eq(classBookingsTable.sessionId, sessionId),
            eq(classBookingsTable.userId, userId),
          ),
        );
      const current = existing[0];
      if (current) {
        return {
          sessionId,
          userId,
          status: (current.status === DB_WAITING ? "waiting" : "confirmed") as "confirmed" | "waiting",
          position:
            current.status === DB_WAITING
              ? await positionFor(tx, sessionId, current.id)
              : null,
          promotedUserId: null,
        };
      }

      // Self-service auto-booking is capped at one action per day (a
      // confirmed seat OR a waitlist spot, on ANY session) — a second class
      // the same day has to go through the box admin instead (see
      // BookClassSheet in box-admin, which writes here directly and isn't
      // subject to this cap). Only ever checked for a genuinely new session
      // — re-confirming/re-reading the same session already returned above.
      const sameDayRows = await tx.execute<{ id: string }>(sql`
        SELECT cb.id
        FROM public.class_bookings cb
        JOIN public.class_sessions cs ON cs.id = cb.session_id
        WHERE cb.user_id = ${userId}
          AND cb.status IN (${DB_CONFIRMED}, ${DB_WAITING})
          AND cs.status <> ${SESSION_CANCELLED}
          AND cs.session_date = ${sessionDate}
        LIMIT 1
      `);
      if (sameDayRows.rows.length > 0) {
        throw new Error("DAILY_LIMIT_REACHED");
      }

      // A plan's classes_per_period is a real cap, not just the informational
      // "N clases restantes" banner Home shows — same period math as
      // GET /box-memberships/my-plans (periodStart = next_payment_at -
      // duration_days, periodEnd = next_payment_at). Missing plan/period data
      // (no plan assigned, no next_payment_at yet, or classes_per_period
      // NULL = unlimited) means no limit applies, same as that endpoint
      // returning classesRemaining: null in those cases. Blocks both a
      // confirmed seat AND a waitlist spot — letting someone past their
      // limit onto the waitlist would just let a later promotion do it.
      const planRows = await tx.execute<{
        plan_id: string | null;
        next_payment_at: string | null;
        classes_per_period: number | null;
        duration_days: number | null;
      }>(sql`
        SELECT bm.plan_id, bm.next_payment_at::text AS next_payment_at,
               p.classes_per_period, p.duration_days
        FROM public.box_members bm
        LEFT JOIN public.plans p ON p.id = bm.plan_id
        WHERE bm.box_id = ${boxId} AND bm.user_id = ${userId}
        LIMIT 1
      `);
      const plan = planRows.rows[0];
      if (
        plan?.plan_id &&
        plan.next_payment_at &&
        plan.classes_per_period != null &&
        plan.duration_days != null
      ) {
        const periodEnd = new Date(`${plan.next_payment_at}T00:00:00`);
        const periodStart = new Date(periodEnd);
        periodStart.setDate(periodStart.getDate() - plan.duration_days);
        const usedRows = await tx.execute<{ count: number }>(sql`
          SELECT count(*)::int AS count
          FROM public.class_bookings cb
          JOIN public.class_sessions cs ON cs.id = cb.session_id
          WHERE cb.user_id = ${userId} AND cb.status = ${DB_CONFIRMED}
            AND cs.status <> ${SESSION_CANCELLED}
            AND cs.session_date >= ${periodStart.toISOString().slice(0, 10)}
            AND cs.session_date < ${plan.next_payment_at}
        `);
        const usedInPeriod = usedRows.rows[0]?.count ?? 0;
        if (usedInPeriod >= plan.classes_per_period) {
          throw new Error("PLAN_LIMIT_REACHED");
        }
      }

      const confirmed = await tx
        .select({ id: classBookingsTable.id })
        .from(classBookingsTable)
        .where(
          and(
            eq(classBookingsTable.sessionId, sessionId),
            eq(classBookingsTable.status, DB_CONFIRMED),
          ),
        );
      const waiting = await tx
        .select({ id: classBookingsTable.id })
        .from(classBookingsTable)
        .where(
          and(
            eq(classBookingsTable.sessionId, sessionId),
            eq(classBookingsTable.status, DB_WAITING),
          ),
        );

      const hasSeat = confirmed.length < capacity;
      if (hasSeat) {
        await tx.insert(classBookingsTable).values({
          id: makeId("booking"),
          boxId,
          sessionId,
          userId,
          status: DB_CONFIRMED,
        });
        return {
          sessionId,
          userId,
          status: "confirmed" as const,
          position: null,
          promotedUserId: null,
        };
      }

      if (waiting.length >= WAITLIST_LIMIT) {
        throw new Error("WAITLIST_FULL");
      }

      const id = makeId("wait");
      await tx.insert(classBookingsTable).values({
        id,
        boxId,
        sessionId,
        userId,
        status: DB_WAITING,
      });
      return {
        sessionId,
        userId,
        status: "waiting" as const,
        position: waiting.length + 1,
        promotedUserId: null,
      };
    });

    res.json(CreateBookingResponse.parse(result));
  } catch (error) {
    if (error instanceof Error && error.message === "SESSION_CANCELLED") {
      res.status(400).json({ error: "Esta clase fue cancelada." });
      return;
    }
    if (error instanceof Error && error.message === "WAITLIST_FULL") {
      res.status(409).json({ code: "WAITLIST_FULL", error: "La lista de espera ya tiene 5 alumnos." });
      return;
    }
    if (error instanceof Error && error.message === "DAILY_LIMIT_REACHED") {
      res.status(409).json({
        code: "DAILY_LIMIT_REACHED",
        error: "Ya tienes algo agendado hoy. Para una segunda clase el mismo día, pídeselo al administrador de tu box.",
      });
      return;
    }
    if (error instanceof Error && error.message === "PLAN_LIMIT_REACHED") {
      res.status(409).json({
        code: "PLAN_LIMIT_REACHED",
        error: "Ya usaste todas las clases incluidas en tu plan para este período.",
      });
      return;
    }
    req.log.error({ err: error }, "Error creating class booking");
    res.status(400).json({
      error: "No se pudo agendar la clase. Verifica que tu usuario esté sincronizado.",
    });
  }
});

router.post("/bookings/cancel", async (req: Request, res: Response) => {
  const parsed = CancelBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid cancellation fields" });
    return;
  }

  const { sessionId, userId } = parsed.data;
  if (!(await assertOwnsAccount(req, res, userId))) return;

  try {
    // Fetched once, up front — the promotion notification needs it inside
    // the transaction below, and describeSession's own read doesn't need
    // to run on that transaction's connection.
    const sessionDescription = await describeSession(sessionId);

    // Solo la ruta de autoservicio del alumno -- igual que en POST
    // /bookings, el staff cancela/quita reservas escribiendo class_bookings
    // directo (RLS), nunca pasa por aquí. Cancelar una clase ya EMPEZADA
    // pero no terminada sigue permitido hoy (sin cambios -- el corte de 1
    // hora antes de empezar que ya existe es solo del cliente, el servidor
    // nunca lo exigió). Solo se bloquea una clase ya TERMINADA, para no
    // borrar una reserva real del historial del alumno.
    const endedCheckRows = await db.execute<{ session_date: string; start_time: string; duration_minutes: number }>(sql`
      SELECT session_date::text AS session_date, start_time::text AS start_time, duration_minutes
      FROM public.class_sessions WHERE id = ${sessionId}
    `);
    const endedCheckRow = endedCheckRows.rows[0];
    if (endedCheckRow) {
      const [sh, sm] = endedCheckRow.start_time.split(":").map(Number);
      const endMinutes = (sh ?? 0) * 60 + (sm ?? 0) + (endedCheckRow.duration_minutes || 0);
      if (isSessionEndedInChile(endedCheckRow.session_date, endMinutes)) {
        res.status(409).json({ error: "No puedes cancelar una clase que ya terminó.", code: "CANNOT_CANCEL_PAST_SESSION" });
        return;
      }
    }

    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${sessionId}))`);

      const [current] = await tx
        .select()
        .from(classBookingsTable)
        .where(
          and(
            eq(classBookingsTable.sessionId, sessionId),
            eq(classBookingsTable.userId, userId),
          ),
        );

      if (!current) return null;

      // Se lee DENTRO de la transacción y con el mismo candado: si el box cancela la clase justo mientras alguien
      // cancela su reserva, no se sube a nadie de la lista de espera a una clase que ya no se hace.
      const statusRows = await tx.execute<{ status: string }>(sql`
        SELECT status FROM public.class_sessions WHERE id = ${sessionId}
      `);
      const sessionIsCancelled = statusRows.rows[0]?.status === SESSION_CANCELLED;

      await tx
        .delete(classBookingsTable)
        .where(eq(classBookingsTable.id, current.id));

      let promotedUserId: string | null = null;
      if (current.status === DB_CONFIRMED && !sessionIsCancelled) {
        const [next] = await tx
          .select()
          .from(classBookingsTable)
          .where(
            and(
              eq(classBookingsTable.sessionId, sessionId),
              eq(classBookingsTable.status, DB_WAITING),
            ),
          )
          .orderBy(asc(classBookingsTable.createdAt), asc(classBookingsTable.id))
          .limit(1);

        if (next) {
          promotedUserId = next.userId;
          await tx
            .update(classBookingsTable)
            .set({ status: DB_CONFIRMED })
            .where(eq(classBookingsTable.id, next.id));
          await tx.insert(wodplaceNotificationsTable).values({
            id: makeId("notification"),
            userId: next.userId,
            boxId: next.boxId,
            title: "¡Tu clase se agendó!",
            body: `Se liberó un cupo en ${sessionDescription}. Ya estás agendado.`,
          });
        }
      }

      return {
        sessionId,
        userId,
        status: "cancelled" as const,
        position: null,
        promotedUserId,
      };
    });

    if (!result) {
      res.status(404).json({ error: "No encontramos una reserva o lista de espera activa." });
      return;
    }

    res.json(CancelBookingResponse.parse(result));
  } catch (error) {
    req.log.error({ err: error }, "Error cancelling class booking");
    res.status(400).json({ error: "No se pudo cancelar la reserva." });
  }
});

export default router;
