import React, { useCallback, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useListPrs, useMyPosts, usePublicProfile, SKILL_LEVEL_LABELS, type SocialPost } from '@workspace/api-client-react';
import { Avatar } from '@/components/Avatar';
import { ScreenFrame } from '@/components/ScreenFrame';
import { PostDetailModal } from '@/components/PostDetailModal';
import { PostCommentsSheet } from '@/components/comments/PostCommentsSheet';
import { BackToTopButton } from '@/components/profile/BackToTopButton';
import { BriefNotice } from '@/components/profile/BriefNotice';
import { ProfileTop } from '@/components/profile/ProfileTop';
import { profileTopPalette } from '@/components/profile/profileColors';
import { nameInitials } from '@/components/profile/nameInitials';
import { nextShowBackToTop } from '@/components/profile/profileScroll';
import { useReduceMotion } from '@/components/profile/useReduceMotion';
import { ProfileMyPostsTab } from '@/components/profile/ProfileMyPostsTab';
import { applyReactionLocally } from '@/components/profile/postReactions';
import { usePostReactions } from '@/lib/usePostReactions';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

/**
 * Public member profile — reached by tapping someone's name/avatar in
 * Comunidad (or "Ver perfil" from box-admin). Deliberately built to look
 * and feel like the athlete's own Perfil screen (app/profile.tsx) — same
 * avatar/name treatment, same rank badge, same posts list (diario de Mis publicaciones, con Apoyar y Comentar) — minus
 * everything that's private to the account owner:
 *   - no "Cuenta Activa/Inactiva" badge (reads as account standing)
 *   - no "Agenda Ahora" / "Agregar código de box" (own-account actions)
 *   - no "Agendado" tab (private schedule; its attendee list also leaks
 *     OTHER people's names), y tampoco pestaña "PRs": el servidor no deja leer PRs ajenos (403), así que va directo la lista
 *     de publicaciones bajo un título simple "Publicaciones"
 *   - phrase/avatar shown read-only, no edit affordances
 * Status/plan/payments/contracts stay in box-admin's admin-only screen.
 */

function formatMemberSince(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' });
}

export default function MemberProfileScreen() {
  const { id, name: nameParam } = useLocalSearchParams<{ id: string; name?: string }>();
  const memberId = String(id);
  const colors = useColors();
  const top = profileTopPalette(colors);
  const { user, adminStatus } = useAuth();

  // El detalle y la ventana de comentarios se guardan por id y se leen de la lista viva: lo que cambie en la tarjeta se ve en el detalle y al revés.
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const pendingReactions = useRef(new Set<string>());
  const clearNotice = useCallback(() => setNotice(null), []);
  // Botón de volver arriba: igual que en mi Perfil.
  const [showBackToTop, setShowBackToTop] = useState(false);
  const postsRef = useRef<ScrollView>(null);
  const reduceMotion = useReduceMotion();
  const onScrollMetrics = useCallback((m: { offsetY: number; viewportHeight: number }) => {
    setShowBackToTop((prev) => nextShowBackToTop(prev, m.offsetY, m.viewportHeight));
  }, []);
  const scrollToTop = () => postsRef.current?.scrollTo({ y: 0, animated: !reduceMotion });

  const { profile, isLoading: profileLoading } = usePublicProfile(memberId);
  const {
    posts,
    isLoading: postsLoading,
    isFetchingNextPage: postsLoadingMore,
    hasMore: postsHasMore,
    fetchNextPage: fetchMorePosts,
    refresh: refreshPosts,
    updatePost,
    isError: postsError,
    isNextPageError: postsNextPageError,
  } = useMyPosts(memberId, user?.id);
  const { toggleReaction } = usePostReactions(user?.id, user?.name);
  const selectedPost = posts.find((p) => p.id === selectedPostId) ?? null;
  const commentsPost = posts.find((p) => p.id === commentsPostId) ?? null;
  const isActive = user?.status === 'active';

  // "Apoyar": el cambio se ve de inmediato; si el servidor falla vuelve al estado anterior y sale un aviso breve.
  const handleReact = async (post: SocialPost, emoji: string) => {
    if (!isActive) {
      Alert.alert('Cuenta no activa', 'Activa tu cuenta completando el registro en Contratos Activos para poder publicar, comentar o reaccionar.');
      return;
    }
    if (pendingReactions.current.has(post.id)) return;
    pendingReactions.current.add(post.id);
    const before = { reactions: post.reactions, myReaction: post.myReaction };
    updatePost(post.id, applyReactionLocally(before, emoji));
    try {
      const result = await toggleReaction(post.id, emoji);
      updatePost(post.id, { reactions: result.reactions, myReaction: result.myReaction });
    } catch {
      updatePost(post.id, before);
      setNotice('No se pudo guardar tu reacción. Intenta de nuevo.');
    } finally {
      pendingReactions.current.delete(post.id);
    }
  };
  // "Comentar" desde el detalle: la ventana de comentarios no puede abrirse sobre otra ventana, así que se cierra el detalle y luego se abre.
  const commentFromDetail = (post: SocialPost) => {
    setSelectedPostId(null);
    setTimeout(() => setCommentsPostId(post.id), 350);
  };

  const displayName = profile?.name ?? nameParam ?? '—';
  const memberSince = formatMemberSince(profile?.memberSince ?? null);

  return (
    <View style={styles.container}>
      <ScreenFrame onBack={() => router.back()}>
        {/* Parte de arriba: la misma tarjeta de mi Perfil, de solo lectura */}
        <View style={styles.profileTopSection}>
          <ProfileTop
            isOtherPerson
            avatar={
              <Avatar
                size={52}
                readOnly
                initials={{ text: nameInitials(displayName), background: top.tagBackground, color: colors.charcoalAccentLight }}
                uri={profile?.avatarUrl ?? null}
                onChange={() => {}}
              />
            }
            name={displayName}
            phrase={profile?.phrase}
            rank={profile?.rank}
            memberSince={memberSince}
          />

          <Text accessibilityRole="header" style={[styles.listTitle, { color: colors.birthdayListMuted }]}>Publicaciones</Text>
        </View>

        <View style={styles.tabContent}>
          <ProfileMyPostsTab
            isOwnProfile={false}
            posts={posts}
            hasMore={postsHasMore}
            isLoading={postsLoading}
            isLoadingMore={postsLoadingMore}
            hasError={postsError || postsNextPageError}
            onRetry={postsNextPageError ? fetchMorePosts : refreshPosts}
            onFetchNextPage={fetchMorePosts}
            onReactPost={handleReact}
            onCommentPost={(post) => setCommentsPostId(post.id)}
            onSelectPost={(post) => setSelectedPostId(post.id)}
            bottomPadding={40}
            scrollRef={postsRef}
            onScrollMetrics={onScrollMetrics}
          />
          <BackToTopButton visible={showBackToTop} onPress={scrollToTop} />
        </View>
      </ScreenFrame>

      <PostDetailModal
        post={selectedPost}
        visible={!!selectedPost}
        onClose={() => setSelectedPostId(null)}
        isOwnProfile={false}
        onReact={handleReact}
        onComment={commentFromDetail}
        notice={selectedPost ? notice : null}
        onNoticeDone={clearNotice}
      />
      <PostCommentsSheet
        post={commentsPost}
        userId={user?.id ?? ''}
        authorName={user?.name ?? ''}
        isAdmin={!!adminStatus?.roles.some((r) => r === 'box_admin' || r === 'super_admin')}
        isActive={isActive}
        visible={!!commentsPost}
        onClose={() => setCommentsPostId(null)}
        onDelta={(postId, delta) => {
          const current = posts.find((p) => p.id === postId);
          if (current) updatePost(postId, { commentCount: Math.max(0, current.commentCount + delta) });
        }}
        colors={colors}
      />
      <BriefNotice message={selectedPost ? null : notice} onDone={clearNotice} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabContent: { flex: 1 },
  profileTopSection: { paddingHorizontal: 20, paddingTop: 20 },
  // Título simple de la lista: mismo estilo que los separadores de mes (Inter SemiBold, espaciado 1,5).
  listTitle: { marginTop: 18, marginBottom: 4, fontSize: 13, lineHeight: 17, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.5 },
});
