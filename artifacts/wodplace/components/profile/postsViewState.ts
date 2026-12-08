/**
 * REGLA DE ESTADOS de "Mis publicaciones" (rediseño, pedido 3). Función PURA con pruebas; se conecta a la pantalla en el pedido 4.
 * REEMPLAZA a `shouldShowEmptyState` del pedido 2 (una sola regla, no dos).
 *
 * Entrada: cuántas publicaciones hay ya cargadas, si hay más páginas, si está cargando (primera carga o recarga), si está cargando la
 * página siguiente y si la última petición falló.
 * Salida:
 *  - `screen`: 'loading' (esqueletos) | 'error' (pantalla de error) | 'empty' (pedido 2) | 'list' (la grilla del diario).
 *  - `footer`: lo que va al final de la grilla: 'loading-more' (indicador) | 'error' (aviso con "Reintentar") | 'end' (cierre "Aquí comienza
 *    mi historia…") | 'none'.
 *  - `holdLonePhoto`: si `groupProfilePosts` puede esconder la última foto que quedaría sola (solo mientras hay más páginas por llegar y
 *    no hay error: si la página siguiente falla no puede quedar escondida).
 */
export type PostsViewInput = {
  /** Publicaciones ya cargadas (0 = ninguna). */
  count: number;
  /** Quedan más páginas por pedir. */
  hasMore: boolean;
  /** Primera carga o recarga en curso. */
  isLoading: boolean;
  /** Cargando la página siguiente. */
  isLoadingMore: boolean;
  /** La última petición falló. */
  hasError: boolean;
};

export type PostsScreen = 'loading' | 'error' | 'empty' | 'list';
export type PostsFooter = 'none' | 'loading-more' | 'error' | 'end';
export type PostsViewState = { screen: PostsScreen; footer: PostsFooter; holdLonePhoto: boolean };

export function getPostsViewState(s: PostsViewInput): PostsViewState {
  if (s.count === 0) {
    // Sin datos: cargando manda sobre el error (al reintentar se vuelven a ver los esqueletos). El vacío NUNCA aparece con error.
    if (s.isLoading) return { screen: 'loading', footer: 'none', holdLonePhoto: false };
    if (s.hasError) return { screen: 'error', footer: 'none', holdLonePhoto: false };
    return { screen: 'empty', footer: 'none', holdLonePhoto: false };
  }
  // Con publicaciones: la grilla siempre se queda (un error nunca la reemplaza por la pantalla de error).
  let footer: PostsFooter = 'none';
  if (s.isLoadingMore) footer = 'loading-more';
  else if (s.hasError) footer = 'error';
  else if (!s.hasMore && !s.isLoading) footer = 'end';
  return { screen: 'list', footer, holdLonePhoto: s.hasMore && !s.hasError };
}
