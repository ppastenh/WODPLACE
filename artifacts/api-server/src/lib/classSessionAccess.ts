import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

import { coachMayManageClass } from "./classCancellation";
import { resolvePanelAccess, type SessionCaller } from "./panelAccess";

/**
 * ¿Puede esta cuenta cancelar o reactivar ESTA clase? Se decide SOLO en el servidor, con la sesión verificada y la fila
 * de la clase leída de la base (el box nunca viene del cliente):
 *  - administrador o dueño de ESE box, o super admin autorizado (aal2 si el interruptor está encendido): sí
 *    (mismo criterio que canModerateBox / resolvePanelAccess);
 *  - coach: solo si es SU clase y tiene el permiso classes_edit (coachMayManageClass; es la misma regla que la base
 *    exige para que un coach edite o borre una clase);
 *  - cualquier otra cuenta (alumno, otro box, coach sin permiso): no.
 */
export async function canManageClassSession(
  caller: SessionCaller,
  session: { boxId: string; coachId: string | null },
): Promise<boolean> {
  return canManageClassWith(caller, session, "classes_edit");
}

/**
 * ¿Puede esta cuenta quitar reservas / mover la lista de espera de ESTA clase? Misma regla que canManageClassSession pero con el permiso
 * de reservas del coach (`bookings_manage`), que es el que la base exige hoy para que un coach borre reservas de SU clase
 * (política "coach manage own class_bookings"). Administrador/dueño del box y super admin: sí. Alumno y otro box: no.
 */
export async function canManageClassBookings(
  caller: SessionCaller,
  session: { boxId: string; coachId: string | null },
): Promise<boolean> {
  return canManageClassWith(caller, session, "bookings_manage");
}

async function canManageClassWith(
  caller: SessionCaller,
  session: { boxId: string; coachId: string | null },
  permission: "classes_edit" | "bookings_manage",
): Promise<boolean> {
  const panel = await resolvePanelAccess(caller.authUserId, caller.aal);
  if (panel.isSuper || panel.manageBoxIds.includes(session.boxId)) return true;
  if (!panel.coachBoxIds.includes(session.boxId)) return false;

  // Misma regla que public.user_has_box_permission(_box_id, 'classes_edit') + public.my_coach_id(_box_id), que no se
  // pueden llamar desde el servidor porque leen auth.uid().
  const rows = await db.execute<{ coach_id: string | null; has_role: boolean; active: boolean; can_edit: boolean }>(sql`
    select c.id as coach_id,
           exists (
             select 1 from public.user_roles ur
             where ur.user_id = ${caller.authUserId}::uuid and ur.role = 'coach' and ur.box_id = ${session.boxId}
           ) as has_role,
           (c.status = 'activo') as active,
           coalesce((c.permissions ->> ${permission})::boolean, false) as can_edit
    from public.coaches c
    where c.user_id = ${caller.authUserId}::uuid and c.box_id = ${session.boxId}
    order by (c.status = 'activo') desc
    limit 1
  `);
  const row = rows.rows[0];
  if (!row) return false;
  return coachMayManageClass({
    hasCoachRole: row.has_role,
    coachActive: row.active,
    hasClassesEdit: row.can_edit,
    myCoachId: row.coach_id,
    sessionCoachId: session.coachId,
  });
}
