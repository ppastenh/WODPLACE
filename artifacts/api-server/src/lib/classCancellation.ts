/**
 * Cancelación de clases (plan de cancelación, paso 3): reglas y textos como funciones PURAS, sin base de datos ni red,
 * para poder probarlas en el computador (pnpm --filter @workspace/scripts test:class-cancellation). Las rutas
 * POST /class-sessions/:id/cancel y /restore (routes/classSessions.ts) solo las llaman. Solo imports relativos o ninguno.
 *
 * Textos aprobados por Pía (2026-12-05): llevan el NOMBRE REAL de cada clase, la fecha con el mes ("martes 10 de
 * diciembre") y la hora de la clase tal como está guardada (hora de Chile; nunca se construye un Date local).
 * Nunca incluyen datos personales del alumno (edad, año de nacimiento, etc.).
 */

export const REASON_MAX_LENGTH = 140;

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;
const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

/** "2026-12-10" -> "jueves 10 de diciembre". El día de la semana se calcula en UTC puro con la fecha de la clase. */
export function formatClassDate(sessionDateKey: string): string {
  const [y, m, d] = sessionDateKey.slice(0, 10).split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${weekday} ${d} de ${MONTHS[m - 1]}`;
}

/** "19:00:00" o "19:00" -> "19:00". */
export function formatClassTime(startTime: string): string {
  return startTime.slice(0, 5);
}

/** El nombre real de la clase; si viniera vacío, "Clase". */
export function classLabel(name: string | null | undefined): string {
  const trimmed = (name ?? "").trim();
  return trimmed || "Clase";
}

/**
 * Motivo opcional: recortado, vacío = sin motivo (null), y como máximo 140 caracteres (si se pasa, es inválido).
 * No es un texto libre sin límite: se guarda y se manda en el aviso.
 */
export function normalizeReason(raw: unknown): { ok: true; reason: string | null } | { ok: false } {
  if (raw === undefined || raw === null) return { ok: true, reason: null };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { ok: true, reason: null };
  if ([...trimmed].length > REASON_MAX_LENGTH) return { ok: false };
  return { ok: true, reason: trimmed };
}

function reasonSentence(reason: string | null): string {
  if (!reason) return "";
  return ` Motivo: ${/[.!?]$/.test(reason) ? reason : `${reason}.`}`;
}

export type SessionForNotice = {
  name: string | null | undefined;
  /** YYYY-MM-DD */
  sessionDate: string;
  /** HH:MM o HH:MM:SS */
  startTime: string;
};

export type Notice = { title: string; body: string };

function when(s: SessionForNotice): string {
  return `${formatClassDate(s.sessionDate)} a las ${formatClassTime(s.startTime)}`;
}

/** Avisos al CANCELAR: quien tenía la clase agendada, quien estaba en lista de espera y el coach asignado. */
export function buildCancelNotices(s: SessionForNotice, reason: string | null): { enrolled: Notice; waiting: Notice; coach: Notice } {
  const label = classLabel(s.name);
  const motivo = reasonSentence(reason);
  return {
    enrolled: {
      title: "Se canceló tu clase",
      body: `Se canceló tu clase de ${label} del ${when(s)}. Esta clase no se descontará de tu plan.${motivo}`,
    },
    waiting: {
      title: "Se canceló una clase",
      body: `Se canceló la clase de ${label} del ${when(s)}, en la que estabas en lista de espera.${motivo}`,
    },
    coach: {
      title: "Se canceló una clase tuya",
      body: `Se canceló la clase de ${label} del ${when(s)}.${motivo}`,
    },
  };
}

/** Avisos al REACTIVAR (la reserva y la lista de espera se conservan al cancelar). */
export function buildRestoreNotices(s: SessionForNotice): { enrolled: Notice; waiting: Notice; coach: Notice } {
  const label = classLabel(s.name);
  return {
    enrolled: {
      title: "La clase se reactivó",
      body: `La clase de ${label} del ${when(s)} se reactivó. Tu reserva sigue vigente.`,
    },
    waiting: {
      title: "La clase se reactivó",
      body: `La clase de ${label} del ${when(s)} se reactivó. Sigues en la lista de espera.`,
    },
    coach: {
      title: "Se reactivó una clase tuya",
      body: `La clase de ${label} del ${when(s)} se reactivó.`,
    },
  };
}

export type SessionStatusDecision = "proceed" | "already" | "ended";

/** ¿Se puede cancelar? Ya cancelada = no hace nada (idempotente); terminada = 409; cualquier otro estado, adelante. */
export function decideCancel(status: string, ended: boolean): SessionStatusDecision {
  if (status === "cancelada") return "already";
  if (ended) return "ended";
  return "proceed";
}

/** ¿Se puede reactivar? Solo una clase cancelada que aún no terminó; si no está cancelada, no hace nada. */
export function decideRestore(status: string, ended: boolean): SessionStatusDecision {
  if (status !== "cancelada") return "already";
  if (ended) return "ended";
  return "proceed";
}

/** Decisión 7: al reactivar solo se avisa si al cancelar se eligió avisar. Sin dato (nulo) = no se avisa. */
export function shouldNotifyOnRestore(cancelNotified: boolean | null | undefined): boolean {
  return cancelNotified === true;
}

export type Recipient = { userId: string; kind: "enrolled" | "waiting" };

/**
 * Destinatarios de los avisos a alumnos: SOLO reservas vigentes (inscrito y lista de espera). Quien canceló su reserva ya no
 * tiene fila y no aparece. Una persona recibe un solo aviso (si por error tuviera dos filas, gana "enrolled").
 */
export function pickStudentRecipients(bookings: Array<{ userId: string; status: string }>): Recipient[] {
  const byUser = new Map<string, Recipient>();
  for (const b of bookings) {
    const kind = b.status === "inscrito" ? "enrolled" : b.status === "lista_espera" ? "waiting" : null;
    if (!kind) continue;
    const previous = byUser.get(b.userId);
    if (!previous || (previous.kind === "waiting" && kind === "enrolled")) byUser.set(b.userId, { userId: b.userId, kind });
  }
  return [...byUser.values()];
}

/**
 * ¿Se avisa al coach asignado? Solo si existe, tiene cuenta, y NO es quien está cancelando o reactivando (no se avisa a
 * quien hizo la acción), ni ya recibe un aviso como alumno.
 */
export function shouldNotifyCoach(opts: {
  coachUserId: string | null | undefined;
  actorUserId: string;
  alreadyRecipient: boolean;
}): boolean {
  if (!opts.coachUserId) return false;
  if (opts.coachUserId === opts.actorUserId) return false;
  return !opts.alreadyRecipient;
}

/**
 * Regla del coach (copia de lo que ya exige la base para editar clases: user_has_box_permission + my_coach_id): rol coach en
 * ESE box, ficha activa, permiso classes_edit, y la clase es SUYA. Cualquier falta = no puede.
 */
export function coachMayManageClass(opts: {
  hasCoachRole: boolean;
  coachActive: boolean;
  hasClassesEdit: boolean;
  myCoachId: string | null;
  sessionCoachId: string | null;
}): boolean {
  return (
    opts.hasCoachRole &&
    opts.coachActive &&
    opts.hasClassesEdit &&
    !!opts.myCoachId &&
    !!opts.sessionCoachId &&
    opts.myCoachId === opts.sessionCoachId
  );
}
