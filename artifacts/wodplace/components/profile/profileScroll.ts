/**
 * Reglas de scroll de Perfil (rediseño). Funciones PURAS con pruebas.
 *  - El selector pasa a su versión compacta al bajar más de COMPACT_ENTER dp y vuelve a la de texto al subir de COMPACT_EXIT dp
 *    (dos umbrales distintos para que no parpadee justo en el borde).
 *  - El botón "Volver arriba" aparece al bajar más de una pantalla (alto visible de la lista) y desaparece al llegar arriba
 *    (con un margen de BACK_TO_TOP_EXIT dp para no dejarlo colgado a un pixel del inicio).
 */
export const COMPACT_ENTER = 40;
export const COMPACT_EXIT = 10;
export const BACK_TO_TOP_EXIT = 10;

export function nextCompact(prev: boolean, offsetY: number): boolean {
  if (prev) return offsetY > COMPACT_EXIT;
  return offsetY > COMPACT_ENTER;
}

export function nextShowBackToTop(prev: boolean, offsetY: number, viewportHeight: number): boolean {
  if (offsetY <= BACK_TO_TOP_EXIT) return false;
  if (viewportHeight <= 0) return prev;
  return prev || offsetY > viewportHeight;
}
