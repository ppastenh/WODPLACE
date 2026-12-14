/**
 * SET DE REACCIONES (presentación; un solo archivo para reutilizarlo después en Comunidad). Lógica pura, con pruebas.
 * Son 4, en este orden. Cada una tiene emoji, nombre (lo que se ve en el botón y bajo el emoji de la burbuja) y descripción (pista de
 * accesibilidad). El servidor funciona como interruptor: mandar el MISMO emoji que ya tienes quita la reacción; mandar otro la cambia.
 * El servidor ya acepta estos 4 (`REACTION_EMOJIS` de api-server) — ver DECISIONES-DISENO.md (an).
 */
export const POST_REACTIONS = [
  { emoji: '❤️', name: 'Apoyar', description: 'Reconocer, acompañar y demostrar apoyo.' },
  { emoji: '🔥', name: '¡Vamos!', description: 'Motivar, transmitir energía y alentar.' },
  { emoji: '🤘', name: 'Grande', description: 'Reconocer el esfuerzo, progreso o logro.' },
  { emoji: '🏆', name: 'Celebrar', description: 'Celebrar resultados, hitos y momentos especiales.' },
] as const;

/** Reacción de un toque en el botón. */
export const DEFAULT_REACTION = '❤️';

export function reactionName(emoji: string): string {
  return POST_REACTIONS.find((r) => r.emoji === emoji)?.name ?? 'Reacción';
}

export function reactionDescription(emoji: string): string {
  return POST_REACTIONS.find((r) => r.emoji === emoji)?.description ?? '';
}

/** Un toque en el botón: sin reacción apoya con ❤️; con reacción manda la MISMA (el servidor la quita). */
export function emojiToSendOnTap(current: string | null): string {
  return current ?? DEFAULT_REACTION;
}

/** Elegir en la burbuja: devuelve el emoji a mandar, o null si es la que ya tienes (no se manda nada: quedaría quitada). */
export function emojiToSendOnPick(current: string | null, picked: string): string | null {
  return current === picked ? null : picked;
}

export const BUBBLE_EMOJI_AREA = 44;
/** Cada reacción de la burbuja: emoji (área táctil de 44) con su nombre debajo. */
export const BUBBLE_ITEM_WIDTH = 64;
export const BUBBLE_HEIGHT = 74;
export const BUBBLE_WIDTH = BUBBLE_ITEM_WIDTH * POST_REACTIONS.length + 8;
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

type PostReactions = { reactions: { emoji: string; count: number }[]; myReaction: string | null };

/**
 * Efecto INMEDIATO de mandar `emoji` (lo mismo que hará el servidor, que funciona como interruptor): si ya es la tuya, se quita; si tenías
 * otra, se cambia; si no tenías, se agrega. Devuelve el estado nuevo sin tocar el original (sirve para mostrar el cambio al instante y, si el
 * servidor falla, volver al original). Las reacciones quedan en el orden del set y sin contadores en cero.
 */
export function applyReactionLocally(post: PostReactions, emoji: string): PostReactions {
  const counts = new Map<string, number>();
  for (const r of post.reactions) counts.set(r.emoji, r.count);
  const dec = (e: string) => counts.set(e, Math.max(0, (counts.get(e) ?? 0) - 1));
  let myReaction: string | null;
  if (post.myReaction === emoji) {
    dec(emoji);
    myReaction = null;
  } else {
    if (post.myReaction) dec(post.myReaction);
    counts.set(emoji, (counts.get(emoji) ?? 0) + 1);
    myReaction = emoji;
  }
  const reactions = POST_REACTIONS.filter((r) => (counts.get(r.emoji) ?? 0) > 0).map((r) => ({ emoji: r.emoji as string, count: counts.get(r.emoji)! }));
  return { reactions, myReaction };
}

/**
 * REACCIÓN DESTACADA: el emoji con MÁS reacciones; en empate gana el primero del orden fijo del set (❤️ 🔥 🤘 🏆). La cantidad se usa solo por dentro:
 * nunca se devuelve ni se muestra. Ignora emojis fuera del set y cantidades en cero. Sin reacciones: null.
 */
export function topReaction(reactions: readonly { emoji: string; count: number }[] | null | undefined): string | null {
  let best: string | null = null;
  let bestCount = 0;
  for (const r of POST_REACTIONS) {
    const n = reactions?.find((x) => x.emoji === r.emoji)?.count ?? 0;
    if (n > bestCount) {
      best = r.emoji;
      bestCount = n;
    }
  }
  return best;
}

/** Lo mismo, a partir de la publicación entera (así las pantallas no tocan la lista de reacciones). */
export function topReactionOf(post: { reactions?: readonly { emoji: string; count: number }[] | null }): string | null {
  return topReaction(post.reactions);
}
