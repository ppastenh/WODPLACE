/**
 * Recorte del texto de una publicación ("Leer más"). Lógica pura, con pruebas. Decide si el texto pasa del máximo de líneas usando, en este orden:
 *  1. `textLines`: las líneas reales que dibujó una copia invisible SIN límite (onTextLayout; lo más fiable en el teléfono).
 *  2. Los altos medidos (copia sin límite contra texto recortado), que es lo único disponible en la web.
 *  3. Si no hay ninguna medición (todavía no dibuja, o falló), un cálculo por largo: cada párrafo ocupa al menos ceil(largo / CHARS_PER_LINE) líneas,
 *     así una palabra o un enlace larguísimo sin espacios, o un texto con muchos saltos de línea, también cuentan.
 */
export const CHARS_PER_LINE = 38;

export function estimateLines(body: string, charsPerLine: number = CHARS_PER_LINE): number {
  const paragraphs = body.replace(/\r\n/g, '\n').split('\n');
  let lines = 0;
  for (const p of paragraphs) lines += Math.max(1, Math.ceil(p.length / charsPerLine));
  return lines;
}

export function needsReadMore(i: { body: string; maxLines: number; textLines?: number | null; fullH?: number; clampedH?: number }): boolean {
  if (typeof i.textLines === 'number' && i.textLines > 0) return i.textLines > i.maxLines;
  if ((i.fullH ?? 0) > 0 && (i.clampedH ?? 0) > 0) return (i.fullH as number) > (i.clampedH as number) + 1;
  return estimateLines(i.body) > i.maxLines;
}

/** Alto máximo del recuadro del texto recortado: el recorte no depende solo de numberOfLines (si falla, el recuadro igual lo corta). */
export function clampMaxHeight(maxLines: number, lineHeight: number, maxFontMultiplier: number): number {
  return Math.ceil(maxLines * lineHeight * maxFontMultiplier) + 2;
}
