/**
 * Pruebas de lib/cancelledBookings.ts (pestaña "Agendado" del Perfil: sección "Canceladas"; funciones puras, sin red).
 * Corre con: pnpm --filter @workspace/scripts test:cancelled-bookings
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CANCELLED_WINDOW_DAYS,
  addDaysToKey,
  longDateLabel,
  selectCancelledClasses,
  timeLabel24,
  type BookingRecordLike,
} from "../../artifacts/wodplace/lib/cancelledBookings";

const HOY = "2026-12-08"; // martes
const cancelada = (over: Partial<BookingRecordLike> = {}): BookingRecordLike => ({
  id: "b1", sessionId: "s1", status: "cancelled", className: "Halterofilia", date: "2026-12-10", startTime: "19:00", cancelReason: null, ...over,
});

describe("fechas y horas", () => {
  it("fecha larga en español con día de la semana, sin depender de la zona del teléfono", () => {
    assert.equal(longDateLabel("2026-12-10"), "jueves 10 de diciembre");
    assert.equal(longDateLabel("2026-12-08"), "martes 8 de diciembre");
    assert.equal(longDateLabel("12/10/2026"), null);
    assert.equal(longDateLabel("2026-13-01"), null);
  });
  it("hora de 24 horas con cero a la izquierda", () => {
    assert.equal(timeLabel24("19:00"), "19:00");
    assert.equal(timeLabel24("7:05"), "07:05");
    assert.equal(timeLabel24("06:30:00"), "06:30");
    assert.equal(timeLabel24("24:00"), null);
    assert.equal(timeLabel24("tarde"), null);
  });
  it("suma de días con cruce de mes y de año", () => {
    assert.equal(addDaysToKey("2026-12-08", -CANCELLED_WINDOW_DAYS), "2026-12-01");
    assert.equal(addDaysToKey("2027-01-03", -7), "2026-12-27");
    assert.equal(addDaysToKey("2026-03-01", -1), "2026-02-28");
  });
});

describe("selectCancelledClasses", () => {
  it("la frase de accesibilidad es completa, con y sin motivo", () => {
    const [con] = selectCancelledClasses([cancelada({ cancelReason: "Se cortó la luz" })], HOY);
    assert.equal(con.accessibilityLabel, "Clase cancelada: Halterofilia, jueves 10 de diciembre a las 19:00. Motivo: Se cortó la luz");
    const [sin] = selectCancelledClasses([cancelada()], HOY);
    assert.equal(sin.accessibilityLabel, "Clase cancelada: Halterofilia, jueves 10 de diciembre a las 19:00.");
    assert.equal(sin.reason, null);
  });
  it("un motivo en blanco cuenta como sin motivo", () => {
    assert.equal(selectCancelledClasses([cancelada({ cancelReason: "   " })], HOY)[0].reason, null);
  });
  it("ventana: desde 7 días atrás en adelante (el borde entra, un día antes no)", () => {
    const filas = [
      cancelada({ id: "a", sessionId: "sa", date: "2026-12-01" }),
      cancelada({ id: "b", sessionId: "sb", date: "2026-11-30" }),
      cancelada({ id: "c", sessionId: "sc", date: "2027-03-01" }),
    ];
    assert.deepEqual(selectCancelledClasses(filas, HOY).map((x) => x.key), ["a", "c"]);
  });
  it("solo las canceladas: confirmadas y en espera no aparecen (si el box reactiva, desaparece)", () => {
    const filas = [cancelada({ id: "a", status: "confirmed" }), cancelada({ id: "b", sessionId: "sb", status: "waiting" })];
    assert.deepEqual(selectCancelledClasses(filas, HOY), []);
  });
  it("sin los datos de la clase (servidor antiguo) no inventa tarjetas", () => {
    assert.deepEqual(selectCancelledClasses([{ id: "a", sessionId: "s", status: "cancelled" }], HOY), []);
    assert.deepEqual(selectCancelledClasses([cancelada({ date: "mal" })], HOY), []);
  });
  it("orden de la más próxima a la más lejana, y sin repetir una clase", () => {
    const filas = [
      cancelada({ id: "tarde", sessionId: "s2", date: "2026-12-12", startTime: "09:00" }),
      cancelada({ id: "x", sessionId: "s1", date: "2026-12-10", startTime: "19:00" }),
      cancelada({ id: "x2", sessionId: "s1", date: "2026-12-10", startTime: "19:00" }),
      cancelada({ id: "temprano", sessionId: "s3", date: "2026-12-10", startTime: "07:00" }),
    ];
    assert.deepEqual(selectCancelledClasses(filas, HOY).map((x) => x.key), ["temprano", "x", "tarde"]);
  });
  it("sin datos (cargando, error o lista vacía) la lista es vacía: nunca una sección vacía", () => {
    assert.deepEqual(selectCancelledClasses(undefined, HOY), []);
    assert.deepEqual(selectCancelledClasses(null, HOY), []);
    assert.deepEqual(selectCancelledClasses([], HOY), []);
  });
});
