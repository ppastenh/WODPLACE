import { useSocialMutations } from '@workspace/api-client-react';

/**
 * "Apoyar" / reacciones de una publicación (POST /social/posts/:id/reactions): envuelve `toggleReaction` de `useSocialMutations` SIN cambiar
 * su comportamiento (mismos argumentos, misma respuesta `{ added, myReaction, reactions }`). Existe para que las pantallas de presentación
 * (por ejemplo el perfil de otra persona) usen la reacción sin importar el cliente de la API directamente (mismo patrón que `useMyPlans`).
 */
export function usePostReactions(userId: string | undefined, authorName: string | undefined) {
  const { toggleReaction } = useSocialMutations(userId ?? '', authorName ?? '');
  return { toggleReaction };
}
