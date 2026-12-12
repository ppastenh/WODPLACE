/**
 * ¿El usuario está cerca del final de la lista? Función PURA (Perfil, "Mis publicaciones"): se usa para pedir la página siguiente antes de
 * que llegue al fondo. También sirve cuando el contenido es más corto que la pantalla (no hay scroll y igual hay que pedir más).
 */
export function isNearEnd(m: { offsetY: number; viewportHeight: number; contentHeight: number }, threshold = 600): boolean {
  if (m.viewportHeight <= 0 || m.contentHeight <= 0) return false;
  return m.offsetY + m.viewportHeight >= m.contentHeight - threshold;
}

/** Pedir la página siguiente solo si hay más, no se está cargando y no hay error (con error, el usuario decide con "Reintentar"). */
export function shouldFetchNextPage(s: { hasMore: boolean; isLoading: boolean; isLoadingMore: boolean; hasError: boolean; nearEnd: boolean }): boolean {
  return s.nearEnd && s.hasMore && !s.isLoading && !s.isLoadingMore && !s.hasError;
}
