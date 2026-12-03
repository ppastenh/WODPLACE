/**
 * Datos de los dos dibujos decorativos de los cumpleaños V3: GLOBOS (96 x 72) y TORTA (64 x 56). Diseño propio, dibujado para WODPLACE en el chat de diseño (no es de terceros; no requiere licencia).
 * Son los mismos trazos, coordenadas y colores de los SVG de origen, copiados tal cual a datos (como laurelData.ts): estos datos NO dependen de ningún archivo externo (los SVG y PNG de origen no se versionan).
 */

export const GLOBOS_VIEWBOX = { w: 96, h: 72 } as const;

export const GLOBOS_DATA = {
  gradient: {
    id: 'bdayV3BalloonGrad',
    cx: '35%',
    cy: '30%',
    r: '75%',
    stops: [
      { offset: 0, color: '#F3D3AA' },
      { offset: 0.45, color: '#C79A6B' },
      { offset: 1, color: '#6B4122' },
    ],
  },
  /** Hilos: trazo #C79A6B al 55 %, 0,8 dp, puntas redondeadas. */
  threads: {
    stroke: '#C79A6B',
    strokeOpacity: 0.55,
    strokeWidth: 0.8,
    paths: ['M40 40 C 42 52, 36 60, 44 72', 'M64 30 C 60 46, 68 58, 60 72', 'M82 44 C 80 56, 86 62, 80 72'],
  },
  /** Globos: elipse con el degradado radial + nudo. */
  balloons: [
    { ellipse: { cx: 40, cy: 27, rx: 11, ry: 13.5 }, knot: 'M38 40 l2 -2.5 l2 2.5 z' },
    { ellipse: { cx: 64, cy: 16, rx: 12.5, ry: 15 }, knot: 'M62 31 l2 -2.5 l2 2.5 z' },
    { ellipse: { cx: 82, cy: 33, rx: 9.5, ry: 11.5 }, knot: 'M80 44.5 l2 -2.5 l2 2.5 z' },
  ],
  /** Brillos: blanco al 35 %, cada uno girado -20° sobre su centro. */
  shines: {
    fill: '#FFFFFF',
    fillOpacity: 0.35,
    items: [
      { cx: 35.5, cy: 21, rx: 2.6, ry: 4.2, rot: -20 },
      { cx: 59, cy: 9, rx: 3, ry: 4.8, rot: -20 },
      { cx: 78.5, cy: 28, rx: 2.2, ry: 3.6, rot: -20 },
    ],
  },
  /** Destellos: #E2B887 al 80 % (3 puntos y una estrella de 4 puntas). */
  sparkles: {
    fill: '#E2B887',
    fillOpacity: 0.8,
    circles: [
      { cx: 20, cy: 14, r: 1 },
      { cx: 26, cy: 50, r: 0.8 },
      { cx: 90, cy: 10, r: 0.9 },
    ],
    star: 'M50 52 l1 2.5 l2.5 1 l-2.5 1 l-1 2.5 l-1 -2.5 l-2.5 -1 l2.5 -1 z',
  },
} as const;

/**
 * Los tres dibujos de la lista "Próximos cumpleaños" (pedido 57): BANDERÍN (40 x 56), TORTA del banderín (viewBox 52 x 60, se dibuja a 26 x 30 dp) y DESTELLOS de la esquina (52 x 60). Diseño propio, copiados tal cual
 * (coordenadas, colores, grosores, opacidades y degradado) de los SVG de origen. La torta grande de la esquina de la versión anterior ya no se usa y sus datos se retiraron.
 */
export const BANDERIN_VIEWBOX = { w: 40, h: 56 } as const;
export const BANDERIN_DATA = {
  gradient: {
    id: 'bdayV3FlagGrad',
    x1: '0',
    y1: '0',
    x2: '0',
    y2: '1',
    stops: [
      { offset: 0, color: '#A86C3C' },
      { offset: 1, color: '#754522' },
    ],
  },
  /** Rectángulo con corte en V abajo (la punta del corte a 48 dp). */
  path: 'M0 0H40V56L20 48L0 56Z',
} as const;

export const TORTA_BANDERIN_VIEWBOX = { w: 52, h: 60 } as const;
/** Torta de línea en crema #F6F1E8 con trazo de 2,4 (velas y llamas incluidas) y cuatro destellos de 4 puntas rellenos. */
export const TORTA_BANDERIN_DATA = {
  stroke: '#F6F1E8',
  strokeWidth: 2.4,
  lines: [
    'M6 57h40',
    'M9 57V42c0-1.7 1.3-3 3-3h28c1.7 0 3 1.3 3 3v15',
    'M9 47c3.5 2.5 7 2.5 10.5 0s7-2.5 10.5 0 7 2.5 10.5 0 2.5-1 2.5-1',
    'M14 39v-7c0-1.4 1.1-2.5 2.5-2.5h19c1.4 0 2.5 1.1 2.5 2.5v7',
    'M14 34c2.6 1.8 5.2 1.8 7.8 0s5.2-1.8 7.8 0 5.2 1.8 7.8 0',
    'M20 29.5V20M26 29.5V18M32 29.5V20',
    'M20 16.5c-1.4-1.6 0-3.6 0-3.6s1.4 2 0 3.6zM26 14.5c-1.5-1.7 0-3.9 0-3.9s1.5 2.2 0 3.9zM32 16.5c-1.4-1.6 0-3.6 0-3.6s1.4 2 0 3.6z',
  ],
  sparkleFill: '#F6F1E8',
  sparkles: [
    'M42 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',
    'M48 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
    'M9 12l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
    'M36 9l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z',
  ],
} as const;

export const DESTELLOS_VIEWBOX = { w: 52, h: 60 } as const;
/** Cuatro destellos de 4 puntas en #B98250 al 45 %. */
export const DESTELLOS_DATA = {
  fill: '#B98250',
  fillOpacity: 0.45,
  paths: [
    'M42 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',
    'M48 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
    'M9 12l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
    'M36 9l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z',
  ],
} as const;

/**
 * TONO de los globos de fondo del cumpleaños propio (pedido 56, aprobado por Pía; el dibujo y las coordenadas no cambian): cobre más cálido y saturado que el del dibujo original (GLOBOS_DATA) y brillo blanco al 25 %.
 * Se eligió midiendo el contraste REAL (píxeles) bajo el texto y el ícono de regalo: ver BALLOONS_OPACITY en birthdayV3Spec.ts.
 */
export const GLOBOS_TONO = {
  stops: ['#F0B97A', '#E0995A', '#C9783A'],
  shineOpacity: 0.25,
} as const;
