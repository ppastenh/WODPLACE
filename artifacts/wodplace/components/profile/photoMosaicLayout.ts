/**
 * Mosaico de fotos del detalle de una publicación (hasta 4). Lógica pura: dice cuántas filas hay, cuántas fotos lleva cada una y la proporción
 * (ancho / alto) que se reserva a cada foto mientras carga.
 *  - 2 fotos: una fila de dos cuadradas.
 *  - 3 fotos: dos cuadradas arriba y la tercera ancha abajo (2:1).
 *  - 4 fotos: cuadrícula de 2 × 2.
 * Con 1 foto el detalle mantiene la foto grande de siempre (no usa el mosaico). Más de 4 se recortan a 4.
 */
export const MOSAIC_MAX_PHOTOS = 4;
export const MOSAIC_GAP = 4;
export const MOSAIC_RADIUS = 12;
export const MOSAIC_INNER_RADIUS = 4;

export type MosaicRow = { photos: number[]; aspectRatio: number };

export function mosaicRows(count: number): MosaicRow[] {
  const n = Math.min(Math.max(Math.floor(count), 0), MOSAIC_MAX_PHOTOS);
  if (n < 2) return [];
  if (n === 2) return [{ photos: [0, 1], aspectRatio: 1 }];
  if (n === 3) return [{ photos: [0, 1], aspectRatio: 1 }, { photos: [2], aspectRatio: 2 }];
  return [{ photos: [0, 1], aspectRatio: 1 }, { photos: [2, 3], aspectRatio: 1 }];
}

/**
 * Radios de la foto `index` según su lugar: 12 en las esquinas EXTERIORES del mosaico y 4 en las interiores.
 * Devuelve [arribaIzq, arribaDer, abajoDer, abajoIzq].
 */
export function mosaicCorners(count: number, index: number): [number, number, number, number] {
  const rows = mosaicRows(count);
  const o = MOSAIC_RADIUS;
  const i = MOSAIC_INNER_RADIUS;
  const r = rows.findIndex((row) => row.photos.includes(index));
  if (r < 0) return [i, i, i, i];
  const row = rows[r];
  const col = row.photos.indexOf(index);
  const top = r === 0;
  const bottom = r === rows.length - 1;
  const left = col === 0;
  const right = col === row.photos.length - 1;
  return [top && left ? o : i, top && right ? o : i, bottom && right ? o : i, bottom && left ? o : i];
}

/** Marca de fotos extra de la tarjeta de la lista: "+N" (N = fotos además de la primera); null si no hay extra. */
export function extraPhotosBadge(extra: number | undefined): string | null {
  return extra && extra > 0 ? `+${extra}` : null;
}

/** Texto agregado al label de la tarjeta: " y 2 fotos más" / " y 1 foto más"; vacío si no hay extra. */
export function extraPhotosA11y(extra: number | undefined): string {
  if (!extra || extra <= 0) return '';
  return ` y ${extra} ${extra === 1 ? 'foto más' : 'fotos más'}`;
}
