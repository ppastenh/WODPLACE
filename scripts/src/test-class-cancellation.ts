/**
 * Pruebas de las reglas y los textos de la cancelación de clases (funciones puras de
 * artifacts/api-server/src/lib/classCancellation.ts; sin base de datos ni red).
 *
 * Corre con: pnpm --filter @workspace/scripts test:class-cancellation
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  REASON_MAX_LENGTH,
  buildCancelNotices,
  buildRestoreNotices,
  classLabel,
  coachMayManageClass,
  decideCancel,
  decideRestore,
  formatClassDate,
  formatClassTime,
  normalizeReason,
  pickStudentRecipients,
  shouldNotifyCoach,
  shouldNotifyOnRestore,
} from "../../artifacts/api-server/src/lib/classCancellation";

describe("fecha, hora y nombre", () => {
  it("la fecha lleva día de la semana, día y mes (calendario real, sin Date local)", () => {
    assert.equal(formatClassDate("2026-12-10"), "jueves 10 de diciembre");
    assert.equal(formatClassDate("2026-12-08"), "martes 8 de diciembre");
    assert.equal(formatClassDate("2026-01-01"), "jueves 1 de enero");
    assert.equal(formatClassDate("2028-02-29"), "martes 29 de febrero");
    assert.equal(formatClassDate("2026-12-06"), "domingo 6 de diciembre");
    assert.equal(formatClassDate("2026-12-05"), "sábado 5 de diciembre");
  });
  it("la hora se corta a HH:MM", () => {
    assert.equal(formatClassTime("19:00:00"), "19:00");
    assert.equal(formatClassTime("07:30"), "07:30");
  });
  it("el nombre es el real de la clase; vacío = Clase", () => {
    assert.equal(classLabel("  Yoga Suave "), "Yoga Suave");
    assert.equal(classLabel(""), "Clase");
    assert.equal(classLabel(null), "Clase");
  });
});

describe("motivo (máximo 140)", () => {
  it("se recorta, vacío es sin motivo, 140 vale y 141 no", () => {
    assert.deepEqual(normalizeReason(undefined), { ok: true, reason: null });
    assert.deepEqual(normalizeReason(null), { ok: true, reason: null });
    assert.deepEqual(normalizeReason("   "), { ok: true, reason: null });
    assert.deepEqual(normalizeReason("  Lluvia  "), { ok: true, reason: "Lluvia" });
    assert.deepEqual(normalizeReason("x".repeat(REASON_MAX_LENGTH)), { ok: true, reason: "x".repeat(REASON_MAX_LENGTH) });
    assert.deepEqual(normalizeReason("x".repeat(REASON_MAX_LENGTH + 1)), { ok: false });
    assert.deepEqual(normalizeReason(42), { ok: false });
  });
});

const clase = { name: "Yoga Suave", sessionDate: "2026-12-08", startTime: "19:00:00" };

describe("textos al cancelar", () => {
  it("alumno inscrito: nombre real, fecha con mes, hora y la frase del plan (para cualquier plan)", () => {
    const n = buildCancelNotices(clase, null).enrolled;
    assert.equal(n.title, "Se canceló tu clase");
    assert.equal(n.body, "Se canceló tu clase de Yoga Suave del martes 8 de diciembre a las 19:00. Esta clase no se descontará de tu plan.");
    assert.ok(!n.body.includes("CrossFit"), "no hay un nombre de clase fijo");
    assert.ok(!n.body.includes("cupo del plan se devolvió"));
  });
  it("lista de espera: texto propio, sin la frase del plan", () => {
    const n = buildCancelNotices(clase, null).waiting;
    assert.equal(n.title, "Se canceló una clase");
    assert.equal(n.body, "Se canceló la clase de Yoga Suave del martes 8 de diciembre a las 19:00, en la que estabas en lista de espera.");
    assert.ok(!n.body.includes("plan"));
  });
  it("coach: 'Se canceló una clase tuya' con fecha, hora y motivo", () => {
    const n = buildCancelNotices(clase, "Se cortó la luz").coach;
    assert.equal(n.title, "Se canceló una clase tuya");
    assert.equal(n.body, "Se canceló la clase de Yoga Suave del martes 8 de diciembre a las 19:00. Motivo: Se cortó la luz.");
  });
  it("el motivo se agrega a los tres; si ya termina en punto o signo no se duplica", () => {
    const todos = buildCancelNotices({ ...clase, name: "Halterofilia" }, "Lluvia intensa.");
    for (const n of [todos.enrolled, todos.waiting, todos.coach]) {
      assert.ok(n.body.endsWith(" Motivo: Lluvia intensa."), n.body);
      assert.ok(n.body.includes("Halterofilia"));
    }
    assert.ok(!buildCancelNotices(clase, null).enrolled.body.includes("Motivo"));
  });
  it("nunca llevan datos personales (edad, año de nacimiento, etc.)", () => {
    const n = buildCancelNotices(clase, "Feriado");
    for (const t of [n.enrolled, n.waiting, n.coach]) assert.ok(!/edad|años|nacimiento|apoderad|menor/i.test(t.body), t.body);
  });
});

describe("textos al reactivar", () => {
  it("inscrito, lista de espera y coach", () => {
    const n = buildRestoreNotices(clase);
    assert.deepEqual(n.enrolled, { title: "La clase se reactivó", body: "La clase de Yoga Suave del martes 8 de diciembre a las 19:00 se reactivó. Tu reserva sigue vigente." });
    assert.deepEqual(n.waiting, { title: "La clase se reactivó", body: "La clase de Yoga Suave del martes 8 de diciembre a las 19:00 se reactivó. Sigues en la lista de espera." });
    assert.deepEqual(n.coach, { title: "Se reactivó una clase tuya", body: "La clase de Yoga Suave del martes 8 de diciembre a las 19:00 se reactivó." });
  });
});

describe("decisiones de estado", () => {
  it("cancelar: ya cancelada = nada; terminada = 409; si no, adelante (incluida una en curso)", () => {
    assert.equal(decideCancel("programada", false), "proceed");
    assert.equal(decideCancel("en_curso", false), "proceed");
    assert.equal(decideCancel("cancelada", false), "already");
    assert.equal(decideCancel("cancelada", true), "already");
    assert.equal(decideCancel("programada", true), "ended");
    assert.equal(decideCancel("finalizada", true), "ended");
  });
  it("reactivar: solo una cancelada que no terminó", () => {
    assert.equal(decideRestore("cancelada", false), "proceed");
    assert.equal(decideRestore("programada", false), "already");
    assert.equal(decideRestore("cancelada", true), "ended");
  });
  it("decisión 7: al reactivar solo se avisa si al cancelar se avisó", () => {
    assert.equal(shouldNotifyOnRestore(true), true);
    assert.equal(shouldNotifyOnRestore(false), false);
    assert.equal(shouldNotifyOnRestore(null), false);
    assert.equal(shouldNotifyOnRestore(undefined), false);
  });
});

describe("destinatarios", () => {
  it("solo reservas vigentes; una persona recibe un solo aviso; estados raros se ignoran", () => {
    const r = pickStudentRecipients([
      { userId: "a", status: "inscrito" },
      { userId: "b", status: "lista_espera" },
      { userId: "b", status: "lista_espera" },
      { userId: "c", status: "lista_espera" },
      { userId: "c", status: "inscrito" },
      { userId: "d", status: "cancelada" },
      { userId: "e", status: "otro" },
    ]);
    assert.deepEqual(r, [
      { userId: "a", kind: "enrolled" },
      { userId: "b", kind: "waiting" },
      { userId: "c", kind: "enrolled" },
    ]);
  });
  it("el coach asignado se avisa solo si lo hace otra persona y no es ya destinatario", () => {
    assert.equal(shouldNotifyCoach({ coachUserId: "coach", actorUserId: "admin", alreadyRecipient: false }), true);
    assert.equal(shouldNotifyCoach({ coachUserId: "coach", actorUserId: "coach", alreadyRecipient: false }), false);
    assert.equal(shouldNotifyCoach({ coachUserId: "coach", actorUserId: "admin", alreadyRecipient: true }), false);
    assert.equal(shouldNotifyCoach({ coachUserId: null, actorUserId: "admin", alreadyRecipient: false }), false);
    assert.equal(shouldNotifyCoach({ coachUserId: undefined, actorUserId: "admin", alreadyRecipient: false }), false);
  });
});

describe("permiso del coach: las cinco condiciones a la vez", () => {
  const ok = { hasCoachRole: true, coachActive: true, hasClassesEdit: true, myCoachId: "c1", sessionCoachId: "c1" };
  it("con todo en regla puede", () => assert.equal(coachMayManageClass(ok), true));
  it("cada falta lo deja sin permiso", () => {
    assert.equal(coachMayManageClass({ ...ok, hasCoachRole: false }), false);
    assert.equal(coachMayManageClass({ ...ok, coachActive: false }), false);
    assert.equal(coachMayManageClass({ ...ok, hasClassesEdit: false }), false);
    assert.equal(coachMayManageClass({ ...ok, myCoachId: null }), false);
    assert.equal(coachMayManageClass({ ...ok, sessionCoachId: "otro" }), false);
    assert.equal(coachMayManageClass({ ...ok, sessionCoachId: null }), false);
  });
});
