/**
 * Pruebas puras (sin base de datos ni red) de la ventana para agendar y del vencimiento del plan (2026-12-07, decisión de Pía).
 * Corre con: pnpm --filter @workspace/scripts test:booking-window
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  BOOKING_WINDOW_DAYS,
  addDaysToDateKey,
  isAfterPlanExpiry,
  isBeyondBookingWindow,
  lastBookableDateKey,
  windowOpensOnDateKey,
} from "../../artifacts/api-server/src/lib/bookingWindow";
import { nowInChileParts } from "../../artifacts/api-server/src/lib/dateUtils";
import { buildExpiredNotice, judgeCandidate, planFill, type Candidate, type CandidateVerdict } from "../../artifacts/api-server/src/lib/waitlist";

describe("ventana de 7 días corridos contando hoy", () => {
  it("son 7 días y el último agendable es hoy + 6", () => {
    assert.equal(BOOKING_WINDOW_DAYS, 7);
    assert.equal(lastBookableDateKey("2026-12-07"), "2026-12-13");
  });
  it("hoy + 6 sí; hoy + 7 no; hoy y el pasado sí entran en la ventana (otra regla los maneja)", () => {
    assert.equal(isBeyondBookingWindow("2026-12-13", "2026-12-07"), false);
    assert.equal(isBeyondBookingWindow("2026-12-14", "2026-12-07"), true);
    assert.equal(isBeyondBookingWindow("2026-12-07", "2026-12-07"), false);
    assert.equal(isBeyondBookingWindow("2026-12-01", "2026-12-07"), false);
  });
  it("no es la semana de lunes a domingo: un domingo se puede agendar hasta el sábado siguiente", () => {
    // 2026-12-06 es domingo; la ventana llega al sábado 12, no al domingo 6 (fin de la semana calendario)
    assert.equal(lastBookableDateKey("2026-12-06"), "2026-12-12");
    assert.equal(isBeyondBookingWindow("2026-12-12", "2026-12-06"), false);
    assert.equal(isBeyondBookingWindow("2026-12-13", "2026-12-06"), true);
  });
  it("cruza meses y años y respeta los bisiestos", () => {
    assert.equal(lastBookableDateKey("2026-12-29"), "2027-01-04");
    assert.equal(lastBookableDateKey("2028-02-25"), "2028-03-02"); // 2028 es bisiesto (29 de febrero)
    assert.equal(lastBookableDateKey("2027-02-25"), "2027-03-03");
    assert.equal(addDaysToDateKey("2026-03-01", -1), "2026-02-28");
  });
  it("se abre la clase el día de su fecha menos 6", () => {
    assert.equal(windowOpensOnDateKey("2026-12-14"), "2026-12-08");
    assert.equal(windowOpensOnDateKey("2027-01-02"), "2026-12-27");
  });
  it("el día cambia a medianoche de Chile, no de UTC: a las 23:30 de Chile el día de Chile sigue siendo el mismo", () => {
    // 2026-12-07 23:30 en Chile (verano, UTC-3) = 2026-12-08 02:30 UTC
    const noche = new Date("2026-12-08T02:30:00Z");
    assert.equal(nowInChileParts(noche).dateKey, "2026-12-07");
    assert.equal(isBeyondBookingWindow("2026-12-14", nowInChileParts(noche).dateKey), true);
    // 5 minutos después (00:05 del 8 en Chile) se abre un día nuevo
    const pasada = new Date("2026-12-08T03:05:00Z");
    assert.equal(nowInChileParts(pasada).dateKey, "2026-12-08");
    assert.equal(isBeyondBookingWindow("2026-12-14", nowInChileParts(pasada).dateKey), false);
  });
});

describe("vencimiento del plan: el día de next_payment_at cuenta como vigente", () => {
  it("antes, el mismo día y después", () => {
    assert.equal(isAfterPlanExpiry("2026-12-09", "2026-12-10"), false);
    assert.equal(isAfterPlanExpiry("2026-12-10", "2026-12-10"), false);
    assert.equal(isAfterPlanExpiry("2026-12-11", "2026-12-10"), true);
  });
  it("sin fecha o sin plan nunca vence", () => {
    assert.equal(isAfterPlanExpiry("2030-01-01", null), false);
    assert.equal(isAfterPlanExpiry("2030-01-01", undefined), false);
    assert.equal(isAfterPlanExpiry("2030-01-01", ""), false);
  });
  it("acepta la fecha con hora (timestamp) usando solo el día", () => {
    assert.equal(isAfterPlanExpiry("2026-12-10", "2026-12-10T00:00:00.000Z"), false);
    assert.equal(isAfterPlanExpiry("2026-12-11", "2026-12-10T00:00:00.000Z"), true);
  });
});

describe("lista de espera con plan vencido", () => {
  const lista: Candidate[] = ["u1", "u2", "u3"].map((u) => ({ bookingId: `b-${u}`, userId: u, boxId: "bx" }));
  const v = (...x: CandidateVerdict[]) => x;
  it("el veredicto 'plan vencido' gana sobre las clases del plan, pero no sobre estar inactivo", () => {
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: null, planExpired: true }), "plan_expired");
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: { cap: 8, used: 8 }, planExpired: true }), "plan_expired");
    assert.equal(judgeCandidate({ memberStatus: "vencido", plan: null, planExpired: true }), "inactive");
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: { cap: 8, used: 3 }, planExpired: false }), "ok");
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: null }), "ok", "sin el campo se comporta como antes");
  });
  it("se salta a quien tiene el plan vencido (conserva su lugar) y sube a la siguiente", () => {
    const r = planFill(lista, v("plan_expired", "ok", "ok"), 1);
    assert.deepEqual(r.promote.map((c) => c.userId), ["u2"]);
    assert.deepEqual(r.skippedExpired.map((c) => c.userId), ["u1"]);
    assert.deepEqual(r.skippedPlan, []);
  });
  it("lo ya existente no cambia: plan agotado e inactivo siguen donde estaban", () => {
    const r = planFill(lista, v("plan_full", "inactive", "ok"), 1);
    assert.deepEqual([r.promote.map((c) => c.userId), r.skippedPlan.map((c) => c.userId), r.skippedInactive.map((c) => c.userId), r.skippedExpired], [["u3"], ["u1"], ["u2"], []]);
  });
  it("el aviso está en tuteo, dice cuándo vence y no trae datos personales", () => {
    const n = buildExpiredNotice({ name: "Fuerza", sessionDate: "2026-12-14", startTime: "19:30:00" }, "2026-12-10");
    assert.equal(n.title, "Había un cupo, pero tu plan vence antes");
    assert.match(n.body, /tu plan vence el jueves 10 de diciembre, antes de esa clase/);
    assert.match(n.body, /19:30/);
    assert.match(n.body, /Renueva tu plan/);
    assert.doesNotMatch(n.title + n.body, /(ás|és) |edad|años|nacimiento|@/i);
    assert.match(buildExpiredNotice({ name: null, sessionDate: "2026-12-14", startTime: "07:00" }, null).body, /tu plan vence,/);
  });
});
