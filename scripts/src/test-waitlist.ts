/**
 * Pruebas de las reglas y los textos de la LISTA DE ESPERA (funciones puras de artifacts/api-server/src/lib/waitlist.ts;
 * sin base de datos ni red). PLAN-LISTA-ESPERA.md, decisiones aprobadas por Pía el 2026-12-06.
 *
 * Corre con: pnpm --filter @workspace/scripts test:waitlist
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  MEMBER_ACTIVE_STATUS,
  NOTICE_KIND_PROMOTED,
  NOTICE_KIND_SKIPPED,
  PROMOTION_CUTOFF_MINUTES,
  buildPromotedNotice,
  buildSkippedNotice,
  freeSeats,
  judgeCandidate,
  minutesUntilStartInChile,
  planFill,
  planLimitReached,
  promotionGate,
  type Candidate,
  type CandidateVerdict,
} from "../../artifacts/api-server/src/lib/waitlist";

// Martes 8 de diciembre de 2026, 18:00 en Chile (verano: UTC-3) = 21:00 UTC.
const AHORA = new Date("2026-12-08T21:00:00Z");
const clase = (over: Partial<Parameters<typeof promotionGate>[0]> = {}) => ({ status: "programada", sessionDate: "2026-12-08", startTime: "19:30:00", durationMinutes: 60, ...over });
const cand = (n: number): Candidate => ({ bookingId: `b${n}`, userId: `u${n}`, boxId: "box" });
const ids = (l: Candidate[]) => l.map((c) => c.userId);

describe("minutos hasta el inicio (hora de Chile)", () => {
  it("mismo día, día siguiente y día anterior", () => {
    assert.equal(minutesUntilStartInChile("2026-12-08", "19:00:00", AHORA), 60);
    assert.equal(minutesUntilStartInChile("2026-12-08", "18:00", AHORA), 0);
    assert.equal(minutesUntilStartInChile("2026-12-08", "17:30", AHORA), -30);
    assert.equal(minutesUntilStartInChile("2026-12-09", "10:00", AHORA), 16 * 60);
    assert.equal(minutesUntilStartInChile("2026-12-07", "18:00", AHORA), -1440);
  });
  it("usa la hora de Chile, no la del servidor: a las 23:30 de Chile (02:30 UTC del día siguiente) 'hoy' sigue siendo el día de Chile", () => {
    const tarde = new Date("2026-12-09T02:30:00Z"); // 8 de diciembre, 23:30 en Chile
    assert.equal(minutesUntilStartInChile("2026-12-09", "00:30", tarde), 60);
  });
});

describe("corte de la última hora y estado de la clase (D5)", () => {
  it("el corte es de 60 minutos", () => assert.equal(PROMOTION_CUTOFF_MINUTES, 60));
  it("faltan 90 min: sube; faltan 60: sube (el borde cuenta); faltan 59: no", () => {
    assert.equal(promotionGate(clase({ startTime: "19:30" }), AHORA), "ok");
    assert.equal(promotionGate(clase({ startTime: "19:00" }), AHORA), "ok");
    assert.equal(promotionGate(clase({ startTime: "18:59" }), AHORA), "too_late");
    assert.equal(promotionGate(clase({ startTime: "18:01" }), AHORA), "too_late");
  });
  it("clase ya empezada pero no terminada: no sube; terminada: 'ended'; cancelada: 'cancelled'", () => {
    assert.equal(promotionGate(clase({ startTime: "17:30", durationMinutes: 60 }), AHORA), "too_late");
    assert.equal(promotionGate(clase({ startTime: "17:00", durationMinutes: 60 }), AHORA), "ended");
    assert.equal(promotionGate(clase({ sessionDate: "2026-12-07" }), AHORA), "ended");
    assert.equal(promotionGate(clase({ status: "cancelada", startTime: "20:00" }), AHORA), "cancelled");
  });
  it("otro día: sube (mañana a las 06:00 faltan más de 60 minutos)", () => {
    assert.equal(promotionGate(clase({ sessionDate: "2026-12-09", startTime: "06:00" }), AHORA), "ok");
  });
});

describe("cupo real (D8 sobrevendida, D9 aforo que sube)", () => {
  it("un cupo libre, clase llena, y sobrevendida = 0 (nunca negativo)", () => {
    assert.equal(freeSeats(10, 9), 1);
    assert.equal(freeSeats(10, 10), 0);
    assert.equal(freeSeats(10, 12), 0);
    assert.equal(freeSeats(10, 11), 0);
  });
  it("sobrevendida por 2: una baja NO libera cupo (queda 11 de 10); tienen que bajar hasta quedar bajo el aforo", () => {
    assert.equal(freeSeats(10, 12 - 1), 0);
    assert.equal(freeSeats(10, 12 - 2), 0);
    assert.equal(freeSeats(10, 12 - 3), 1);
  });
  it("si el aforo sube de 10 a 12 con 10 inscritos, caben 2", () => {
    assert.equal(freeSeats(12, 10), 2);
  });
});

describe("tope del plan y estado en el box (D1)", () => {
  it("sin plan o ilimitado nunca llega al tope; con tope, llega al usar todas", () => {
    assert.equal(planLimitReached(null), false);
    assert.equal(planLimitReached({ cap: 8, used: 7 }), false);
    assert.equal(planLimitReached({ cap: 8, used: 8 }), true);
    assert.equal(planLimitReached({ cap: 8, used: 9 }), true);
  });
  it("solo 'activo' puede subir; cualquier otro estado (o sin ficha en el box) se salta sin aviso", () => {
    assert.equal(MEMBER_ACTIVE_STATUS, "activo");
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: null }), "ok");
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: { cap: 8, used: 3 } }), "ok");
    assert.equal(judgeCandidate({ memberStatus: "activo", plan: { cap: 8, used: 8 } }), "plan_full");
    for (const s of ["pausado", "suspendido", "vencido", "bloqueado", null]) assert.equal(judgeCandidate({ memberStatus: s, plan: null }), "inactive", String(s));
    assert.equal(judgeCandidate({ memberStatus: "vencido", plan: { cap: 8, used: 8 } }), "inactive", "no activo gana sobre el plan (no se le avisa del plan)");
  });
});

describe("a quién se sube: planFill", () => {
  const lista = [cand(1), cand(2), cand(3), cand(4), cand(5)];
  const v = (...x: CandidateVerdict[]) => x;
  it("todos cumplen y hay 1 cupo: sube la primera (orden de llegada), nadie se salta", () => {
    const r = planFill(lista, v("ok", "ok", "ok", "ok", "ok"), 1);
    assert.deepEqual([ids(r.promote), ids(r.skippedPlan), ids(r.skippedInactive)], [["u1"], [], []]);
  });
  it("la primera no tiene clases: se salta (con aviso), sube la segunda; la tercera ni se revisa", () => {
    const r = planFill(lista, v("plan_full", "ok", "plan_full", "ok", "ok"), 1);
    assert.deepEqual([ids(r.promote), ids(r.skippedPlan), ids(r.skippedInactive)], [["u2"], ["u1"], []]);
  });
  it("inactiva y sin plan antes de la que cumple: ambas se saltan (la inactiva sin aviso)", () => {
    const r = planFill(lista, v("inactive", "plan_full", "ok", "ok", "ok"), 1);
    assert.deepEqual([ids(r.promote), ids(r.skippedPlan), ids(r.skippedInactive)], [["u3"], ["u2"], ["u1"]]);
  });
  it("dos cupos (aforo que sube): suben las dos primeras que cumplen, en orden", () => {
    const r = planFill(lista, v("ok", "plan_full", "ok", "ok", "ok"), 2);
    assert.deepEqual([ids(r.promote), ids(r.skippedPlan)], [["u1", "u3"], ["u2"]]);
  });
  it("nadie cumple: no sube nadie y todos se saltaron (conservan su lugar; el cupo queda libre)", () => {
    const r = planFill(lista, v("plan_full", "inactive", "plan_full", "inactive", "plan_full"), 1);
    assert.deepEqual([ids(r.promote), ids(r.skippedPlan), ids(r.skippedInactive)], [[], ["u1", "u3", "u5"], ["u2", "u4"]]);
  });
  it("más cupos que personas: suben todas las que cumplen", () => {
    const r = planFill(lista.slice(0, 2), v("ok", "ok"), 5);
    assert.deepEqual(ids(r.promote), ["u1", "u2"]);
  });
  it("sin cupos o sin lista: no sube nadie", () => {
    assert.deepEqual(planFill(lista, v("ok", "ok", "ok", "ok", "ok"), 0).promote, []);
    assert.deepEqual(planFill([], [], 3).promote, []);
  });
});

describe("textos de los avisos (D2 y D6, aprobados)", () => {
  const s = { name: "Halterofilia", sessionDate: "2026-12-10", startTime: "19:00:00" };
  it("aviso a quien sube", () => {
    assert.deepEqual(buildPromotedNotice(s), {
      title: "Te inscribimos en una clase",
      body: "Se liberó un cupo y quedaste inscrito en Halterofilia del jueves 10 de diciembre a las 19:00. Esta clase cuenta en tu plan. Si no puedes ir, cancela tu reserva en Agenda hasta 1 hora antes.",
    });
  });
  it("aviso a quien se salta por no tener clases", () => {
    assert.deepEqual(buildSkippedNotice(s), {
      title: "Había un cupo, pero tu plan no tiene clases",
      body: "Se liberó un cupo en Halterofilia del jueves 10 de diciembre a las 19:00, pero ya usaste todas las clases de tu plan en este período, así que pasamos al siguiente. Sigues en la lista de espera.",
    });
  });
  it("sin nombre de clase usa 'Clase'; los tipos de aviso son los acordados", () => {
    assert.match(buildPromotedNotice({ ...s, name: "  " }).body, /inscrito en Clase del jueves/);
    assert.deepEqual([NOTICE_KIND_PROMOTED, NOTICE_KIND_SKIPPED], ["waitlist_promoted", "waitlist_skipped"]);
  });
  it("los avisos no llevan edad ni datos personales", () => {
    for (const n of [buildPromotedNotice(s), buildSkippedNotice(s)]) assert.doesNotMatch(n.title + n.body, /edad|años|nacimiento|@/i);
  });
});
