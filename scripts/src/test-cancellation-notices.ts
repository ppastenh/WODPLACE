/**
 * Pruebas de lib/cancellationNotices.ts (ventana "Se canceló tu clase" de Inicio; lógica pura, sin red).
 * Corre con: pnpm --filter @workspace/scripts test:cancellation-notices
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  hasClassEnded,
  selectCancellationNotices,
  unmatchedCancellationSessions,
  type NoticeBookingLike,
  type NoticeNotificationLike,
} from "../../artifacts/wodplace/lib/cancellationNotices";

const AHORA = { dateKey: "2026-12-08", minutesOfDay: 18 * 60 }; // martes 8 de diciembre, 18:00 en Chile
const aviso = (over: Partial<NoticeNotificationLike> = {}): NoticeNotificationLike => ({
  id: "n1", title: "Se canceló tu clase", body: "Se canceló tu clase de Halterofilia del jueves 10 de diciembre a las 19:00. Esta clase no se descontará de tu plan.",
  read: false, kind: "class_cancelled", sessionId: "s1", ...over,
});
const reserva = (over: Partial<NoticeBookingLike> = {}): NoticeBookingLike => ({
  sessionId: "s1", status: "cancelled", className: "Halterofilia", date: "2026-12-10", startTime: "19:00", durationMinutes: 60, cancelReason: null, ...over,
});
const elegir = (n: NoticeNotificationLike[], b: NoticeBookingLike[] | null | undefined, extra: Partial<Parameters<typeof selectCancellationNotices>[0]> = {}) =>
  selectCancellationNotices({ notifications: n, bookings: b, now: AHORA, ...extra });

describe("hasClassEnded (hora de Chile)", () => {
  it("otro día: pasado terminó, futuro no", () => {
    assert.equal(hasClassEnded("2026-12-07", "23:00", 60, AHORA), true);
    assert.equal(hasClassEnded("2026-12-09", "06:00", 60, AHORA), false);
  });
  it("mismo día: termina cuando la hora de fin llega a ahora (el borde cuenta como terminada)", () => {
    assert.equal(hasClassEnded("2026-12-08", "17:00", 60, AHORA), true); // termina 18:00 == ahora
    assert.equal(hasClassEnded("2026-12-08", "17:30", 60, AHORA), false); // termina 18:30
    assert.equal(hasClassEnded("2026-12-08", "19:00", 60, AHORA), false);
  });
  it("sin duración usa 60 min; con hora ilegible se considera terminada (no muestra nada)", () => {
    assert.equal(hasClassEnded("2026-12-08", "17:30", undefined, AHORA), false);
    assert.equal(hasClassEnded("2026-12-08", "tarde", 60, AHORA), true);
  });
});

describe("selectCancellationNotices", () => {
  it("un aviso sin leer, de clase cancelada y futura: entra, con el texto exacto del servidor", () => {
    const [n] = elegir([aviso()], [reserva({ cancelReason: "Se cortó la luz" })]);
    assert.equal(n.title, "Se canceló tu clase");
    assert.equal(n.body, aviso().body);
    assert.equal(n.className, "Halterofilia");
    assert.equal(n.reason, "Se cortó la luz");
  });
  it("leído, de otro tipo (reactivada, general) o sin sessionId: no entra", () => {
    const reservas = [reserva()];
    assert.deepEqual(elegir([aviso({ read: true })], reservas), []);
    assert.deepEqual(elegir([aviso({ kind: "class_restored" })], reservas), []);
    assert.deepEqual(elegir([aviso({ kind: "general" })], reservas), []);
    assert.deepEqual(elegir([aviso({ kind: undefined })], reservas), []);
    assert.deepEqual(elegir([aviso({ sessionId: null })], reservas), []);
  });
  it("si el box reactivó la clase (la reserva ya no está cancelada) o no hay reserva (aviso del coach): no entra", () => {
    assert.deepEqual(elegir([aviso()], [reserva({ status: "confirmed" })]), []);
    assert.deepEqual(elegir([aviso()], [reserva({ status: "waiting" })]), []);
    assert.deepEqual(elegir([aviso()], [reserva({ sessionId: "otra" })]), []);
    assert.deepEqual(elegir([aviso()], []), []);
  });
  it("clase que ya terminó: no entra; una de mañana o de hoy más tarde, sí", () => {
    assert.deepEqual(elegir([aviso()], [reserva({ date: "2026-12-07" })]), []);
    assert.deepEqual(elegir([aviso()], [reserva({ date: "2026-12-08", startTime: "16:00" })]), []);
    assert.equal(elegir([aviso()], [reserva({ date: "2026-12-08", startTime: "20:00" })]).length, 1);
  });
  it("si falla una consulta (sin reservas, sin avisos o datos ausentes): nada", () => {
    assert.deepEqual(elegir([aviso()], null), []);
    assert.deepEqual(elegir([aviso()], undefined), []);
    assert.deepEqual(selectCancellationNotices({ notifications: null, bookings: [reserva()], now: AHORA }), []);
    assert.deepEqual(selectCancellationNotices({ notifications: undefined, bookings: undefined, now: AHORA }), []);
  });
  it("sin los datos de la clase en la reserva (servidor antiguo): nada", () => {
    assert.deepEqual(elegir([aviso()], [{ sessionId: "s1", status: "cancelled" }]), []);
  });
  it("los cerrados en esta sesión sin leer no vuelven a entrar", () => {
    assert.deepEqual(elegir([aviso()], [reserva()], { dismissedIds: new Set(["n1"]) }), []);
    assert.equal(elegir([aviso(), aviso({ id: "n2", sessionId: "s2" })], [reserva(), reserva({ sessionId: "s2" })], { dismissedIds: new Set(["n1"]) }).length, 1);
  });
  it("varios: de la clase más próxima a la más lejana, sin repetir avisos", () => {
    const avisos = [aviso({ id: "tarde", sessionId: "s2" }), aviso({ id: "temprano", sessionId: "s3" }), aviso({ id: "tarde", sessionId: "s2" })];
    const reservas = [reserva({ sessionId: "s2", date: "2026-12-12", startTime: "09:00" }), reserva({ sessionId: "s3", date: "2026-12-09", startTime: "07:00" })];
    assert.deepEqual(elegir(avisos, reservas).map((n) => n.id), ["temprano", "tarde"]);
  });
  it("aviso de lista de espera conserva su propio título", () => {
    const [n] = elegir([aviso({ title: "Se canceló una clase" })], [reserva()]);
    assert.equal(n.title, "Se canceló una clase");
  });
});

describe("unmatchedCancellationSessions (cuándo volver a pedir las reservas)", () => {
  it("un aviso nuevo sin reserva cancelada todavía: pide; con la reserva ya cancelada: no", () => {
    assert.deepEqual(unmatchedCancellationSessions([aviso()], []).sessionIds, ["s1"]);
    assert.deepEqual(unmatchedCancellationSessions([aviso()], [reserva()]).sessionIds, []);
    assert.deepEqual(unmatchedCancellationSessions([aviso()], undefined).sessionIds, ["s1"]);
  });
  it("leídos y otros tipos no cuentan; la firma es estable y distinta por conjunto", () => {
    assert.equal(unmatchedCancellationSessions([aviso({ read: true }), aviso({ id: "x", kind: "class_restored" })], []).signature, "");
    const a = unmatchedCancellationSessions([aviso({ id: "a", sessionId: "s2" }), aviso({ id: "b", sessionId: "s1" })], []);
    const b = unmatchedCancellationSessions([aviso({ id: "b", sessionId: "s1" }), aviso({ id: "a", sessionId: "s2" })], []);
    assert.equal(a.signature, "s1|s2");
    assert.equal(a.signature, b.signature);
  });
});

describe("avisos de la lista de espera (tipos nuevos waitlist_promoted y waitlist_skipped; PLAN-LISTA-ESPERA.md)", () => {
  // La app actual solo conoce tres tipos; el servidor ahora puede mandar dos más. No deben abrir la ventana de cancelación ni romper nada.
  const nuevo = (kind: string, over: Partial<NoticeNotificationLike> = {}) => aviso({ id: kind, kind: kind as unknown as NoticeNotificationLike["kind"], ...over });
  it("un tipo desconocido no abre la ventana 'Se canceló tu clase' ni hace caer el selector (con o sin reservas)", () => {
    for (const kind of ["waitlist_promoted", "waitlist_skipped", "tipo_inventado"]) {
      assert.deepEqual(elegir([nuevo(kind)], [reserva()]), [], kind);
      assert.deepEqual(elegir([nuevo(kind)], undefined), [], kind);
      assert.deepEqual(unmatchedCancellationSessions([nuevo(kind)], []).sessionIds, [], kind);
    }
  });
  it("mezclados con un aviso de cancelación real, la cancelación sigue saliendo igual", () => {
    const r = elegir([nuevo("waitlist_promoted", { sessionId: "s9" }), aviso()], [reserva()]);
    assert.equal(r.length, 1);
  });
});
