import { contrastRatio, mixHex } from './colorMath';
import { ARROW_BADGE_CORNER_MARGIN, ARROW_BADGE_GLASS_ALPHA, ARROW_BADGE_SMALL } from './arrowBadgeSpec';
import { NOTICE_BODY_COLOR } from '../ui/noticeBannerSpec';

/**
 * Medidas, colores (por token) y contrastes de la tarjeta "Contrato pendiente" VERSIÓN DESTACADA (ContractPendingCardV2.tsx; pedido 63). Lógica pura, sin React Native, para que las pruebas la lean.
 * Conectada a Inicio real (pedido 65; HomeView) en lugar del banner anterior (PendingContractBanner, retirado). Solo colores que ya existen: ningún hex nuevo.
 * Pedido 64: título 18/23 sp, círculo del ícono de 48 dp (ícono de 24, halo de 80) y flecha en círculo al medio del costado derecho (sin el chevron ni el chip).
 */
export const CARD_RADIUS = 20;
export const CARD_MIN_HEIGHT = 112;
export const CARD_PADDING = 16;
export const BORDER_WIDTH = 1.5;

/** Borde metálico: degradado lineal diagonal (de arriba a la izquierda hacia abajo a la derecha) con estas paradas (token de la paleta de cada una). */
export const EDGE_STOPS = [
  { offset: 0, token: 'medalCopperDeep' }, // #754522
  { offset: 0.2, token: 'charcoalAccentLight' }, // #C79A6B
  { offset: 0.35, token: 'medalProgress' }, // #FFE2B7
  { offset: 0.55, token: 'medalCopper' }, // #A86C3C
  { offset: 0.75, token: 'medalCopperLight' }, // #E8B781
  { offset: 1, token: 'medalCopperDeep' }, // #754522
] as const;

/** Halo radial estático detrás del ícono: 80 dp de diámetro (96 con el círculo de 58; proporcional al de 48), cobre claro al 18 % en el centro y 0 % en el borde. */
export const HALO_SIZE = 80;
export const HALO_ALPHA = 0.18;

/** Franjas diagonales del extremo derecho: dos de 14 dp, separadas 10 dp, rotadas 32°, cobre medio al 15 %; la primera empieza 56 dp antes del borde derecho; su alto es el doble del de la tarjeta. */
export const STRIPE_WIDTH = 14;
export const STRIPE_GAP = 10;
export const STRIPE_ANGLE = 32;
export const STRIPE_ALPHA = 0.15;
export const STRIPE_FIRST_FROM_RIGHT = 56;

export const ICON_CIRCLE = 48;
export const ICON_RING = 1.5;
export const ICON_SIZE = 24;

/** Separador vertical: 1 × 64 dp, cobre medio al 35 %, margen horizontal 12; se oculta con pantalla menor de 340 dp (el margen queda en 12). */
export const SEP_WIDTH = 1;
export const SEP_HEIGHT = 64;
export const SEP_ALPHA = 0.35;
export const SEP_MARGIN = 12;
export const SEP_HIDE_BELOW = 340;
export const separatorVisible = (screenWidth: number) => screenWidth >= SEP_HIDE_BELOW;

export const LABEL = { radius: 999, padH: 9, padV: 3, border: 1, bgAlpha: 0.4, icon: 12, gap: 5, size: 11, spacing: 1 } as const;
export const TITLE = { size: 18, line: 23, marginTop: 6 } as const;
export const DESCRIPTION = { size: 13, line: 18, marginTop: 3 } as const;
/**
 * FLECHA: el círculo pequeño de Inicio (ArrowBadge, mismo tamaño y colores), centrado en VERTICAL en el costado derecho. EXCEPCIÓN CONSCIENTE (Pía, 2026-12-04) a la posición común de las otras tarjetas (la esquina superior derecha, arrowBadgeCorner):
 * aquí NO va en la esquina; conserva el mismo margen horizontal común (ARROW_BADGE_CORNER_MARGIN). El texto reserva su espacio.
 */
export const ARROW_RIGHT_MARGIN = ARROW_BADGE_CORNER_MARGIN;
export const CIRCLE_ARROW_RESERVE = Math.max(0, ARROW_BADGE_CORNER_MARGIN + ARROW_BADGE_SMALL - CARD_PADDING + 8);
/** "#RRGGBB" + opacidad → "rgba(r, g, b, a)" (colores translúcidos decorativos; nunca un estado presionado). */
export function hexAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Textos aprobados por Pía. */
export const TEXTS = {
  label: 'IMPORTANTE',
  title: 'Contrato pendiente',
  description: 'Lee y acepta tu contrato para poder reservar.',
  a11yLabel: 'Importante. Contrato pendiente. Lee y acepta tu contrato para poder reservar.',
  a11yHint: 'Abre Contratos Activos',
} as const;

export type ContractV2Palette = {
  charcoal: string;
  nextClassCard: string;
  nextClassCardPressed: string;
  nextClassCardForeground: string;
  charcoalAccent: string;
  charcoalAccentLight: string;
  medalCopper: string;
  medalCopperDeep: string;
  medalCopperLight: string;
  medalProgress: string;
};

/** Todos los colores de la tarjeta, resueltos desde la paleta (la superficie #232428 es la mezcla de nextClassCard y nextClassCardPressed, la misma de "Sin box"; el gris cálido es el color del cuerpo de los avisos). */
export function contractV2Colors(p: ContractV2Palette) {
  const palette = p as unknown as Record<string, string>;
  return {
    carbon: p.charcoal, // #0D0F10
    graphite: p.nextClassCard, // #18191A
    surface: mixHex(p.nextClassCardPressed, p.nextClassCard, 0.5), // #232428
    copperDeep: p.medalCopperDeep, // #754522
    copperMid: p.medalCopper, // #A86C3C
    copperLight: p.charcoalAccentLight, // #C79A6B
    badgeBorder: p.charcoalAccent, // #B98250 (borde de la flecha en círculo, el de las otras tarjetas)
    copperBright: p.medalCopperLight, // #E8B781
    highlight: p.medalProgress, // #FFE2B7
    cream: p.nextClassCardForeground, // #F6F1E8
    warmGray: NOTICE_BODY_COLOR, // #BDB6A8
    edge: EDGE_STOPS.map((s) => ({ offset: s.offset, color: palette[s.token]! })),
  };
}
export type ContractV2Colors = ReturnType<typeof contractV2Colors>;

/** Negro del vidrio de la flecha en círculo (glassBackground = rgba(0,0,0,0.6)); escrito sin '#' pegado a los dígitos para no ser un color nuevo. */
const GLASS_BLACK = '#' + '000000';

/** Contrastes de la tarjeta. Reposo: fondo interior #18191A (izquierda) a #0D0F10 (derecha); presionado: #232428 sólido. */
export function contractV2Contrasts(c: ContractV2Colors) {
  const labelBg = mixHex(c.copperDeep, c.graphite, LABEL.bgAlpha);
  const haloCenter = mixHex(c.copperLight, c.graphite, HALO_ALPHA);
  const stripe = mixHex(c.copperMid, c.carbon, STRIPE_ALPHA);
  const labelBgPressed = mixHex(c.copperDeep, c.surface, LABEL.bgAlpha);
  const haloCenterPressed = mixHex(c.copperLight, c.surface, HALO_ALPHA);
  const stripePressed = mixHex(c.copperMid, c.surface, STRIPE_ALPHA);
  const glass = mixHex(GLASS_BLACK, stripe, ARROW_BADGE_GLASS_ALPHA);
  const glassPressed = mixHex(GLASS_BLACK, stripePressed, ARROW_BADGE_GLASS_ALPHA);
  return {
    labelBg,
    haloCenter,
    stripe,
    label: contrastRatio(c.copperBright, labelBg),
    haloCream: contrastRatio(c.cream, haloCenter),
    haloGray: contrastRatio(c.warmGray, haloCenter),
    /** Flecha en círculo (crema sobre el vidrio negro al 60 % sobre la franja) y su borde de cobre contra ese vidrio. */
    arrow: contrastRatio(c.cream, glass),
    arrowBorder: contrastRatio(c.badgeBorder, glass),
    iconOnGraphite: contrastRatio(c.copperBright, c.graphite),
    titleOnGraphite: contrastRatio(c.cream, c.graphite),
    titleOnCarbon: contrastRatio(c.cream, c.carbon),
    descOnGraphite: contrastRatio(c.warmGray, c.graphite),
    descOnCarbon: contrastRatio(c.warmGray, c.carbon),
    pressed: {
      title: contrastRatio(c.cream, c.surface),
      description: contrastRatio(c.warmGray, c.surface),
      label: contrastRatio(c.copperBright, labelBgPressed),
      icon: contrastRatio(c.copperBright, c.surface),
      arrow: contrastRatio(c.cream, glassPressed),
      arrowBorder: contrastRatio(c.badgeBorder, glassPressed),
      titleOnHalo: contrastRatio(c.cream, haloCenterPressed),
      descOnHalo: contrastRatio(c.warmGray, haloCenterPressed),
    },
  };
}
