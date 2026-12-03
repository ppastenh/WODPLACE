import { MONTH_NAMES } from '../../lib/dateUtils';
import { mixHex } from './colorMath';
import { GLOBOS_DATA, GLOBOS_TONO } from './birthdayV3ArtData';

/**
 * Medidas, colores (por token) y funciones puras de los cumpleaños V3 (pedido 54; BirthdayCardsV3.tsx). Sin React Native, para que las pruebas las lean.
 * Conectados a Inicio real (pedido 59; HomeView). Reemplazan a BirthdayCardsNew.tsx y birthdayNewSpec.ts, que se retiraron.
 * Mismos datos de siempre: nombre y día/mes; NUNCA edad ni año.
 */

// --- Cumpleaños propio (no es un botón) ---
export const OWN_RADIUS = 16;
export const OWN_PADDING = 16;
export const OWN_MIN_HEIGHT = 72;
export const OWN_BORDER_WIDTH = 1;
/** Opacidad del borde del cumpleaños propio (#B98250 al 40 %): es decorativa y fija, NO un estado presionado. */
export const OWN_BORDER_ALPHA = 0.4;
export const OWN_ICON_BOX = 40;
export const OWN_ICON_BOX_RADIUS = 10;
export const OWN_ICON_BOX_BORDER = 1.5;
export const OWN_ICON_SIZE = 20;
export const OWN_TITLE_SIZE = 13;
export const OWN_TITLE_LINE = 17;

export const OWN_SUBTITLE_SIZE = 11;
export const OWN_SUBTITLE_LINE = 15;

/** Globos de FONDO del cumpleaños propio: 104 x 78 dp (escala 1,0833 de los datos), a 14 dp del borde derecho y a 12 dp de arriba; se salen un poco por abajo (overflow hidden de la tarjeta). Van DETRÁS del texto, que usa el ancho completo (sin reserva). */
export const BALLOONS_SIZE = { w: 104, h: 78 } as const;
export const BALLOONS_OFFSET = { right: 14, top: 12 } as const;
/**
 * Opacidad pareja del grupo de globos (decorativa y fija, NO un estado presionado): 25 %. Medida en píxeles reales bajo el texto (320, 360 y 412 dp, letra 1,0, 1,1 y 1,3; nombres corto, largo y muy largo) el subtítulo #BDB6A8 llega como mínimo a 4,64:1 y el título #F6F1E8 a 8,32:1;
 * con 26 % el subtítulo baja a 4,57:1 y con 27 % a 4,37:1 (se deja 25 % por margen). Subir más sin romper el subtítulo no es posible: por debajo del texto el peor punto debe quedar en un gris cálido oscuro (~#4F463A).
 */
export const BALLOONS_OPACITY = 0.25;
export const BALLOONS_TONE = { stops: [...GLOBOS_TONO.stops], shineOpacity: GLOBOS_TONO.shineOpacity } as const;

/** Color del punto MÁS CLARO de TODO el dibujo (el brillo sobre el centro del degradado), con la opacidad, sobre el fondo de la tarjeta. Es el peor caso teórico; el que importa es el que queda de verdad bajo un texto. */
export function balloonsBrightestPoint(cardBg: string, opacity: number = BALLOONS_OPACITY): string {
  const brightest = mixHex(GLOBOS_DATA.shines.fill, BALLOONS_TONE.stops[0]!, BALLOONS_TONE.shineOpacity);
  return mixHex(brightest, cardBg, opacity);
}

// --- Próximos cumpleaños (sin botones; pedido 57; COMPACTA desde el pedido 60: todo reducido alrededor de un 15 %, el subtítulo se queda en 12 sp) ---
export const LIST_RADIUS = 14;
export const LIST_BORDER_WIDTH = 1;
/** Sin relleno arriba (el banderín toca el borde superior) y 8 dp abajo. */
export const LIST_PADDING_BOTTOM = 7;
export const FLAG_SIZE = { w: 34, h: 48 } as const;
export const FLAG_LEFT = 16;
export const FLAG_TOP = 0;
export const FLAG_ICON_SIZE = { w: 22, h: 26 } as const;
export const FLAG_ICON_OFFSET = { left: 6, top: 7 } as const;
export const HEAD_MIN_HEIGHT = 62;
/** El texto del encabezado empieza en left 72 (16 + 40 + 16), termina en right 16 y arranca a 14 dp de arriba. */
export const HEAD_TEXT_LEFT = 66;
export const HEAD_TEXT_RIGHT = 16;
export const HEAD_TEXT_TOP = 12;
export const HEAD_TITLE_SIZE = 15;
export const HEAD_TITLE_LINE = 19;
export const HEAD_SUBTITLE_SIZE = 12;
export const HEAD_SUBTITLE_LINE = 17;
export const HEAD_SUBTITLE_GAP = 2;
/** Texto aprobado por Pía: subtítulo de la lista. "celebramos a:" va unido con un espacio NO separable (\u00A0) para que, si no cabe en una línea, "a:" nunca quede solo en la segunda. */
export const LIST_SUBTITLE = 'En los próximos días celebramos\u00A0a:';
export const LIST_TITLE = 'Próximos cumpleaños';
export const SPARKLES_SIZE = { w: 44, h: 51 } as const;
export const SPARKLES_OFFSET = { right: 12, top: 7 } as const;
export const ROW_MIN_HEIGHT = 46;
export const ROW_PADDING_H = 16;
export const ROW_GAP = 16;
export const SEPARATOR_WIDTH = 1;
export const SEPARATOR_LEFT = 66;
export const SEPARATOR_RIGHT = 16;
export const AVATAR_SIZE = 34;
export const AVATAR_RING = 2;
export const AVATAR_TEXT_SIZE = 12;
export const NAME_SIZE = 14;
export const DATE_SIZE = 12;
export const DATE_SPACING = 0.5;
export const TODAY_HEIGHT = 22;
export const TODAY_PADDING_H = 9;
export const TODAY_RADIUS = 999;
export const TODAY_ICON_SIZE = 12;
export const TODAY_TEXT_SIZE = 12;
export const TODAY_GAP = 5;

/** Cada color del diseño, por token de la paleta clara de Inicio (las pruebas miden los mismos pares). El subtítulo del propio usa NOTICE_BODY_COLOR (#BDB6A8, aún sin token: pendiente de la ronda de color). */
export const V3_TOKENS = {
  ownBackground: 'nextClassCard', // #18191A
  ownBorder: 'charcoalAccent', // #B98250 (al 40 %)
  ownIconBorder: 'charcoalAccent', // #B98250
  ownIcon: 'charcoalAccentLight', // #C79A6B
  ownTitle: 'nextClassCardForeground', // #F6F1E8
  listBackground: 'birthdayListBg', // #F2E0D0 (nuevo)
  listBorder: 'birthdayListBorder', // #DAC5B3 (nuevo)
  separator: 'birthdayListBorder', // #DAC5B3
  headTitle: 'nextClassCard', // #18191A
  headSubtitle: 'birthdayListMuted', // #4C3D33 (nuevo)
  flagTop: 'medalCopper', // #A86C3C
  flagBottom: 'medalCopperDeep', // #754522
  flagIcon: 'nextClassCardForeground', // #F6F1E8
  sparkle: 'charcoalAccent', // #B98250 (al 45 %)
  avatarBackground: 'charcoalAccent', // #B98250
  avatarRing: 'nextClassCardForeground', // #F6F1E8
  avatarText: 'nextClassCard', // #18191A
  name: 'nextClassCard', // #18191A
  date: 'birthdayListMuted', // #4C3D33
  todayBackground: 'medalCopperDeep', // #754522
  todayContent: 'nextClassCardForeground', // #F6F1E8
} as const;

/** "#RRGGBB" + opacidad → "rgba(r, g, b, a)". */
export function hexWithAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Nombre COMPLETO tal como viene en el campo name (no se corta a la primera palabra; los menores ya llegan del servidor solo con su primer nombre); "Atleta" si viene vacío. */
export function fullNameOf(name: string): string {
  return name.trim().replace(/\s+/g, ' ') || 'Atleta';
}

/** Iniciales de siempre: primera letra del primer nombre y del último apellido, en mayúsculas ("?" si no hay). */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase() || '?';
}

/** Día corto de siempre: "29 NOV". */
export function dayLabelOf(month: number, day: number): string {
  const abbrev = (MONTH_NAMES[month - 1] ?? '').slice(0, 3).toUpperCase();
  return `${day} ${abbrev}`;
}

/** Frase del lector de pantalla de cada fila: "[Nombre], cumpleaños [hoy / 29 de noviembre]". */
export function birthdayRowA11yLabel(b: { name: string; month: number; day: number; daysUntil: number }): string {
  const when = b.daysUntil === 0 ? 'hoy' : `${b.day} de ${(MONTH_NAMES[b.month - 1] ?? '').toLowerCase()}`;
  return `${b.name}, cumpleaños ${when}`;
}
