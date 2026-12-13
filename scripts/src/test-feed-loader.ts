/**
 * Pruebas de la carga de listas paginadas de publicaciones (lib/api-client-react/src/feedLoader.ts): avisos de error `isError` /
 * `isNextPageError`, reintento, y que el comportamiento anterior (el de Comunidad y member/[id]) no cambia.
 * Uso: pnpm --filter @workspace/scripts test:feed-loader
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { loadFeedPage, silentRefreshLoaded, type FeedPage, type FeedSetters } from '../../lib/api-client-react/src/feedLoader';

type SocialPost = { id: string; body: string };
const post = (id: string): SocialPost => ({ id, body: id });
const page = (ids: string[], nextCursor: string | null, hasMore: boolean): FeedPage<SocialPost> => ({ posts: ids.map(post), nextCursor, hasMore });

/** Estado falso del hook + sus "setters" (registran lo que el hook guardaría). */
function fake(initial: Partial<{ posts: SocialPost[]; hasMore: boolean }> = {}): { st: { posts: SocialPost[]; isLoading: boolean; isFetchingNextPage: boolean; nextCursor: string | null; hasMore: boolean; isError: boolean; isNextPageError: boolean }; s: FeedSetters<SocialPost> } {
  const st = { posts: initial.posts ?? ([] as SocialPost[]), isLoading: true, isFetchingNextPage: false, nextCursor: null as string | null, hasMore: initial.hasMore ?? true, isError: false, isNextPageError: false };
  const s: FeedSetters<SocialPost> = {
    setPosts: (u) => { st.posts = u(st.posts); },
    setIsLoading: (v) => { st.isLoading = v; },
    setIsFetchingNextPage: (v) => { st.isFetchingNextPage = v; },
    setNextCursor: (v) => { st.nextCursor = v; },
    setHasMore: (v) => { st.hasMore = v; },
    setIsError: (v) => { st.isError = v; },
    setIsNextPageError: (v) => { st.isNextPageError = v; },
  };
  return { st, s };
}
const ok = (p: FeedPage<SocialPost>) => async () => p;
const fail = async () => { throw new Error('sin conexión'); };
const ids = (xs: SocialPost[]) => xs.map((p) => p.id);

describe('feedLoader: carga y avisos de error', () => {
  it('carga inicial con éxito: lista, cursor y hasMore; sin errores', async () => {
    const { st, s } = fake();
    await loadFeedPage(ok(page(['a', 'b'], 'c1', true)), undefined, s);
    assert.deepEqual(ids(st.posts), ['a', 'b']);
    assert.deepEqual([st.nextCursor, st.hasMore, st.isLoading, st.isError, st.isNextPageError], ['c1', true, false, false, false]);
  });
  it('error en la carga inicial: isError prendido, isLoading apagado, sin error de página siguiente', async () => {
    const { st, s } = fake();
    await loadFeedPage(fail, undefined, s);
    assert.deepEqual([st.isError, st.isNextPageError, st.isLoading, st.isFetchingNextPage], [true, false, false, false]);
    assert.deepEqual(st.posts, []);
  });
  it('error en la página siguiente: isNextPageError prendido, isError apagado y la lista ya cargada NO se toca', async () => {
    const { st, s } = fake();
    await loadFeedPage(ok(page(['a', 'b'], 'c1', true)), undefined, s);
    await loadFeedPage(fail, 'c1', s);
    assert.deepEqual([st.isNextPageError, st.isError, st.isFetchingNextPage, st.hasMore, st.nextCursor], [true, false, false, true, 'c1']);
    assert.deepEqual(ids(st.posts), ['a', 'b']);
  });
  it('reintentar la página siguiente: se apaga al empezar y al tener éxito, y se suma la página', async () => {
    const { st, s } = fake();
    await loadFeedPage(ok(page(['a'], 'c1', true)), undefined, s);
    await loadFeedPage(fail, 'c1', s);
    let vistoAlEmpezar: boolean | null = null;
    await loadFeedPage(async () => { vistoAlEmpezar = st.isNextPageError; return page(['b'], null, false); }, 'c1', s);
    assert.equal(vistoAlEmpezar, false, 'se apaga al volver a intentar');
    assert.deepEqual([st.isNextPageError, st.hasMore], [false, false]);
    assert.deepEqual(ids(st.posts), ['a', 'b']);
  });
  it('reintentar la carga inicial: se apaga al empezar y al tener éxito', async () => {
    const { st, s } = fake();
    await loadFeedPage(fail, undefined, s);
    let vistoAlEmpezar: boolean | null = null;
    await loadFeedPage(async () => { vistoAlEmpezar = st.isError; return page(['a'], null, false); }, undefined, s);
    assert.equal(vistoAlEmpezar, false);
    assert.deepEqual([st.isError, st.isLoading], [false, false]);
    assert.deepEqual(ids(st.posts), ['a']);
  });
  it('refrescar (carga inicial) apaga también el error de página siguiente', async () => {
    const { st, s } = fake();
    await loadFeedPage(ok(page(['a'], 'c1', true)), undefined, s);
    await loadFeedPage(fail, 'c1', s);
    assert.equal(st.isNextPageError, true);
    await loadFeedPage(ok(page(['a'], 'c1', true)), undefined, s);
    assert.deepEqual([st.isNextPageError, st.isError], [false, false]);
  });
  it('mientras reintenta, isLoading / isFetchingNextPage están prendidos', async () => {
    const { st, s } = fake();
    let durante: boolean[] = [];
    await loadFeedPage(async () => { durante = [st.isLoading, st.isFetchingNextPage]; return page([], null, false); }, undefined, s);
    assert.deepEqual(durante, [true, false]);
    await loadFeedPage(async () => { durante = [st.isLoading, st.isFetchingNextPage]; return page([], null, false); }, 'x', s);
    assert.equal(durante[1], true);
  });
});

describe('feedLoader: los usuarios actuales del hook siguen igual', () => {
  it('por defecto, si falla la carga inicial/recarga la lista SE VACÍA (como antes)', async () => {
    const { st, s } = fake();
    await loadFeedPage(ok(page(['a', 'b'], 'c1', true)), undefined, s);
    await loadFeedPage(fail, undefined, s);
    assert.deepEqual(st.posts, []);
    assert.equal(st.isError, true);
  });
  it('con keepPostsOnError (solo el Perfil) la lista visible NO se toca al fallar una recarga; isError sí se prende', async () => {
    const { st, s } = fake();
    await loadFeedPage(ok(page(['a', 'b'], 'c1', true)), undefined, s, { keepPostsOnError: true });
    await loadFeedPage(fail, undefined, s, { keepPostsOnError: true });
    assert.deepEqual(ids(st.posts), ['a', 'b']);
    assert.equal(st.isError, true);
  });
  it('el hook sigue devolviendo todo lo de antes (y los dos avisos nuevos)', () => {
    const src = readFileSync(new URL('../../lib/api-client-react/src/social.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    assert.ok(src.includes('posts, isLoading, isFetchingNextPage, hasMore,\n    isError, isNextPageError,\n    fetchNextPage, refresh, silentRefresh, updatePost, removePost, prependPost,'));
    assert.ok(src.includes('useEffect(() => { load(undefined); }, [trigger]);'));
  });
  it('Comunidad y member/[id] llaman al hook igual que antes (sin la opción nueva)', () => {
    const rd = (p: string) => readFileSync(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8');
    assert.ok(rd('app/community.tsx').includes('useSocialFeed(user?.id)'));
    assert.ok(rd('app/member/[id].tsx').includes('useMyPosts(memberId, user?.id)'));
    const src = readFileSync(new URL('../../lib/api-client-react/src/social.ts', import.meta.url), 'utf8');
    assert.ok(/export function useSocialFeed\(userId\?: string\)/.test(src));
  });
  it('la consulta y el servidor no cambian: mismas direcciones y mismo límite', () => {
    const src = readFileSync(new URL('../../lib/api-client-react/src/social.ts', import.meta.url), 'utf8');
    assert.ok(src.includes('`/api/social/feed?${p}`') && src.includes('`/api/social/posts/mine?${p}`') && src.includes('limit: "15"'));
  });
});

describe('feedLoader: refresco en silencio al volver a Comunidad', () => {
  const rich = (id: string, n: number) => ({ id, body: id + ':' + n });
  it('actualiza en su lugar lo ya cargado (mismas posiciones, sin duplicados) y no agrega ni quita nada', async () => {
    const { st, s } = fake({ posts: [post('a'), post('b'), post('c')] });
    st.isLoading = false;
    const pages = [{ posts: [rich('z', 1), rich('a', 2), rich('b', 2)], nextCursor: 'k', hasMore: true }];
    await silentRefreshLoaded(async () => pages[0], 3, 15, s.setPosts);
    assert.deepEqual(ids(st.posts), ['a', 'b', 'c'], 'mismo orden y mismos elementos (z, nueva, no se agrega)');
    assert.deepEqual(st.posts.map((p) => p.body), ['a:2', 'b:2', 'c']);
    assert.equal(new Set(ids(st.posts)).size, st.posts.length, 'sin duplicados');
  });
  it('no toca cursor, hasMore ni los indicadores de carga/error', async () => {
    const { st, s } = fake({ posts: [post('a')], hasMore: true });
    st.isLoading = false; st.nextCursor = 'c9';
    await silentRefreshLoaded(ok(page(['a'], 'otro', false)), 1, 15, s.setPosts);
    assert.deepEqual([st.isLoading, st.isFetchingNextPage, st.isError, st.isNextPageError, st.nextCursor, st.hasMore], [false, false, false, false, 'c9', true]);
  });
  it('pide tantas páginas como cubren lo cargado (con tope) y sigue el cursor', async () => {
    const { st, s } = fake({ posts: Array.from({ length: 31 }, (_, i) => post('p' + i)) });
    const pedidos: (string | undefined)[] = [];
    await silentRefreshLoaded(async (c) => { pedidos.push(c); return page(['p0'], 'sig' + pedidos.length, true); }, 31, 15, s.setPosts);
    assert.deepEqual(pedidos, [undefined, 'sig1', 'sig2'], '31 publicaciones = 3 páginas');
    pedidos.length = 0;
    await silentRefreshLoaded(async (c) => { pedidos.push(c); return page([], 'x', true); }, 500, 15, s.setPosts);
    assert.equal(pedidos.length, 5, 'tope de 5 páginas');
    assert.equal(st.posts.length, 31);
  });
  it('si el servidor falla, la lista queda exactamente como estaba; sin lista cargada no pide nada', async () => {
    const { st, s } = fake({ posts: [post('a'), post('b')] });
    await silentRefreshLoaded(fail, 2, 15, s.setPosts);
    assert.deepEqual(ids(st.posts), ['a', 'b']);
    let llamadas = 0;
    await silentRefreshLoaded(async () => { llamadas++; return page([], null, false); }, 0, 15, s.setPosts);
    assert.equal(llamadas, 0);
  });
  it('el hook lo ofrece como silentRefresh y no corre si ya hay una carga en curso', () => {
    const src = readFileSync(new URL('../../lib/api-client-react/src/social.ts', import.meta.url), 'utf8');
    assert.ok(src.includes('silentRefresh,') && src.includes('if (busyRef.current) return;'));
    assert.ok(src.includes('busyRef.current = isLoading || isFetchingNextPage;'));
  });
});
