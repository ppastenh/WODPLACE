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
