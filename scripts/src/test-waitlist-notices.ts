/**
 * Pruebas de lib/waitlistNotices.ts (ventana "Te inscribimos en una clase" de Inicio; lógica pura, sin red).
 * Corre con: pnpm --filter @workspace/scripts test:waitlist-notices
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { NoticeNotificationLike } from "../../artifacts/wodplace/lib/cancellationNotices";
import {
  selectWaitlistNotices,
  toHHMM,
  unmatchedWaitlistSessions,
  type NoticeSessionLike,
} from "../../artifacts/wodplace/lib/waitlistNotices";

const AHORA = { dateKey: "2026-12-08", minutesOfDay: 18 * 60 }; // martes 8 de diciembre, 18:00 en Chile
const aviso = (over: Partial<NoticeNotificationLike> = {}): NoticeNotificationLike => ({
  id: "n1", title: "Te inscribimos en una clase", body: "Se liberó un cupo y quedaste inscrito en ...", read: false, kind: "waitlist_promoted", sessionId: "s1", ...over,
});
const clase = (over: Partial<NoticeSessionLike> = {}): NoticeSessionLike => ({
  id: "s1", type: "Halterofilia", dateKey: "2026-12-10", startMinutes: 19 * 60, durationMin: 60, isBooked: true, ...over,
});
const elegir = (n: NoticeNotificationLike[], s: NoticeSessionLike[] | null | undefined, extra: Partial<Parameters<typeof selectWaitlistNotices>[0]> = {}) =>
  selectWaitlistNotices({ notifications: n, sessions: s, now: AHORA, ...extra });

describe("toHHMM (24 horas)", () => {
  it("formatea con ceros", () => {
    assert.equal(toHHMM(0), "00:00");
    assert.equal(toHHMM(6 * 60 + 5), "06:05");
    assert.equal(toHHMM(19 * 60), "19:00");
    assert.equal(toHHMM(23 * 60 + 59), "23:59");
  });
});

describe("selectWaitlistNotices: qué avisos abren la ventana", () => {
  it("un aviso waitlist_promoted sin leer de una clase reservada y futura abre la ventana, con nombre, fecha y hora de la clase", () => {
    assert.deepEqual(elegir([aviso()], [clase()]), [{ id: "n1", sessionId: "s1", className: "Halterofilia", date: "2026-12-10", startTime: "19:00" }]);
  });
  it("waitlist_skipped NO abre ventana (queda solo en la campana)", () => {
    assert.deepEqual(elegir([aviso({ kind: "waitlist_skipped" })], [clase()]), []);
  });
  it("otros tipos de aviso tampoco (general, cancelada, reactivada, sin tipo)", () => {
    for (const kind of ["general", "class_cancelled", "class_restored", undefined] as const) assert.deepEqual(elegir([aviso({ kind })], [clase()]), []);
  });
  it("un aviso ya leído no abre ventana", () => {
    assert.deepEqual(elegir([aviso({ read: true })], [clase()]), []);
  });
  it("sin sessionId no abre ventana", () => {
    assert.deepEqual(elegir([aviso({ sessionId: null })], [clase()]), []);
    assert.deepEqual(elegir([aviso({ sessionId: undefined })], [clase()]), []);
  });
  it("si la persona ya anuló la reserva (la clase ya no está como reservada) no abre ventana", () => {
    assert.deepEqual(elegir([aviso()], [clase({ isBooked: false })]), []);
  });
  it("si la clase no está en la lista, no abre ventana", () => {
    assert.deepEqual(elegir([aviso()], [clase({ id: "otra" })]), []);
    assert.deepEqual(elegir([aviso()], []), []);
    assert.deepEqual(elegir([aviso()], null), []);
    assert.deepEqual(elegir([aviso()], undefined), []);
  });
  it("si la clase ya terminó (hora de Chile), no abre ventana; si falta poco para empezar, sí", () => {
    assert.deepEqual(elegir([aviso()], [clase({ dateKey: "2026-12-08", startMinutes: 16 * 60 })]), []);
    assert.equal(elegir([aviso()], [clase({ dateKey: "2026-12-08", startMinutes: 18 * 60 + 30 })]).length, 1);
    assert.deepEqual(elegir([aviso()], [clase({ dateKey: "2026-12-07" })]), []);
  });
  it("un aviso cerrado en esta sesión sin marcarlo leído no vuelve a salir", () => {
    assert.deepEqual(elegir([aviso()], [clase()], { dismissedIds: new Set(["n1"]) }), []);
    assert.equal(elegir([aviso(), aviso({ id: "n2", sessionId: "s2" })], [clase(), clase({ id: "s2" })], { dismissedIds: new Set(["n1"]) }).length, 1);
  });
  it("varios avisos: salen ordenados por fecha y hora de la clase, sin repetir ids", () => {
    const r = elegir(
      [aviso({ id: "n1" }), aviso({ id: "n2", sessionId: "s2" }), aviso({ id: "n3", sessionId: "s3" }), aviso({ id: "n1" })],
      [clase({ id: "s1", dateKey: "2026-12-11" }), clase({ id: "s2", dateKey: "2026-12-09", startMinutes: 7 * 60 }), clase({ id: "s3", dateKey: "2026-12-09", startMinutes: 6 * 60 })],
    );
    assert.deepEqual(r.map((x) => x.id), ["n3", "n2", "n1"]);
    assert.deepEqual(r.map((x) => x.startTime), ["06:00", "07:00", "19:00"]);
  });
  it("sin avisos o sin datos devuelve lista vacía, sin fallar", () => {
    assert.deepEqual(elegir([], [clase()]), []);
    assert.deepEqual(selectWaitlistNotices({ notifications: null, sessions: [clase()], now: AHORA }), []);
    assert.deepEqual(selectWaitlistNotices({ notifications: undefined, sessions: undefined, now: AHORA }), []);
  });
  it("marcar leído: tras marcarlo, el mismo aviso con read=true ya no sale", () => {
    const antes = elegir([aviso()], [clase()]);
    assert.equal(antes.length, 1);
    assert.deepEqual(elegir([aviso({ read: true })], [clase()]), []);
  });
});

describe("unmatchedWaitlistSessions: cuándo pedir de nuevo las clases", () => {
  it("avisos sin leer cuya clase aún no aparece reservada piden la lista (firma estable y ordenada)", () => {
    const u = unmatchedWaitlistSessions([aviso({ sessionId: "b" }), aviso({ id: "n2", sessionId: "a" })], [clase({ id: "c" })]);
    assert.deepEqual(u.sessionIds, ["a", "b"]);
    assert.equal(u.signature, "a|b");
  });
  it("si la clase ya aparece reservada, no hace falta pedirla", () => {
    assert.equal(unmatchedWaitlistSessions([aviso()], [clase()]).signature, "");
  });
  it("leídos, de otro tipo o sin sessionId no cuentan", () => {
    assert.equal(unmatchedWaitlistSessions([aviso({ read: true }), aviso({ id: "n2", kind: "waitlist_skipped" }), aviso({ id: "n3", sessionId: null })], []).signature, "");
  });
});
