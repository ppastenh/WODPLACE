import { supabase } from "@/integrations/supabase/client";

/**
 * Nombres de los alumnos de una clase para un coach SIN el permiso "ver miembros".
 *
 * El panel pide las reservas con el nombre pegado (`wodplace_users(name)`), pero la base se lo oculta a ese coach (le sale `null`
 * y se dibujaba "?"). La función `class_roster` de la base devuelve SOLO nombre, avatar y nivel de los inscritos y de la lista de
 * espera de las clases del propio coach (o de cualquiera si es administrador). Ver PLAN-PERMISOS-COACH.md.
 *
 * - Solo se llama si a alguna reserva le falta el nombre: un administrador (o un coach con "ver miembros") nunca la usa.
 * - Si la función falla o todavía no está aplicada en la base, se devuelven las filas tal cual (como antes): nada se rompe.
 */
type RosterRow = { booking_id: string; name: string; rank: string | null };
type WithUser = { id: string; wodplace_users: { name: string; rank?: string | null } | null };

export async function withRosterNames<T extends WithUser>(rows: T[], sessionIds: string[]): Promise<T[]> {
  if (rows.length === 0 || sessionIds.length === 0 || rows.every((r) => r.wodplace_users)) return rows;
  const { data, error } = await supabase.rpc("class_roster" as never, { _session_ids: sessionIds } as never);
  if (error || !Array.isArray(data)) return rows;
  const byBooking = new Map((data as RosterRow[]).map((r) => [r.booking_id, r]));
  return rows.map((r) => {
    if (r.wodplace_users) return r;
    const hit = byBooking.get(r.id);
    return hit ? { ...r, wodplace_users: { name: hit.name, rank: hit.rank } } : r;
  });
}
