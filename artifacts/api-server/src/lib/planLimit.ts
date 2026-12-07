import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

import type { PlanUsage } from "./waitlist";

type Executor = Pick<typeof db, "execute">;

const DB_CONFIRMED = "inscrito";
const SESSION_CANCELLED = "cancelada";

/**
 * Tope del plan de UNA persona en su box: cuántas clases incluye su plan por período (`cap`) y cuántas ya tiene inscritas en
 * ese período (`used`; las clases canceladas no cuentan, y la lista de espera tampoco). `null` = sin tope (sin plan, sin
 * fecha de pago, o plan ilimitado). Es EXACTAMENTE la cuenta que POST /bookings hacía en línea (período = next_payment_at
 * menos duration_days hasta next_payment_at, igual que GET /box-memberships/my-plans); se sacó a una función para que reservar
 * y subir de la lista de espera usen la misma. NO cambia la regla (ver PLAN-LISTA-ESPERA.md, riesgo R8).
 */
export async function readPlanUsage(tx: Executor, boxId: string, userId: string): Promise<PlanUsage> {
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
  if (!plan?.plan_id || !plan.next_payment_at || plan.classes_per_period == null || plan.duration_days == null) return null;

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
  return { cap: plan.classes_per_period, used: usedRows.rows[0]?.count ?? 0 };
}

/**
 * Candado por PERSONA para la revisión del plan (R2 del plan): evita que dos operaciones a la vez (reservar la clase B mientras
 * se la sube a la clase A) pasen las dos el tope. Orden fijo de candados para que no haya bloqueos cruzados:
 * 1) la clase, 2) persona+día (solo al reservar), 3) la persona (este). Si hay varias personas, en orden alfabético de id.
 */
export async function lockPlanOf(tx: Executor, userIds: string[]): Promise<void> {
  for (const id of [...new Set(userIds)].sort()) {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${"plan:" + id}))`);
  }
}

/**
 * Fecha de vencimiento del plan de UNA persona en su box (`box_members.next_payment_at`, "YYYY-MM-DD"), o `null` si no tiene plan
 * asignado o todavía no tiene fecha (sin vencimiento que revisar). Vale también para los planes ilimitados. Ver lib/bookingWindow.ts.
 */
export async function readPlanExpiry(tx: Executor, boxId: string, userId: string): Promise<string | null> {
  const rows = await tx.execute<{ plan_id: string | null; next_payment_at: string | null }>(sql`
    SELECT plan_id, next_payment_at::text AS next_payment_at
    FROM public.box_members
    WHERE box_id = ${boxId} AND user_id = ${userId}
    LIMIT 1
  `);
  const r = rows.rows[0];
  return r?.plan_id && r.next_payment_at ? r.next_payment_at.slice(0, 10) : null;
}
