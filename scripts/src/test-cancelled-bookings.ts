/**
 * Pruebas de lib/cancelledBookings.ts (pestaña "Agendado" del Perfil: sección "Canceladas"; funciones puras, sin red).
 * Corre con: pnpm --filter @workspace/scripts test:cancelled-bookings
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  CANCELLED_WINDOW_DAYS,
  addDaysToKey,
  cancelledSessionIds,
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

describe("una clase cancelada por el box sale SOLO en 'Canceladas' (nunca también como tomada)", () => {
  // Lo que tenía la app: la lista de clases en memoria (de antes de la cancelación) y las reservas ya actualizadas.
  const clasesEnMemoria = [{ id: "s1", isBooked: true }, { id: "s2", isBooked: true }, { id: "s3", isBooked: false }];
  const tomadas = (reservas: BookingRecordLike[]) => {
    const canceladas = cancelledSessionIds(reservas);
    return clasesEnMemoria.filter((c) => !canceladas.has(c.id)).filter((c) => c.isBooked).map((c) => c.id);
  };

  it("el box canceló s1: la reserva sale en 'Canceladas' y NO entre las tomadas", () => {
    const reservas = [cancelada({ id: "b1", sessionId: "s1" }), { id: "b2", sessionId: "s2", status: "confirmed" }];
    assert.deepEqual(selectCancelledClasses(reservas, HOY).map((c) => c.key), ["b1"]);
    assert.deepEqual(tomadas(reservas), ["s2"]);
  });
  it("una clase cancelada de hace más de 7 días ya no se lista en 'Canceladas', pero tampoco vuelve a las tomadas", () => {
    const vieja = cancelada({ id: "b1", sessionId: "s1", date: "2026-11-20" });
    assert.deepEqual(selectCancelledClasses([vieja], HOY), []);
    assert.ok(cancelledSessionIds([vieja]).has("s1"));
    assert.deepEqual(tomadas([vieja]), ["s2"]);
  });
  it("lista de espera y reserva confirmada de la misma clase cancelada cuentan igual (ambas vuelven como 'cancelled')", () => {
    assert.deepEqual([...cancelledSessionIds([cancelada({ id: "b1", sessionId: "s1" }), cancelada({ id: "b9", sessionId: "s2" })])].sort(), ["s1", "s2"]);
  });
  it("el alumno anuló su propia reserva: el servidor borra la fila, así que no hay reserva 'cancelled' ni sale en 'Canceladas' ni se quita nada", () => {
    const sinLaReserva: BookingRecordLike[] = [{ id: "b2", sessionId: "s2", status: "confirmed" }];
    assert.deepEqual(selectCancelledClasses(sinLaReserva, HOY), []);
    assert.equal(cancelledSessionIds(sinLaReserva).size, 0);
    // y una reserva en espera o confirmada de una clase NO cancelada nunca entra
    assert.equal(cancelledSessionIds([{ id: "b3", sessionId: "s3", status: "waiting" }]).size, 0);
  });
  it("sin datos o con error de la consulta: no se oculta ninguna clase", () => {
    assert.equal(cancelledSessionIds(null).size, 0);
    assert.equal(cancelledSessionIds(undefined).size, 0);
    assert.equal(cancelledSessionIds([]).size, 0);
  });
  it("la app usa esa regla en el contexto de reservas (Perfil, Calendario y la tarjeta de próxima clase de Inicio salen de ahí)", () => {
    const src = readFileSync(new URL("../../artifacts/wodplace/context/BookingContext.tsx", import.meta.url), "utf8");
    assert.ok(src.includes("cancelledSessionIds(bookingsQuery.isError ? null : bookingsQuery.data)"));
    assert.ok(src.includes(".filter((s) => !cancelledIds.has(s.id))"));
    assert.ok(src.includes("useListBookings("));
  });
});
