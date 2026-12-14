import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useComments, useSocialMutations, type SocialComment, type SocialPost } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { SPACING } from '@/constants/spacing';
import { FONT_SIZE } from '@/constants/typography';
import { CommentsLoadError, PostAvatar, goToMemberProfile, relativeTime } from '@/components/comments/commentsShared';

/**
 * Ventana de comentarios de una publicación. Movida tal cual desde app/community.tsx (CommentsModal) para poder abrirla también desde
 * el Perfil; mismas reglas, textos, estilos y contador (onDelta).
 */
export function PostCommentsSheet({
  post,
  userId,
  authorName,
  isAdmin,
  isActive,
  visible,
  onClose,
  onDelta,
  colors,
}: {
  post: SocialPost | null;
  userId: string;
  authorName: string;
  isAdmin: boolean;
  isActive: boolean;
  visible: boolean;
  onClose: () => void;
  onDelta: (postId: string, delta: number) => void;
  colors: ReturnType<typeof useColors>;
}) {
  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { comments, isLoading, error, hasMore, fetchNextPage, refresh } = useComments(visible ? (post?.id ?? null) : null);
  const { addComment, deleteComment } = useSocialMutations(userId, authorName);

  useEffect(() => { if (visible) { setDraft(''); refresh(); } }, [visible, post?.id]);

  const handleSubmit = async () => {
    if (!draft.trim() || !post) return;
    if (!isActive) {
      Alert.alert(
        'Cuenta no activa',
        'Activa tu cuenta completando el registro en Contratos Activos para poder comentar.',
      );
      return;
    }
    setSubmitting(true);
    try {
      await addComment(post.id, draft.trim());
      onDelta(post.id, 1);
      setDraft('');
      refresh();
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: string } } | null;
      Alert.alert('Error', apiErr?.data?.error ?? 'No se pudo publicar el comentario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = (c: SocialComment) => {
    Alert.alert('Eliminar comentario', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try {
            await deleteComment(post!.id, c.id);
            onDelta(post!.id, -1);
            refresh();
          } catch (err: unknown) {
            const apiErr = err as { data?: { error?: string }; message?: string } | null;
            const msg = apiErr?.data?.error ?? apiErr?.message ?? 'No se pudo eliminar.';
            Alert.alert('Error', msg);
          }
        },
      },
    ]);
  };

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      {/* KeyboardAvoidingView as the backdrop-level container so the sheet
          rises above the keyboard (same library as EditPhraseModal). */}
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.commentsBackdrop, { backgroundColor: colors.scrim + '55' }]}
      >
        <View style={[styles.commentsSheet, { backgroundColor: colors.background }]}>
          <View style={[styles.handle, { backgroundColor: colors.navBorder, alignSelf: 'center', marginTop: 12, marginBottom: 4 }]} />
          <View style={[styles.commentsHeader, { borderBottomColor: colors.navBorder }]}>
            <Text style={[styles.commentsTitle, { color: colors.foreground }]}>Comentarios</Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <Feather name="x" size={22} color={colors.foreground} />
            </Pressable>
          </View>

          {isLoading ? (
            <ActivityIndicator style={{ margin: 32 }} color={colors.navActive} />
          ) : error ? (
            <CommentsLoadError colors={colors} onRetry={refresh} />
          ) : comments.length === 0 ? (
            <View style={styles.emptyComments}>
              <Text style={[styles.emptyCommentsText, { color: colors.navInactive }]}>Sé el primero en comentar.</Text>
            </View>
          ) : (
            <FlatList
              data={comments}
              keyExtractor={(c) => c.id}
              style={styles.commentsList}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10 }}
              onEndReached={hasMore ? fetchNextPage : undefined}
              onEndReachedThreshold={0.4}
              renderItem={({ item }) => (
                <View style={[styles.commentRow, { borderBottomColor: colors.navBorder }]}>
                  <Pressable
                    style={styles.postAuthorTouchable}
                    disabled={!item.userId}
                    onPress={() => item.userId && goToMemberProfile(item.userId, item.authorName)}
                  >
                    <PostAvatar name={item.authorName} size={32} />
                    <View style={styles.commentBody}>
                      <Text style={[styles.commentAuthor, { color: colors.foreground }]}>{item.authorName}</Text>
                      <Text style={[styles.commentText, { color: colors.mutedForeground }]}>{item.body}</Text>
                      <Text style={[styles.commentTime, { color: colors.navInactive }]}>{relativeTime(item.createdAt)}</Text>
                    </View>
                  </Pressable>
                  {(item.userId === userId || isAdmin) ? (
                    <Pressable onPress={() => handleDeleteComment(item)} hitSlop={8}>
                      <Feather name="trash-2" size={14} color={colors.navInactive} />
                    </Pressable>
                  ) : null}
                </View>
              )}
            />
          )}

          {/* ─── Comment input (pill style, centered, not reaching edges) ─── */}
          <View style={[styles.commentInputRow, { borderTopColor: colors.navBorder, backgroundColor: colors.background }]}>
            <TextInput
              style={[styles.commentDraft, { color: colors.foreground, backgroundColor: colors.card }]}
              placeholder="Escribe un comentario..."
              placeholderTextColor={colors.navInactive}
              value={draft}
              onChangeText={setDraft}
              maxLength={500}
              multiline
              returnKeyType="send"
              onSubmitEditing={handleSubmit}
            />
            <Pressable
              onPress={handleSubmit}
              disabled={!draft.trim() || submitting}
              style={({ pressed }) => [
                styles.commentSend,
                { backgroundColor: draft.trim() ? (pressed ? colors.navActivePressed : colors.navActive) : colors.navBorder },
              ]}
            >
              <Feather name="arrow-up" size={15} color={colors.primaryForeground} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}


const styles = StyleSheet.create({
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: 'Inter_700Bold' },
  handle: { width: 38, height: 4, borderRadius: 2 },
  commentsBackdrop: { flex: 1, justifyContent: 'flex-end' },
  commentsSheet: { maxHeight: '85%', flexShrink: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  commentsList: { flexGrow: 0, flexShrink: 1 },
  commentsRetry: { marginTop: SPACING.lg, paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md, borderRadius: 999 },
  commentsRetryText: { color: '#fff', fontSize: FONT_SIZE.md, fontFamily: 'Inter_700Bold' },
  commentsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  commentsTitle: { fontSize: 17, fontFamily: 'Anton_400Regular' },
  emptyComments: { padding: SPACING.xxxl, alignItems: 'center' },
  emptyCommentsText: { fontSize: FONT_SIZE.md, fontFamily: 'Inter_500Medium' },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, paddingVertical: SPACING.md, borderBottomWidth: StyleSheet.hairlineWidth },
  postAuthorTouchable: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  commentBody: { flex: 1 },
  commentAuthor: { fontSize: FONT_SIZE.sm, fontFamily: 'Inter_700Bold', marginBottom: SPACING.xs },
  commentText: { fontSize: FONT_SIZE.base, fontFamily: 'Inter_400Regular', lineHeight: 19 },
  commentTime: { fontSize: FONT_SIZE.xs, fontFamily: 'Inter_500Medium', marginTop: 3 },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  commentDraft: {
    flex: 1,
    borderRadius: 22,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    fontSize: FONT_SIZE.md,
    fontFamily: 'Inter_400Regular',
    maxHeight: 80,
  },
  commentSend: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
});
