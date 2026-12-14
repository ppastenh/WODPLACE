import type { SocialPost } from '@workspace/api-client-react';
import type { ProfilePostItem } from '@/components/profile/groupProfilePosts';
import { topReactionOf } from './postReactions';

/**
 * Convierte una publicación de la API en lo que dibujan las tarjetas de Perfil. Solo da forma (sin pedir nada). Con varias fotos (hasta 4)
 * se usa la primera. Las tarjetas del diario no muestran reacciones ni comentarios; con más fotos solo se ve la primera, más una marca "+N" (`extraPhotos`).
 */
export function toProfilePostItem(post: Pick<SocialPost, 'id' | 'createdAt' | 'body' | 'imageUris' | 'reactions'>): ProfilePostItem {
  return {
    id: post.id,
    createdAt: post.createdAt,
    body: post.body,
    imageUri: post.imageUris.length > 0 ? post.imageUris[0] : null,
    extraPhotos: post.imageUris.length > 1 ? Math.min(post.imageUris.length, 4) - 1 : 0,
    topReaction: topReactionOf(post),
  };
}
