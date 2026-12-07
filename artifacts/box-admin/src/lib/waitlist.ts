import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { withRosterNames } from "@/lib/classRoster";
import { ApiError, apiFetch } from "@/lib/apiClient";
import { checkPlanLimit } from "@/lib/planLimit";
import { previewRemoval, previewText, resultText, type WaitingPerson } from "@/lib/waitlistRules";

/**
 * LISTA DE ESPERA en el panel (PLAN-LISTA-ESPERA.md). Quitar a alguien de una clase y subir el aforo pasan SIEMPRE por el
 * servidor (rutas nuevas de api-server): él toma el candado de la clase, borra, sube a quien corresponde y crea los avisos.
 * El panel NUNCA borra reservas directo en la base (antes lo hacía en 3 lugares y no subía a nadie).
 */

export type FillResult = {
  sessionId: string;
  gate: "ok" | "cancelled" | "ended" | "too_late" | "no_seats";
  promotedUserIds: string[];
  skippedForPlanCount: number;
  skippedInactiveCount: number;
};
export type RemoveResult = { sessionId: string; bookingId: string; removedStatus: "confirmed" | "waiting"; fill: FillResult };

export function removeClassBooking(sessionId: string, bookingId: string): Promise<RemoveResult> {
  return apiFetch<RemoveResult>(
    `/class-sessions/${encodeURIComponent(sessionId)}/bookings/${encodeURIComponent(bookingId)}/remove`,
    { method: "POST" },
  );
}

export function promoteClassWaitlist(sessionId: string): Promise<FillResult> {
  return apiFetch<FillResult>(`/class-sessions/${encodeURIComponent(sessionId)}/promote-waitlist`, { method: "POST" });
}

/** Mensaje claro en español para cada falla (el texto crudo del servidor puede venir en inglés, p. ej. "Forbidden"). */
export function waitlistErrorMessage(error: unknown, action: "remove" | "promote"): string {
  const que = action === "remove" ? "quitar la reserva" : "subir gente de la lista de espera";
  if (error instanceof ApiError) {
    if (error.status === 401) return "Tu sesión expiró. Vuelve a entrar al panel e intenta de nuevo.";
    if (error.status === 403) return `No tienes permiso para ${que} en esta clase.`;
    if (error.status === 404) return action === "remove" ? "Esa reserva ya no existe. Actualiza la pantalla." : "No encontramos esta clase. Puede que ya no exista.";
    if (error.status >= 500) return `No se pudo ${que}. No se cambió nada; intenta de nuevo.`;
    return error.message || `No se pudo ${que}.`;
  }
  return "No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.";
}

export type WaitingRow = { bookingId: string; userId: string; name: string; createdAt: string };
type BookingQueryRow = { id: string; user_id: string; status: string; created_at: string; wodplace_users: { name: string } | null };

/** Todas las reservas vigentes de una clase: inscritos (cantidad) y lista de espera EN ORDEN (la más antigua primero). */
export async function loadClassQueue(boxId: string, sessionId: string): Promise<{ confirmed: number; waiting: WaitingRow[] }> {
  const { data, error } = await supabase
    .from("class_bookings")
    .select("id, user_id, status, created_at, wodplace_users(name)")
    .eq("box_id", boxId)
    .eq("session_id", sessionId);
  if (error) throw error;
  const rows = await withRosterNames((data ?? []) as unknown as BookingQueryRow[], [sessionId]);
  const waiting = rows
    .filter((r) => r.status === "lista_espera")
    .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.id < b.id ? -1 : 1))
    .map((r) => ({ bookingId: r.id, userId: r.user_id, name: r.wodplace_users?.name ?? "Sin nombre", createdAt: r.created_at }));
  return { confirmed: rows.filter((r) => r.status === "inscrito").length, waiting };
}

/** Estado en el box y uso del plan de cada persona de la lista (lo que decide si puede subir). */
export async function loadWaitingPeople(boxId: string, waiting: WaitingRow[]): Promise<WaitingPerson[]> {
  if (waiting.length === 0) return [];
  const { data } = await supabase
    .from("box_members")
    .select("user_id, status")
    .eq("box_id", boxId)
    .in("user_id", waiting.map((w) => w.userId));
  const statusOf = new Map((data ?? []).map((m) => [m.user_id as string, m.status as string]));
  return Promise.all(
    waiting.map(async (w) => {
      const memberStatus = statusOf.get(w.userId) ?? null;
      const plan = memberStatus === "activo" ? await checkPlanLimit({ boxId, userId: w.userId }) : null;
      return { userId: w.userId, name: w.name, memberStatus, plan };
    }),
  );
}

/**
 * Texto para la confirmación de quitar una reserva: "Subirá {nombre}…" / "Nadie de la lista puede subir: {motivo}." /
 * `null` si quitar no mueve a nadie (no hay lista o se quita a alguien de la lista). Es una VISTA PREVIA: lo que de verdad
 * pasa lo decide el servidor al confirmar y se muestra después.
 */
export async function loadRemovalPreviewText(boxId: string, sessionId: string, bookingId: string): Promise<string | null> {
  const { data: session } = await supabase
    .from("class_sessions")
    .select("status, session_date, start_time, duration_minutes, capacity")
    .eq("box_id", boxId)
    .eq("id", sessionId)
    .maybeSingle();
  if (!session) return null;
  const { data: mine } = await supabase.from("class_bookings").select("status").eq("box_id", boxId).eq("id", bookingId).maybeSingle();
  if (!mine) return null;
  const queue = await loadClassQueue(boxId, sessionId);
  const waiting = queue.waiting.filter((w) => w.bookingId !== bookingId);
  const people = await loadWaitingPeople(boxId, waiting);
  return previewText(
    previewRemoval({
      removedStatus: mine.status === "inscrito" ? "inscrito" : "lista_espera",
      session: { status: session.status, session_date: session.session_date, start_time: String(session.start_time), duration_minutes: session.duration_minutes ?? 60, capacity: session.capacity ?? 0 },
      confirmedBefore: queue.confirmed,
      waiting: people,
    }),
  );
}

/** Para la confirmación: calcula la vista previa solo mientras el diálogo está abierto. */
export function useRemovalPreview(boxId: string, sessionId: string | null, bookingId: string | null) {
  return useQuery({
    queryKey: ["removal-preview", boxId, sessionId, bookingId],
    enabled: !!sessionId && !!bookingId,
    staleTime: 0,
    gcTime: 0,
    queryFn: () => loadRemovalPreviewText(boxId, sessionId!, bookingId!),
  });
}

/** Mensaje del resultado REAL de una operación del servidor (nombres de quienes subieron), o `null` si no hubo lista que mover. */
export function fillMessage(fill: FillResult, queue: WaitingRow[]): string | null {
  const nameOf = new Map(queue.map((w) => [w.userId, w.name]));
  return resultText({
    promotedNames: fill.promotedUserIds.map((id) => nameOf.get(id) ?? "una persona de la lista"),
    gate: fill.gate,
    skippedForPlan: fill.skippedForPlanCount,
    skippedInactive: fill.skippedInactiveCount,
    hadWaiting: queue.length > 0,
  });
}

/** Quitar una reserva por el servidor y armar el mensaje del resultado. */
export async function removeAndDescribe(boxId: string, sessionId: string, bookingId: string): Promise<string> {
  // La lista se lee ANTES (para poder nombrar a quien suba) y el servidor decide al borrar.
  const before = await loadClassQueue(boxId, sessionId).catch(() => ({ confirmed: 0, waiting: [] as WaitingRow[] }));
  const res = await removeClassBooking(sessionId, bookingId);
  const extra = res.removedStatus === "confirmed" ? fillMessage(res.fill, before.waiting) : null;
  return extra ? `Reserva eliminada. ${extra}` : "Reserva eliminada";
}

/** Tras subir el aforo: pide al servidor llenar los cupos nuevos desde la lista y devuelve el mensaje (o `null` si no había lista). */
export async function promoteAfterCapacityRaise(boxId: string, sessionId: string): Promise<string | null> {
  const before = await loadClassQueue(boxId, sessionId).catch(() => ({ confirmed: 0, waiting: [] as WaitingRow[] }));
  if (before.waiting.length === 0) return null;
  const fill = await promoteClassWaitlist(sessionId);
  return fillMessage(fill, before.waiting);
}
