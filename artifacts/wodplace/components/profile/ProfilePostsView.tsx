import React from 'react';
import { getPostsViewState } from '@/components/profile/postsViewState';
import type { ProfilePostItem } from '@/components/profile/groupProfilePosts';
import { ProfilePostRows, type TextCardActions } from '@/components/profile/ProfilePostCards';
import { ProfilePostsEmpty } from '@/components/profile/ProfilePostsEmpty';
import { PostsErrorScreen, PostsFooterError, PostsFooterLoading, PostsLoadingSkeleton } from '@/components/profile/ProfilePostsStates';

/**
 * "Mis publicaciones" completa: decide qué se dibuja con `getPostsViewState` (esqueletos, error, vacío o la grilla del diario con su pie).
 * Hoy solo la usa la Galería (dev); el pedido 4 la conecta al perfil real. No pide nada: recibe publicaciones y el estado de la carga.
 */
export function ProfilePostsView({
  posts,
  hasMore,
  isLoading,
  isLoadingMore,
  hasError,
  isOwnProfile,
  onRetry,
  onCreate,
  onPressPost,
  myReactions,
  onReact,
  onComment,
  showComment,
  total,
}: {
  posts: readonly ProfilePostItem[];
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasError: boolean;
  onRetry?: () => void;
  onCreate?: () => void;
  onPressPost?: (post: ProfilePostItem) => void;
  total?: number;
} & TextCardActions) {
  const view = getPostsViewState({ count: posts.length, hasMore, isLoading, isLoadingMore, hasError });
  if (view.screen === 'loading') return <PostsLoadingSkeleton />;
  if (view.screen === 'error') return <PostsErrorScreen onRetry={onRetry} />;
  if (view.screen === 'empty') return <ProfilePostsEmpty isOwnProfile={isOwnProfile} onCreate={onCreate} />;
  return (
    <ProfilePostRows
      posts={posts}
      reachedEnd={view.footer === 'end'}
      holdLonePhoto={view.holdLonePhoto}
      footer={view.footer === 'loading-more' ? <PostsFooterLoading /> : view.footer === 'error' ? <PostsFooterError onRetry={onRetry} /> : null}
      total={total}
      onPressPost={onPressPost}
      isOwnProfile={isOwnProfile}
      myReactions={myReactions}
      onReact={onReact}
      onComment={onComment}
      showComment={showComment}
    />
  );
}
