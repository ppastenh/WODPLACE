/** Lo que se lee del plan de la alumna (un MyPlan de la API cumple esta forma; se declara aquí para que el módulo sea puro y se pueda probar sin la librería de la API). */
export type PlanNoticeInput = { classesPerPeriod?: number | null; classesRemaining?: number | null; daysUntilRenewal?: number | null };

/** Título de la regla de CLASES: con 0 "No te quedan clases este período."; con 1 "Te queda 1 clase este período."; con 2 o más "Te quedan N clases este período.". */
export function classesNoticeTitle(remaining: number): string {
  if (remaining <= 0) return 'No te quedan clases este período.';
  return remaining === 1 ? 'Te queda 1 clase este período.' : `Te quedan ${remaining} clases este período.`;
}

/** Título de la regla del PLAN: con 0 (o menos) "Tu plan vence hoy."; con 1 "Tu plan vence mañana."; con 2 o más "Tu plan vence en N días.". */
export function planNoticeTitle(days: number): string {
  if (days <= 0) return 'Tu plan vence hoy.';
  if (days === 1) return 'Tu plan vence mañana.';
  return `Tu plan vence en ${days} días.`;
}

/**
 * Las líneas del aviso del plan, con sus reglas de siempre (plan por cantidad con 2 clases o menos; 7 días o menos para vencer) y sus textos (pedido 66): "Te queda 1 clase este período." / "Te quedan N clases este período." y
 * "Tu plan vence hoy." / "Tu plan vence mañana." / "Tu plan vence en N días.". Sale vacía si no se cumple ninguna. Sus textos son los títulos de las tarjetas del aviso del plan (PlanNoticeV2 usa planNoticeV2Spec.ts, que se apoya en este módulo), para que los textos y las reglas queden en un solo lugar.
 */
export function planNoticeLines(plan: PlanNoticeInput): string[] {
  const lines: string[] = [];
  if (plan.classesPerPeriod != null && plan.classesRemaining != null && plan.classesRemaining <= 2) lines.push(classesNoticeTitle(plan.classesRemaining));
  if (plan.daysUntilRenewal != null && plan.daysUntilRenewal <= 7) lines.push(planNoticeTitle(plan.daysUntilRenewal));
  return lines;
}
