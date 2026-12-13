/**
 * Lógica de carga de las listas paginadas de publicaciones (`usePaginatedFeed` en social.ts), sacada a una función PURA para poder
 * probarla sin React: recibe cómo pedir una página y los "setters" del hook, y hace exactamente lo que hacía el hook, más dos avisos de error.
 *  - `isError`: falló la carga INICIAL (o una recarga).
 *  - `isNextPageError`: falló la PÁGINA SIGUIENTE.
 * Se prenden en el `catch` y se apagan al volver a intentar (recargar o pedir otra página) y al tener éxito.
 * Comportamiento anterior, intacto por defecto: si falla la carga inicial/recarga la lista se vacía. Con `keepPostsOnError` (opcional, lo
 * usa el Perfil) la lista ya cargada NO se toca al fallar una recarga.
 */
export type FeedPage<T> = { posts: T[]; nextCursor: string | null; hasMore: boolean };

export type FeedSetters<T> = {
  setPosts: (update: (prev: T[]) => T[]) => void;
  setIsLoading: (v: boolean) => void;
  setIsFetchingNextPage: (v: boolean) => void;
  setNextCursor: (v: string | null) => void;
  setHasMore: (v: boolean) => void;
  setIsError: (v: boolean) => void;
  setIsNextPageError: (v: boolean) => void;
};

export async function loadFeedPage<T>(
  fetchPage: (cursor?: string) => Promise<FeedPage<T>>,
  cursor: string | undefined,
  s: FeedSetters<T>,
  options: { keepPostsOnError?: boolean } = {},
): Promise<void> {
  if (cursor) {
    s.setIsFetchingNextPage(true);
    s.setIsNextPageError(false);
  } else {
    s.setIsLoading(true);
    s.setIsError(false);
    s.setIsNextPageError(false);
  }
  try {
    const data = await fetchPage(cursor);
    s.setPosts((prev) => (cursor ? [...prev, ...data.posts] : data.posts));
    s.setNextCursor(data.nextCursor);
    s.setHasMore(data.hasMore);
  } catch {
    if (cursor) s.setIsNextPageError(true);
    else {
      s.setIsError(true);
      if (!options.keepPostsOnError) s.setPosts(() => []);
    }
  } finally {
    s.setIsLoading(false);
    s.setIsFetchingNextPage(false);
  }
}

/** Máximo de páginas que un refresco en silencio vuelve a pedir (cubre 75 publicaciones ya cargadas). */
export const SILENT_REFRESH_MAX_PAGES = 5;

/**
 * Refresco EN SILENCIO de lo ya cargado (Comunidad al volver a la pantalla): vuelve a pedir las primeras páginas (tantas como cubren lo
 * cargado, con tope) y SOLO actualiza en su lugar las publicaciones que ya están en la lista (reacciones, comentarios, texto). No agrega,
 * no quita ni reordena nada, no toca el cursor ni los indicadores de carga/error: sin esqueletos, sin saltos de scroll y sin duplicados.
 * Si algo falla se ignora (la lista queda como estaba).
 */
export async function silentRefreshLoaded<T extends { id: string }>(
  fetchPage: (cursor?: string) => Promise<FeedPage<T>>,
  loadedCount: number,
  pageSize: number,
  setPosts: (update: (prev: T[]) => T[]) => void,
  maxPages: number = SILENT_REFRESH_MAX_PAGES,
): Promise<void> {
  if (loadedCount <= 0) return;
  const pages = Math.min(maxPages, Math.max(1, Math.ceil(loadedCount / pageSize)));
  const fresh = new Map<string, T>();
  try {
    let cursor: string | undefined;
    for (let i = 0; i < pages; i++) {
      const data = await fetchPage(cursor);
      for (const p of data.posts) fresh.set(p.id, p);
      if (!data.hasMore || !data.nextCursor) break;
      cursor = data.nextCursor;
    }
  } catch {
    return;
  }
  setPosts((prev) => prev.map((p) => fresh.get(p.id) ?? p));
}
