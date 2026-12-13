/** Lógica pura del visor de fotos del detalle de una publicación. */

/** Label de cada foto del detalle (botón que abre el visor): "Ver foto 2 de 4". */
export function viewPhotoLabel(index: number, total: number): string {
  return `Ver foto ${index + 1} de ${total}`;
}

/** Tamaño de la foto completa (contain, sin recortes) dentro de un espacio máximo, conservando su proporción. Sin tamaño conocido devuelve el espacio entero. */
export function fitContain(photoW: number, photoH: number, maxW: number, maxH: number): { width: number; height: number } {
  if (!(photoW > 0) || !(photoH > 0) || !(maxW > 0) || !(maxH > 0)) return { width: Math.max(maxW, 0), height: Math.max(maxH, 0) };
  const scale = Math.min(maxW / photoW, maxH / photoH);
  return { width: Math.round(photoW * scale), height: Math.round(photoH * scale) };
}

// ── Zoom y paso entre fotos del visor (lógica pura, con pruebas) ─────────────────────────────────────────────────────────────────────────────
/**
 * clampScale, maxTranslate, clampTranslate y doubleTapTarget se llaman DENTRO de los gestos del visor, que corren en el hilo de la interfaz
 * (Reanimated): por eso llevan la directiva 'worklet' (sin ella, Reanimated falla con "Tried to synchronously call a Remote Function"). La lógica
 * es la misma y siguen funcionando en Node. Cualquier función nueva que se use dentro de un gesto o de useAnimatedStyle debe llevarla.
 */
export const MIN_SCALE = 1;
export const MAX_SCALE = 3;
export const DOUBLE_TAP_SCALE = 2;

/** Limita la escala entre 1× y 3×. */
export function clampScale(scale: number): number {
  'worklet';
  if (!(scale > MIN_SCALE)) return MIN_SCALE;
  return Math.min(scale, MAX_SCALE);
}

/** Cuánto se puede mover la foto agrandada en un eje: la mitad de lo que la foto agrandada se pasa del espacio; 0 si no se pasa. */
export function maxTranslate(fitted: number, container: number, scale: number): number {
  'worklet';
  return Math.max(0, (fitted * scale - container) / 2);
}

/** Limita un desplazamiento a ±max. */
export function clampTranslate(value: number, max: number): number {
  'worklet';
  return Math.max(-max, Math.min(max, value));
}

/**
 * Dos toques rápidos: alterna entre 1× y 2×. Al agrandar lo hace en el punto tocado (el punto queda donde está), medido desde el centro de la
 * foto; los desplazamientos quedan dentro de lo permitido. Al volver a 1× la foto vuelve al centro.
 */
export function doubleTapTarget(
  currentScale: number,
  tap: { x: number; y: number },
  fitted: { width: number; height: number },
  container: { width: number; height: number },
): { scale: number; tx: number; ty: number } {
  'worklet';
  if (currentScale > MIN_SCALE + 0.01) return { scale: MIN_SCALE, tx: 0, ty: 0 };
  const s = DOUBLE_TAP_SCALE;
  const px = tap.x - container.width / 2;
  const py = tap.y - container.height / 2;
  return {
    scale: s,
    tx: clampTranslate(px * (1 - s), maxTranslate(fitted.width, container.width, s)) + 0,
    ty: clampTranslate(py * (1 - s), maxTranslate(fitted.height, container.height, s)) + 0,
  };
}

/** Foto siguiente (+1) o anterior (-1); null si no hay (no da la vuelta). */
export function stepIndex(index: number, total: number, dir: 1 | -1): number | null {
  const next = index + dir;
  return next >= 0 && next < total ? next : null;
}

/** Indicador de posición: "2 / 4". */
export function positionText(index: number, total: number): string {
  return `${index + 1} / ${total}`;
}

/** Label del indicador y del visor para el lector de pantalla: "Foto 2 de 4". */
export function positionLabel(index: number, total: number): string {
  return `Foto ${index + 1} de ${total}`;
}
