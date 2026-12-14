/**
 * Agrupación de "Mis publicaciones" del perfil, estilo DIARIO (rediseño, pedido 1 v2, 2026-12). Lógica PURA: decide qué filas se dibujan; no
 * dibuja nada, no pide nada y no conoce la API (la pantalla le pasa publicaciones ya convertidas con `toProfilePostItem`).
 *
 * Recibe las publicaciones YA ordenadas de la más nueva a la más antigua y `reachedEnd` (= !hasMore: ya no hay más páginas). No las reordena
 * ni toca el arreglo original.
 *  1. Separa por MES (año + mes) en HORA DE CHILE (America/Santiago), no UTC: cada mes abre con una fila "month-header" y las filas nunca mezclan meses.
 *  2. Dentro de un mes: solo texto → "text-full"; foto cuya SIGUIENTE (del mismo mes) también es foto → "media-pair" (avanza dos); foto con la
 *     siguiente de texto, de otro mes o inexistente → "media-full". Que una foto tenga texto NO impide el par.
 *  3. Si `reachedEnd` es falso y la ÚLTIMA publicación es una foto que quedaría sola como "media-full", NO se muestra todavía: al llegar la
 *     página siguiente podría emparejarse y la tarjeta saltaría de completa a par. Si esa foto abría un mes, tampoco se dibuja su encabezado.
 *  4. Al final, SOLO con `reachedEnd`: fila "journal-end" con la fecha de la publicación más antigua.
 * Las keys salen del id de la publicación (o del mes), nunca del índice.
 * `options.holdLonePhoto` (por defecto `!reachedEnd`) permite desactivar la retención del punto 3: si la página siguiente FALLA, la foto final
 * debe mostrarse aunque `reachedEnd` sea falso (la decide `getPostsViewState`).
 */
export type ProfilePostItem = {
  id: string;
  /** ISO 8601 (createdAt de la publicación). */
  createdAt: string;
  /** Texto de la publicación; vacío si solo tiene foto. */
  body: string;
  /** Primera foto (una publicación puede tener hasta 4; solo se muestra la primera). null = solo texto. Un número es un archivo local (solo los ejemplos de desarrollo). */
  imageUri: string | number | null;
  /** Fotos ADEMÁS de la primera (0 o ausente = una sola). La tarjeta lo muestra como "+N". */
  extraPhotos?: number;
  /** Reacción destacada (un emoji, sin cantidad) o null/ausente si no hay reacciones. */
  topReaction?: string | null;
};

export type ProfilePostRow =
  | { kind: 'month-header'; key: string; year: number; month: number }
  | { kind: 'text-full'; key: string; post: ProfilePostItem }
  | { kind: 'media-pair'; key: string; posts: readonly [ProfilePostItem, ProfilePostItem] }
  | { kind: 'media-full'; key: string; post: ProfilePostItem }
  | { kind: 'journal-end'; key: string; oldestCreatedAt: string };

export const hasPhoto = (post: ProfilePostItem): boolean => post.imageUri !== null && post.imageUri !== '';

const chileMonthFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', year: 'numeric', month: 'numeric' });

/** Año y mes (1 a 12) de una fecha ISO, en hora de Chile. null si la fecha no es válida. */
export function chileYearMonth(iso: string): { year: number; month: number } | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const parts = chileMonthFormat.formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get('year'), month: get('month') };
}

const monthKey = (iso: string): string => {
  const ym = chileYearMonth(iso);
  return ym ? `${ym.year}-${String(ym.month).padStart(2, '0')}` : 'sin-fecha';
};

export function groupProfilePosts(posts: readonly ProfilePostItem[], reachedEnd: boolean, options: { holdLonePhoto?: boolean } = {}): ProfilePostRow[] {
  const holdLonePhoto = options.holdLonePhoto ?? !reachedEnd;
  const rows: ProfilePostRow[] = [];
  let currentMonth: string | null = null;
  const openMonth = (post: ProfilePostItem) => {
    const mk = monthKey(post.createdAt);
    if (mk === currentMonth) return;
    currentMonth = mk;
    const ym = chileYearMonth(post.createdAt);
    rows.push({ kind: 'month-header', key: `month-${mk}`, year: ym?.year ?? 0, month: ym?.month ?? 0 });
  };

  let i = 0;
  while (i < posts.length) {
    const post = posts[i];
    if (!hasPhoto(post)) {
      openMonth(post);
      rows.push({ kind: 'text-full', key: post.id, post });
      i += 1;
      continue;
    }
    const next = posts[i + 1];
    if (next && hasPhoto(next) && monthKey(next.createdAt) === monthKey(post.createdAt)) {
      openMonth(post);
      rows.push({ kind: 'media-pair', key: `${post.id}+${next.id}`, posts: [post, next] });
      i += 2;
      continue;
    }
    if (!next && holdLonePhoto) break; // foto final que quedaría sola: se espera a la página siguiente
    openMonth(post);
    rows.push({ kind: 'media-full', key: post.id, post });
    i += 1;
  }

  if (reachedEnd && posts.length > 0) {
    rows.push({ kind: 'journal-end', key: 'journal-end', oldestCreatedAt: posts[posts.length - 1].createdAt });
  }
  return rows;
}
