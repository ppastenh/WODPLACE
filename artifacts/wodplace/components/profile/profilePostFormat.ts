import { extraPhotosA11y } from './photoMosaicLayout';
import type { ProfilePostItem } from './groupProfilePosts';

/** Textos de "Mis publicaciones" estilo diario (puro, con pruebas). Todo en HORA DE CHILE y 24 h. */
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

type Parts = { year: number; month: number; day: number; hour: number; minute: number };

const chileFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Santiago',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

function chileParts(date: Date): Parts | null {
  if (Number.isNaN(date.getTime())) return null;
  const parts = chileFormat.formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour') % 24, minute: get('minute') };
}

const two = (n: number) => String(n).padStart(2, '0');
const sameDay = (a: Parts, b: Parts) => a.year === b.year && a.month === b.month && a.day === b.day;

/** "DICIEMBRE 2026" (separador de mes). */
export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month - 1].toUpperCase()} ${year}`;
}

/** "28 de noviembre" (con el año si no es el actual: "28 de noviembre de 2025"); "" si la fecha no es válida. */
export function longDate(iso: string, now: Date = new Date()): string {
  const p = chileParts(new Date(iso));
  const n = chileParts(now);
  if (!p || !n) return '';
  return `${p.day} de ${MONTHS[p.month - 1]}${p.year === n.year ? '' : ` de ${p.year}`}`;
}

/** Fecha de la tarjeta: "Hoy, 21:30" si es de hoy (en Chile) o "28 de noviembre". */
export function formatPostDate(iso: string, now: Date = new Date()): string {
  const p = chileParts(new Date(iso));
  const n = chileParts(now);
  if (!p || !n) return '';
  if (sameDay(p, n)) return `Hoy, ${two(p.hour)}:${two(p.minute)}`;
  return longDate(iso, now);
}

/** Primeras palabras del texto para el lector de pantalla ("Foto" si no hay texto). */
export function firstWords(body: string, count = 6): string {
  const words = body.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'Foto';
  return words.slice(0, count).join(' ') + (words.length > count ? '…' : '');
}

/** "Publicación del 28 de noviembre. Qué buena clase…" / "Publicación de hoy. Foto." */
export function postA11yLabel(post: ProfilePostItem, now: Date = new Date()): string {
  const p = chileParts(new Date(post.createdAt));
  const n = chileParts(now);
  const when = p && n && sameDay(p, n) ? 'de hoy' : `del ${longDate(post.createdAt, now)}`;
  return `Publicación ${when}. ${firstWords(post.body)}.${extraPhotosA11y(post.extraPhotos)}`;
}

/** Encabezado: "1 publicación" / "N publicaciones". */
export function postsCountLabel(total: number): string {
  return `${total} ${total === 1 ? 'publicación' : 'publicaciones'}`;
}

/** "PRIMERA PUBLICACIÓN · 14 DE MARZO DE 2026" (siempre con el año). */
export function firstPostLabel(iso: string): string {
  const p = chileParts(new Date(iso));
  if (!p) return 'PRIMERA PUBLICACIÓN';
  // Espacios duros dentro de la fecha: si no cabe en una línea, el corte cae en el "·" y la fecha no se parte.
  const NB = ' ';
  return `PRIMERA PUBLICACIÓN · ${[p.day, 'DE', MONTHS[p.month - 1].toUpperCase(), 'DE', p.year].join(NB)}`;
}

/** Frase del cierre del diario: en mi perfil "mi historia", en el de otra persona "su historia". */
export function journalEndStory(isOwnProfile: boolean): string {
  return isOwnProfile ? 'Aquí comienza mi historia…' : 'Aquí comienza su historia…';
}
