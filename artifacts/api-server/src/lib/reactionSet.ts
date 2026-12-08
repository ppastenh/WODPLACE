/**
 * SET DE REACCIONES: UNA sola lista para publicaciones (`routes/social.ts`) y avisos del box (`routes/boxes.ts`). Antes estaba copiada en
 * los dos archivos. El orden es el de la app: ❤️ Apoyar, 🔥 ¡Vamos!, 🤘 Grande, 🏆 Celebrar (decisión (an) de DECISIONES-DISENO.md).
 * Mandar el MISMO emoji que ya tienes quita la reacción; mandar otro la cambia (una reacción por persona y publicación/aviso).
 */
export const REACTION_EMOJIS = ["❤️", "🔥", "🤘", "🏆"] as const;
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number];
