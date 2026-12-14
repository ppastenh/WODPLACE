import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { SocialPost } from '@workspace/api-client-react';
import { BriefNotice } from '@/components/profile/BriefNotice';
import { PhotoViewer } from '@/components/profile/PhotoViewer';
import { viewPhotoLabel } from '@/components/profile/photoViewerLayout';
import { PostPhotoMosaic } from '@/components/profile/PostPhotoMosaic';
import { PostActions } from '@/components/profile/PostActions';
import { TopReaction } from '@/components/profile/TopReaction';
import { topReactionOf } from '@/components/profile/postReactions';
import { profilePostsColors } from '@/components/profile/profilePostsColors';
import { useColors } from '@/hooks/useColors';

/** Palabras o enlaces larguísimos sin espacios: se cortan dentro del detalle (en el teléfono ya se parten solas). */
const WRAP_LONG_WORDS = (Platform.OS === 'web' ? { wordBreak: 'break-word', overflowWrap: 'anywhere' } : {}) as TextStyle;

/**
 * Con 2 a 4 fotos muestra un mosaico (`PostPhotoMosaic`); con 1, la foto grande de siempre; tocar una foto la abre en el visor (`PhotoViewer`, una
 * capa DENTRO de este mismo Modal: nunca dos modales a la vez). NO muestra cantidades de reacciones ni de comentarios (principio de WODPLACE). Detalle de una publicación (se abre al tocar una tarjeta de Mis publicaciones, en mi perfil y en el de otra persona).
 * Bajo el contenido lleva las MISMAS acciones que las tarjetas de texto: en el perfil de otra persona "Apoyar" (toque o burbuja) y
 * "Comentar"; en el mío solo "Comentar". Van en una franja blanca con borde (la superficie de las tarjetas), así conservan sus contrastes
 * medidos y su presionado sólido sobre el fondo crema del detalle. No pide nada: avisa con `onReact` / `onComment`; quien lo usa decide.
 * `post` debe venir de la lista viva (no una copia) para que lo que cambie en la tarjeta se vea aquí y al revés.
 */
export function PostDetailModal({
  post,
  visible,
  onClose,
  isOwnProfile = true,
  onReact,
  onComment,
  notice = null,
  onNoticeDone,
}: {
  post: SocialPost | null;
  visible: boolean;
  onClose: () => void;
  isOwnProfile?: boolean;
  onReact?: (post: SocialPost, emoji: string) => void;
  onComment?: (post: SocialPost) => void;
  /** Aviso breve dentro del detalle (el del perfil queda detrás de esta ventana). */
  notice?: string | null;
  onNoticeDone?: () => void;
}) {
  const colors = useColors();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  // Al cerrar el detalle, el visor también se cierra (la próxima vez abre limpio).
  useEffect(() => {
    if (!visible) setViewerIndex(null);
  }, [visible]);
  if (!post) return null;
  const pc = profilePostsColors(colors);
  const showActions = !isOwnProfile || !!onComment;
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={() => (viewerIndex !== null ? setViewerIndex(null) : onClose())}>
      <View style={styles.detailBackdrop}>
        <View style={[styles.detailSheet, { backgroundColor: colors.background }]}>
          <Pressable onPress={() => { setViewerIndex(null); onClose(); }} style={styles.detailClose} hitSlop={14} accessibilityRole="button" accessibilityLabel="Cerrar">
            <Feather name="x" size={22} color={colors.foreground} />
          </Pressable>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
            <Text style={[styles.detailAuthor, { color: colors.foreground }]}>{post.authorName}</Text>
            <Text style={[styles.detailTime, { color: colors.navInactive }]}>
              {new Date(post.createdAt).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
            {post.body ? <Text style={[styles.detailBody, WRAP_LONG_WORDS, { color: colors.foreground }]}>{post.body}</Text> : null}
            {post.imageUris.length === 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={viewPhotoLabel(0, 1)}
                disabled={failedUri === post.imageUris[0]}
                onPress={() => setViewerIndex(0)}
                style={{ marginTop: 16 }}
              >
                <Image source={{ uri: post.imageUris[0] }} style={styles.detailImage} contentFit="contain" transition={200} onError={() => setFailedUri(post.imageUris[0])} />
              </Pressable>
            ) : post.imageUris.length > 1 ? (
              <PostPhotoMosaic uris={post.imageUris} onOpen={(i) => setViewerIndex(i)} />
            ) : null}
            <TopReaction emoji={topReactionOf(post)} style={{ marginTop: 14 }} />
            {showActions ? (
              <View style={[styles.actionsStrip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <PostActions
                  colors={pc}
                  isOwnProfile={isOwnProfile}
                  myReaction={post.myReaction}
                  onReact={(emoji) => onReact?.(post, emoji)}
                  onComment={() => onComment?.(post)}
                />
              </View>
            ) : null}
          </ScrollView>
          <BriefNotice message={notice} onDone={() => onNoticeDone?.()} />
        </View>
        {viewerIndex !== null ? <PhotoViewer uris={post.imageUris} startIndex={viewerIndex} onClose={() => setViewerIndex(null)} /> : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  detailBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  detailSheet: { borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, maxHeight: '90%' },
  detailClose: { alignSelf: 'flex-end', marginBottom: 10 },
  detailAuthor: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  detailTime: { fontSize: 12, fontFamily: 'Inter_500Medium', marginTop: 2 },
  detailBody: { fontSize: 14, lineHeight: 21, fontFamily: 'Inter_400Regular', marginTop: 14 },
  detailImage: { width: '100%', aspectRatio: 4 / 3, borderRadius: 12 },
  // Franja de acciones: superficie blanca de las tarjetas (6 de relleno = texto alineado con el contenido, como en las tarjetas).
  actionsStrip: { marginTop: 16, borderRadius: 16, borderWidth: 1, paddingHorizontal: 6, paddingBottom: 0 },
});
