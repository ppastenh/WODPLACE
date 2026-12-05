import { contrastRatio, mixHex } from './colorMath';
import { classesNoticeTitle, planNoticeTitle, type PlanNoticeInput } from './planNoticeModel';
import { NOTICE_BODY_COLOR } from '../ui/noticeBannerSpec';

/**
 * Avisos del plan, VERSIÓN NUEVA (PlanNoticeV2.tsx; pedido 66). Lógica pura (sin React Native) para que las pruebas la lean: qué tarjetas se muestran, en qué orden, con qué marcador de dígitos, rótulo, título (los de planNoticeModel.ts), apoyo y
 * frase de lectura, más las medidas y los colores (solo tokens que ya existen). Solo se ve en "Estados de Inicio (dev)" → "Ver avisos", junto al diseño actual (PlanNoticeBanner); NO está conectada a Inicio.
 * Una tarjeta POR REGLA (clases y plan); ya no hay tarjeta combinada. Mismas reglas de siempre: clases con 2 o menos en un plan por cantidad; plan con 7 días o menos.
 */
export type NoticeCardKind = 'plan' | 'clases';
export type NoticeCardLevel = 'urgente' | 'normal';

export type PlanNoticeCardModel = {
  kind: NoticeCardKind;
  level: NoticeCardLevel;
  /** Caracteres del marcador: "03", "01", "00" (dos dígitos) o H, O, Y cuando el plan vence hoy. */
  digits: string[];
  label: string;
  title: string;
  /** Línea de apoyo; null cuando no hay (las clases con 0 o 2 o más no llevan: no se inventa texto). */
  support: string | null;
  /** Lo que lee el lector de pantalla: el título y el apoyo, sin repetir el rótulo. */
  a11yLabel: string;
  a11yHint: string;
};

export const PLAN_SUPPORT = 'Renuévalo en tu box para seguir reservando.';
export const CLASS_LAST_SUPPORT = 'Úsala bien: después no podrás reservar.';

const twoDigits = (n: number): string[] => String(Math.max(0, n)).padStart(2, '0').split('');

function planCard(days: number): PlanNoticeCardModel {
  const title = planNoticeTitle(days);
  return {
    kind: 'plan',
    level: days <= 1 ? 'urgente' : 'normal',
    digits: days <= 0 ? ['H', 'O', 'Y'] : twoDigits(days),
    label: days <= 0 ? 'VENCE' : days === 1 ? 'DÍA PARA QUE VENZA' : 'DÍAS PARA QUE VENZA',
    title,
    support: PLAN_SUPPORT,
    a11yLabel: [title, PLAN_SUPPORT].join(' '),
    a11yHint: 'Abre Mi plan',
  };
}

function classesCard(remaining: number): PlanNoticeCardModel {
  const title = classesNoticeTitle(remaining);
  const support = remaining === 1 ? CLASS_LAST_SUPPORT : null;
  return {
    kind: 'clases',
    level: remaining <= 1 ? 'urgente' : 'normal',
    digits: twoDigits(remaining),
    label: remaining === 1 ? 'CLASE DISPONIBLE' : 'CLASES DISPONIBLES',
    title,
    support,
    a11yLabel: [title, support].filter(Boolean).join(' '),
    a11yHint: 'Abre la Agenda',
  };
}

/**
 * Las tarjetas que se muestran, con las MISMAS reglas de siempre (planNoticeLines): clases solo en un plan por cantidad con 2 o menos; plan solo con 7 días o menos. Urgente = el plan vence hoy o mañana, o quedan 0 o 1 clases.
 * Orden: primero la urgente; si las dos son del mismo nivel, primero la del plan.
 */
export function planNoticeCards(plan: PlanNoticeInput): PlanNoticeCardModel[] {
  const cards: PlanNoticeCardModel[] = [];
  if (plan.daysUntilRenewal != null && plan.daysUntilRenewal <= 7) cards.push(planCard(plan.daysUntilRenewal));
  if (plan.classesPerPeriod != null && plan.classesRemaining != null && plan.classesRemaining <= 2) cards.push(classesCard(plan.classesRemaining));
  // orden estable: el plan va primero y luego las clases, y la urgente sube
  return cards.sort((a, b) => (a.level === b.level ? 0 : a.level === 'urgente' ? -1 : 1));
}

// --- Medidas ---
export const CARD_RADIUS = 16;
export const CARD_BORDER = 1;
export const CARD_PAD = { top: 14, bottom: 14, left: 16, right: 40 } as const;
export const CARD_STACK_GAP = 8;
export const NORMAL_BORDER_ALPHA = 0.45;
export type DigitBoxSpec = { w: number; h: number; radius: number; gap: number; fontSize: number; line: number };
export const DIGIT_BOX: DigitBoxSpec = { w: 30, h: 42, radius: 6, gap: 4, fontSize: 28, line: 1 };
/** Pantallas angostas (menos de COMPACT_BELOW dp): casilleros más chicos para darle más espacio al texto. A 340 dp o más (360, 412) nada cambia. */
export const COMPACT_BELOW = 340;
export const DIGIT_BOX_COMPACT: DigitBoxSpec = { w: 26, h: 38, radius: 6, gap: 3, fontSize: 24, line: 1 };
export const digitBoxFor = (screenWidth: number): DigitBoxSpec => (screenWidth < COMPACT_BELOW ? DIGIT_BOX_COMPACT : DIGIT_BOX);
export const URGENT_BOX_BORDER = 1;
export const MARKER_TEXT_GAP = 14;
export const LABEL = { size: 11, spacing: 1 } as const;
export const TITLE = { size: 15, line: 20, marginTop: 3 } as const;
/** En pantallas angostas (las mismas de COMPACT_BELOW) el título baja a 14 sp (línea de 19) para que no pase de 2 líneas. */
export const TITLE_COMPACT = { size: 14, line: 19, marginTop: 3 } as const;
export const titleFor = (screenWidth: number) => (screenWidth < COMPACT_BELOW ? TITLE_COMPACT : TITLE);
export const SUPPORT = { size: 12, line: 16, marginTop: 2 } as const;

export type PlanV2Palette = {
  nextClassCard: string;
  nextClassCardPressed: string;
  nextClassCardForeground: string;
  charcoalAccentLight: string;
  medalCopperDeep: string;
  medalCopperLight: string;
};

/** "#RRGGBB" + opacidad → "rgba(r, g, b, a)" (el borde translúcido de la tarjeta normal; nunca un estado presionado). */
export function hexAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Colores resueltos desde la paleta (todos existentes): #18191A, #232428 (mezcla de #18191A y #2E2F35), #2E2F35, #754522, #C79A6B, #E8B781, #F6F1E8 y el gris cálido #BDB6A8. */
export function planV2Colors(p: PlanV2Palette) {
  return {
    graphite: p.nextClassCard, // #18191A
    surface: mixHex(p.nextClassCardPressed, p.nextClassCard, 0.5), // #232428
    pressed: p.nextClassCardPressed, // #2E2F35
    copperDeep: p.medalCopperDeep, // #754522
    copperLight: p.charcoalAccentLight, // #C79A6B
    copperBright: p.medalCopperLight, // #E8B781
    cream: p.nextClassCardForeground, // #F6F1E8
    warmGray: NOTICE_BODY_COLOR, // #BDB6A8
  };
}
export type PlanV2Colors = ReturnType<typeof planV2Colors>;

/** Contrastes de la tarjeta: en reposo y presionada (#2E2F35 sólido). */
export function planV2Contrasts(c: PlanV2Colors) {
  return {
    digitNormal: contrastRatio(c.copperBright, c.surface),
    digitUrgent: contrastRatio(c.cream, c.copperDeep),
    digitUrgentBorder: contrastRatio(c.copperBright, c.copperDeep),
    label: contrastRatio(c.copperBright, c.graphite),
    title: contrastRatio(c.cream, c.graphite),
    support: contrastRatio(c.warmGray, c.graphite),
    borderUrgent: contrastRatio(c.copperBright, c.graphite),
    borderNormal: contrastRatio(mixHex(c.copperLight, c.graphite, NORMAL_BORDER_ALPHA), c.graphite),
    pressed: {
      label: contrastRatio(c.copperBright, c.pressed),
      title: contrastRatio(c.cream, c.pressed),
      support: contrastRatio(c.warmGray, c.pressed),
    },
  };
}
