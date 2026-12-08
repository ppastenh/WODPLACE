/**
 * Ilustración del estado vacío de "Mis publicaciones" (diseño propio para WODPLACE, creado en el chat de diseño; ver CREDITOS-IMAGENES.md).
 * Origen: `assets/images/home/referencias-diseno/ilustracion-vacio.svg` (carpeta que Git ignora). Aquí van COPIADOS TAL CUAL sus
 * coordenadas, colores, grosores y rotaciones, como datos para react-native-svg. Lienzo de 160 × 120.
 * Los colores del dibujo son parte de la ilustración (no son tokens de la paleta de la app).
 */
export type IllustrationShape =
  | { k: 'circle'; cx: number; cy: number; r: number; fill?: string; stroke?: string; strokeWidth?: number }
  | { k: 'rect'; x: number; y: number; width: number; height: number; rx: number; fill?: string; stroke?: string; strokeWidth?: number }
  | { k: 'path'; d: string; fill?: string; stroke?: string; strokeWidth?: number; linecap?: 'round'; linejoin?: 'round' }
  | { k: 'g'; transform?: string; fill?: string; stroke?: string; strokeWidth?: number; linecap?: 'round'; linejoin?: 'round'; children: IllustrationShape[] };

export const EMPTY_ILLUSTRATION_WIDTH = 160;
export const EMPTY_ILLUSTRATION_HEIGHT = 120;

export const EMPTY_ILLUSTRATION: IllustrationShape[] = [
  { k: 'circle', cx: 80, cy: 62, r: 50, fill: '#E9DCC8' },
  // Tarjeta de foto (crema, girada -8°)
  {
    k: 'g',
    transform: 'rotate(-8 60 60)',
    children: [
      { k: 'rect', x: 30, y: 32, width: 58, height: 56, rx: 8, fill: '#F6F1E8', stroke: '#B98250', strokeWidth: 1.5 },
      { k: 'rect', x: 37, y: 39, width: 44, height: 30, rx: 4, fill: '#ECE0CC' },
      { k: 'circle', cx: 47, cy: 48, r: 3.5, fill: 'none', stroke: '#B98250', strokeWidth: 1.4 },
      { k: 'path', d: 'M38 68l13-12 9 8 7-6 13 10', fill: 'none', stroke: '#B98250', strokeWidth: 1.4, linejoin: 'round', linecap: 'round' },
      { k: 'path', d: 'M37 77h28M37 82h18', stroke: '#C79A6B', strokeWidth: 1.6, linecap: 'round' },
    ],
  },
  // Tarjeta de texto (grafito, girada 7°)
  {
    k: 'g',
    transform: 'rotate(7 104 66)',
    children: [
      { k: 'rect', x: 76, y: 40, width: 58, height: 52, rx: 8, fill: '#18191A' },
      { k: 'path', d: 'M84 52h36M84 59h42M84 66h28', stroke: '#F6F1E8', strokeWidth: 2, linecap: 'round' },
      { k: 'path', d: 'M88 80.5c-1.6-1.4-3.4-2.7-3.4-4.3a1.9 1.9 0 0 1 3.4-1.1 1.9 1.9 0 0 1 3.4 1.1c0 1.6-1.8 2.9-3.4 4.3z', fill: 'none', stroke: '#C79A6B', strokeWidth: 1.3, linejoin: 'round' },
      { k: 'path', d: 'M97 75h8a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-5l-3 2.5V77a2 2 0 0 1 0-2z', fill: 'none', stroke: '#C79A6B', strokeWidth: 1.3, linejoin: 'round' },
    ],
  },
  // Brote (el mismo del cierre del diario)
  {
    k: 'g',
    transform: 'translate(118 8) scale(1.1)',
    fill: 'none',
    stroke: '#B98250',
    strokeWidth: 1.6,
    linecap: 'round',
    linejoin: 'round',
    children: [
      { k: 'path', d: 'M12 21v-9' },
      { k: 'path', d: 'M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z' },
    ],
  },
  // Detalles
  {
    k: 'g',
    stroke: '#C79A6B',
    strokeWidth: 1.4,
    linecap: 'round',
    children: [
      { k: 'path', d: 'M22 30v6M19 33h6' },
      { k: 'path', d: 'M144 96v5M141.5 98.5h5' },
    ],
  },
  { k: 'circle', cx: 30, cy: 100, r: 2, fill: '#C79A6B' },
];
