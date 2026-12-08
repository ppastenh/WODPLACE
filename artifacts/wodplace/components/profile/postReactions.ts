/**
 * Reacciones de "Mis publicaciones" (lógica pura, con pruebas). Las 5 son las que acepta el servidor (api-server `ALLOWED_EMOJIS`). El
 * servidor funciona como interruptor: mandar el MISMO emoji que ya tienes quita la reacción; mandar otro la cambia.
 */
export const POST_REACTIONS = [
  { emoji: '💪', name: 'Fuerza' },
  { emoji: '🔥', name: 'Fuego' },
  { emoji: '👏', name: 'Aplausos' },
  { emoji: '❤️', name: 'Corazón' },
  { emoji: '🎉', name: 'Celebración' },
] as const;

export const DEFAULT_REACTION = '💪';

export function reactionName(emoji: string): string {
  return POST_REACTIONS.find((r) => r.emoji === emoji)?.name ?? 'Reacción';
}

/** Un toque en "Apoyar": sin reacción apoya con 💪; con reacción manda la MISMA (el servidor la quita). */
export function emojiToSendOnTap(current: string | null): string {
  return current ?? DEFAULT_REACTION;
}

/** Elegir en la burbuja: devuelve el emoji a mandar, o null si es la que ya tienes (no se manda nada: quedaría quitada). */
export function emojiToSendOnPick(current: string | null, picked: string): string | null {
  return current === picked ? null : picked;
}

export const BUBBLE_HEIGHT = 52;
export const BUBBLE_EMOJI_AREA = 44;
export const BUBBLE_WIDTH = BUBBLE_EMOJI_AREA * POST_REACTIONS.length + 8;
const BUBBLE_GAP = 8;
const SCREEN_MARGIN = 12;

/** Posición de la burbuja (coordenadas de ventana): sobre el botón, alineada a su izquierda y sin salirse de la pantalla; si no cabe arriba, va debajo. */
export function bubblePosition(anchor: { x: number; y: number; height: number }, screenWidth: number, topInset = 0): { left: number; top: number } {
  const maxLeft = Math.max(SCREEN_MARGIN, screenWidth - SCREEN_MARGIN - BUBBLE_WIDTH);
  const left = Math.min(Math.max(anchor.x, SCREEN_MARGIN), maxLeft);
  const above = anchor.y - BUBBLE_HEIGHT - BUBBLE_GAP;
  const top = above >= topInset + SCREEN_MARGIN ? above : anchor.y + anchor.height + BUBBLE_GAP;
  return { left, top };
}
