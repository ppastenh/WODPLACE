import { ApiError, apiFetch } from "@/lib/apiClient";

/** Largo máximo del motivo; el servidor valida lo mismo (api-server, lib/classCancellation.ts). */
export const CANCEL_REASON_MAX = 140;

export type ClassStateResult = {
  sessionId: string;
  status: "cancelada" | "programada";
  alreadyInState: boolean;
  notifiedCount: number;
  bookings: { confirmed: number; waiting: number };
};

/**
 * Cancelar y reactivar una clase SIEMPRE pasan por el servidor: él valida quién puede, toma el candado de la clase,
 * guarda la auditoría y crea los avisos. El panel NUNCA cambia `status` directo en la base.
 */
export function cancelClass(sessionId: string, opts: { notify: boolean; reason: string }): Promise<ClassStateResult> {
  const reason = opts.reason.trim();
  return apiFetch<ClassStateResult>(`/class-sessions/${encodeURIComponent(sessionId)}/cancel`, {
    method: "POST",
    body: JSON.stringify({ notify: opts.notify, ...(reason ? { reason } : {}) }),
  });
}

export function restoreClass(sessionId: string): Promise<ClassStateResult> {
  return apiFetch<ClassStateResult>(`/class-sessions/${encodeURIComponent(sessionId)}/restore`, { method: "POST" });
}

/** Mensaje claro en español para cada falla (el texto crudo del servidor puede venir en inglés, p. ej. "Forbidden"). */
export function classActionErrorMessage(error: unknown, action: "cancel" | "restore"): string {
  const verbo = action === "cancel" ? "cancelar" : "reactivar";
  if (error instanceof ApiError) {
    if (error.status === 401) return "Tu sesión expiró. Vuelve a entrar al panel e intenta de nuevo.";
    if (error.status === 403) return `No tienes permiso para ${verbo} esta clase.`;
    if (error.status === 404) return "No encontramos esta clase. Puede que ya no exista.";
    if (error.status === 409) return "La clase ya terminó.";
    if (error.status === 400) return error.message || `No se pudo ${verbo} la clase. Revisa los datos.`;
    if (error.status >= 500) return `No se pudo ${verbo} la clase. No se cambió nada; intenta de nuevo.`;
  }
  return `No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.`;
}

/** Reservas vigentes de una clase, como las cuenta el servidor para avisar: agendados y lista de espera. */
export function countBookings(list: { status: string }[] | null | undefined): { confirmed: number; waiting: number; total: number } {
  let confirmed = 0;
  let waiting = 0;
  for (const b of list ?? []) {
    if (b.status === "inscrito") confirmed++;
    else if (b.status === "lista_espera") waiting++;
  }
  return { confirmed, waiting, total: (list ?? []).length };
}

export function pluralAlumnos(n: number): string {
  return n === 1 ? "1 alumno" : `${n} alumnos`;
}

/** "5 dic 2026, 18:30" en hora de Chile, sin importar la zona del navegador. */
export function formatCancelledAt(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month").replace(".", "")} ${get("year")}, ${get("hour")}:${get("minute")}`;
}
