/**
 * Pruebas de la vista previa de la lista de espera del panel (box-admin, lib/waitlistRules.ts): son funciones puras y deben decir
 * lo mismo que las del servidor (api-server, lib/waitlist.ts). Compara las dos con muchas combinaciones y prueba los textos.
 * Corre con: pnpm --filter @workspace/scripts test:waitlist-panel
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import * as server from "../../artifacts/api-server/src/lib/waitlist";
import * as panel from "../../artifacts/box-admin/src/lib/waitlistRules";

// 2026-12-08 (martes) 15:00 en Chile = 18:00 UTC (horario de verano, UTC-3).
const AHORA = new Date("2026-12-08T18:00:00Z");
const ses = (over: Partial<panel.SessionForGate & { capacity: number }> = {}) => ({
  status: "programada", session_date: "2026-12-08", start_time: "19:00:00", duration_minutes: 60, capacity: 2, ...over,
});
const gente = (name: string, over: Partial<panel.WaitingPerson> = {}): panel.WaitingPerson => ({ userId: `u-${name}`, name, memberStatus: "activo", plan: null, ...over });

describe("la vista previa del panel decide igual que el servidor", () => {
  it("promotionGate: mismas respuestas para clases pasadas, de hoy y futuras, a distintas horas", () => {
    const fechas = ["2026-12-07", "2026-12-08", "2026-12-09"];
    const horas = ["06:00:00", "14:30:00", "15:59:00", "16:00:00", "16:01:00", "19:00:00", "23:30:00"];
    const referencias = ["2026-12-08T12:00:00Z", "2026-12-08T18:00:00Z", "2026-12-08T18:59:00Z", "2026-12-09T02:30:00Z"].map((d) => new Date(d));
    let n = 0;
    for (const status of ["programada", "cancelada"]) for (const d of fechas) for (const h of horas) for (const ref of referencias) for (const dur of [45, 60]) {
      const p = panel.promotionGate({ status, session_date: d, start_time: h, duration_minutes: dur }, ref);
      const s = server.promotionGate({ status, sessionDate: d, startTime: h, durationMinutes: dur }, ref);
      assert.equal(p, s, `${status} ${d} ${h} ${dur} ${ref.toISOString()}`);
      n++;
    }
    assert.ok(n > 300);
  });

  it("freeSeats y judge coinciden", () => {
    for (let cap = 0; cap < 6; cap++) for (let conf = 0; conf < 8; conf++) assert.equal(panel.freeSeats(cap, conf), server.freeSeats(cap, conf));
    for (const memberStatus of ["activo", "pausado", "suspendido", "vencido", null]) for (const plan of [null, { used: 0, cap: 4 }, { used: 4, cap: 4 }, { used: 9, cap: 4 }]) {
      assert.equal(panel.judge({ userId: "x", name: "x", memberStatus, plan }), server.judgeCandidate({ memberStatus, plan }));
    }
  });

  it("fillOrder y planFill (el orden y a quién se salta) coinciden", () => {
    const lista = [gente("A", { plan: { used: 3, cap: 3 } }), gente("B", { memberStatus: "pausado" }), gente("C"), gente("D"), gente("E")];
    for (let seats = 0; seats <= 5; seats++) {
      const p = panel.fillOrder(lista, seats);
      const cands = lista.map((x) => ({ bookingId: `b-${x.userId}`, userId: x.userId, boxId: "box" }));
      const s = server.planFill(cands, lista.map((x) => server.judgeCandidate({ memberStatus: x.memberStatus, plan: x.plan })), seats);
      assert.deepEqual(p.promote.map((x) => x.userId), s.promote.map((x) => x.userId));
      assert.deepEqual(p.planFull.map((x) => x.userId), s.skippedPlan.map((x) => x.userId));
      assert.deepEqual(p.inactive.map((x) => x.userId), s.skippedInactive.map((x) => x.userId));
    }
  });

  it("las constantes de corte son iguales", () => {
    assert.equal(panel.PROMOTION_CUTOFF_MINUTES, server.PROMOTION_CUTOFF_MINUTES);
  });
});

describe("previewRemoval: qué se le dice a la administradora antes de quitar", () => {
  it("quita a una inscrita y la primera de la lista cumple: 'Subirá Ana'", () => {
    const p = panel.previewRemoval({ removedStatus: "inscrito", session: ses(), confirmedBefore: 2, waiting: [gente("Ana"), gente("Luis")], reference: AHORA });
    assert.deepEqual(p, { kind: "promote", names: ["Ana"] });
    assert.equal(panel.previewText(p), "Subirá Ana de la lista de espera.");
  });
  it("se salta a quien no tiene clases en su plan y dice quién sube", () => {
    const p = panel.previewRemoval({ removedStatus: "inscrito", session: ses(), confirmedBefore: 2, waiting: [gente("Ana", { plan: { used: 8, cap: 8 } }), gente("Luis")], reference: AHORA });
    assert.equal(panel.previewText(p), "Subirá Luis de la lista de espera.");
  });
  it("nadie cumple: 'Nadie de la lista puede subir' con el motivo", () => {
    const p = panel.previewRemoval({ removedStatus: "inscrito", session: ses(), confirmedBefore: 2, waiting: [gente("Ana", { plan: { used: 8, cap: 8 } }), gente("Luis", { memberStatus: "pausado" })], reference: AHORA });
    assert.equal(panel.previewText(p), "Nadie de la lista puede subir: 1 persona ya usó todas las clases de su plan y 1 persona no está activa en el box.");
  });
  it("falta menos de 1 hora: nadie sube y dice por qué", () => {
    const p = panel.previewRemoval({ removedStatus: "inscrito", session: ses({ start_time: "15:30:00" }), confirmedBefore: 2, waiting: [gente("Ana")], reference: AHORA });
    assert.equal(panel.previewText(p), "Nadie de la lista puede subir: falta menos de 1 hora para que empiece.");
  });
  it("clase sobrevendida (3 inscritos con 2 cupos): al quitar a uno sigue sin cupo", () => {
    const p = panel.previewRemoval({ removedStatus: "inscrito", session: ses(), confirmedBefore: 3, waiting: [gente("Ana")], reference: AHORA });
    assert.equal(panel.previewText(p), "Nadie de la lista puede subir: la clase sigue sin cupo (tiene más inscritos que cupos).");
  });
  it("clase cancelada o terminada", () => {
    assert.match(panel.previewText(panel.previewRemoval({ removedStatus: "inscrito", session: ses({ status: "cancelada" }), confirmedBefore: 2, waiting: [gente("Ana")], reference: AHORA }))!, /cancelada/);
    assert.match(panel.previewText(panel.previewRemoval({ removedStatus: "inscrito", session: ses({ session_date: "2026-12-07" }), confirmedBefore: 2, waiting: [gente("Ana")], reference: AHORA }))!, /ya terminó/);
  });
  it("sin lista de espera, o al quitar a alguien de la lista: no se dice nada", () => {
    assert.equal(panel.previewText(panel.previewRemoval({ removedStatus: "inscrito", session: ses(), confirmedBefore: 2, waiting: [], reference: AHORA })), null);
    assert.equal(panel.previewText(panel.previewRemoval({ removedStatus: "lista_espera", session: ses(), confirmedBefore: 2, waiting: [gente("Ana")], reference: AHORA })), null);
  });
  it("hay 2 cupos libres y 3 en la lista: suben 2, en orden", () => {
    const p = panel.previewRemoval({ removedStatus: "inscrito", session: ses({ capacity: 3 }), confirmedBefore: 2, waiting: [gente("Ana"), gente("Luis"), gente("Rosa")], reference: AHORA });
    assert.equal(panel.previewText(p), "Subirá Ana y Luis de la lista de espera.");
  });
});

describe("previewCapacityRaise y textos del resultado", () => {
  it("cupos nuevos alcanzan: suben los que quepan", () => {
    const p = panel.previewCapacityRaise({ session: ses({ capacity: 4 }), confirmed: 2, waiting: [gente("Ana"), gente("Luis"), gente("Rosa")], reference: AHORA });
    assert.deepEqual(p, { kind: "promote", names: ["Ana", "Luis"] });
  });
  it("joinNames", () => {
    assert.equal(panel.joinNames(["Ana"]), "Ana");
    assert.equal(panel.joinNames(["Ana", "Luis", "Rosa"]), "Ana, Luis y Rosa");
  });
  it("resultText: subió alguien / nadie por cada motivo / sin lista", () => {
    const base = { promotedNames: [], gate: "ok", skippedForPlan: 0, skippedInactive: 0, hadWaiting: true };
    assert.equal(panel.resultText({ ...base, promotedNames: ["Ana"] }), "Subió Ana de la lista de espera.");
    assert.equal(panel.resultText({ ...base, hadWaiting: false }), null);
    assert.equal(panel.resultText({ ...base, gate: "too_late" }), "Nadie de la lista pudo subir: falta menos de 1 hora para que empiece.");
    assert.equal(panel.resultText({ ...base, gate: "no_seats" }), "Nadie de la lista pudo subir: la clase no tiene cupo libre.");
    assert.equal(panel.resultText({ ...base, skippedForPlan: 2 }), "Nadie de la lista pudo subir: 2 personas ya usaron todas las clases de su plan.");
  });
});
