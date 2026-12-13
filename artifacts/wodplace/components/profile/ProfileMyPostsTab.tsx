import React, { useCallback, useRef } from 'react';
import { ScrollView, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import type { SocialPost } from '@workspace/api-client-react';
import { toProfilePostItem } from '@/components/profile/profilePostItem';
import { ProfilePostsView } from '@/components/profile/ProfilePostsView';
import { isNearEnd, shouldFetchNextPage } from '@/components/profile/scrollNearEnd';

/**
 * Flags del perfil real (rediseño, pedido 4). Se encienden aquí cuando se coordine:
 *  - SHOW_COMMENT_ACTION: "Comentar" en las tarjetas de texto; abre la ventana de comentarios (PostCommentsSheet, ver PLAN-COMENTARIOS.md).
 *    Solo se dibuja si la pantalla pasa `onCommentPost`.
 * "Crear mi primera publicación" NO tiene flag: el botón solo se dibuja si la pantalla pasa `onCreatePost` al componente (hoy no lo pasa).
 */
export const SHOW_COMMENT_ACTION = true;

/**
 * Pestaña "Mis publicaciones" del Perfil. No pide nada por su cuenta: recibe los datos y el estado de `useMyPosts` (la consulta de siempre)
 * y dibuja `ProfilePostsView`. Pide la página siguiente al acercarse al final. Un toque en una tarjeta avisa con `onSelectPost` (la pantalla
 * abre el `PostDetailModal` de siempre). La lista queda montada debajo del modal, así que al cerrarlo conserva la posición.
 */
export function ProfileMyPostsTab({
  posts,
  hasMore,
  isLoading,
  isLoadingMore,
  hasError,
  onRetry,
  onFetchNextPage,
  onSelectPost,
  onCommentPost,
  onReactPost,
  isOwnProfile = true,
  onCreatePost,
  bottomPadding = 0,
  scrollRef,
  onScrollMetrics,
}: {
  posts: readonly SocialPost[];
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasError: boolean;
  onRetry: () => void;
  onFetchNextPage: () => void;
  onSelectPost: (post: SocialPost) => void;
  /** "Comentar" de una tarjeta de texto: la pantalla abre la ventana de comentarios de esa publicación. */
  onCommentPost?: (post: SocialPost) => void;
  /** Perfil de OTRA persona: "Apoyar" (un toque o burbuja) avisa con el emoji a mandar. Solo se usa con `isOwnProfile` falso. */
  onReactPost?: (post: SocialPost, emoji: string) => void;
  /** Por defecto es mi perfil. Con falso: "Apoyar" + "Comentar", cierre en tercera persona y vacío de otra persona. */
  isOwnProfile?: boolean;
  /** Solo si Comunidad ya ofrece abrir el creador; sin esto el estado vacío no dibuja el botón. */
  onCreatePost?: () => void;
  bottomPadding?: number;
  /** Para que la pantalla pueda llevar la lista al inicio ("Volver arriba"). */
  scrollRef?: React.Ref<ScrollView>;
  /** Posición del scroll y alto visible, para el selector que se achica y el botón de volver arriba. */
  onScrollMetrics?: (m: { offsetY: number; viewportHeight: number }) => void;
}) {
  const myReactions = Object.fromEntries(posts.map((p) => [p.id, p.myReaction]));
  const metrics = useRef({ offsetY: 0, viewportHeight: 0, contentHeight: 0 });

  const maybeFetch = useCallback(() => {
    if (shouldFetchNextPage({ hasMore, isLoading, isLoadingMore, hasError, nearEnd: isNearEnd(metrics.current) })) onFetchNextPage();
  }, [hasMore, isLoading, isLoadingMore, hasError, onFetchNextPage]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    metrics.current = { offsetY: contentOffset.y, viewportHeight: layoutMeasurement.height, contentHeight: contentSize.height };
    onScrollMetrics?.({ offsetY: contentOffset.y, viewportHeight: layoutMeasurement.height });
    maybeFetch();
  };
  const onLayout = (e: LayoutChangeEvent) => {
    metrics.current.viewportHeight = e.nativeEvent.layout.height;
    maybeFetch();
  };
  const onContentSizeChange = (_w: number, h: number) => {
    metrics.current.contentHeight = h;
    maybeFetch();
  };

  return (
    <ScrollView
      ref={scrollRef}
      onScroll={onScroll}
      scrollEventThrottle={100}
      onLayout={onLayout}
      onContentSizeChange={onContentSizeChange}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: bottomPadding }}
    >
      <ProfilePostsView
        posts={posts.map(toProfilePostItem)}
        hasMore={hasMore}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        hasError={hasError}
        isOwnProfile={isOwnProfile}
        myReactions={myReactions}
        onReact={(item, emoji) => {
          const full = posts.find((p) => p.id === item.id);
          if (full) onReactPost?.(full, emoji);
        }}
        onRetry={onRetry}
        onCreate={onCreatePost}
        showComment={isOwnProfile ? SHOW_COMMENT_ACTION && !!onCommentPost : true}
        onComment={(item) => {
          const full = posts.find((p) => p.id === item.id);
          if (full) onCommentPost?.(full);
        }}
        onPressPost={(item) => {
          const full = posts.find((p) => p.id === item.id);
          if (full) onSelectPost(full);
        }}
      />
    </ScrollView>
  );
}
