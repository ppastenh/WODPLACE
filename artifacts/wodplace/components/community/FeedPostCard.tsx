import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Avatar } from '@/components/Avatar';
import { clampMaxHeight, needsReadMore } from '@/components/community/bodyClamp';
import { TopReaction } from '@/components/profile/TopReaction';
import { feedMenuActions, type FeedMenuAction, type FeedMenuKey } from '@/components/community/feedPostMenu';
import { Tile, PostPhotoMosaic } from '@/components/profile/PostPhotoMosaic';
import { PostActions } from '@/components/profile/PostActions';
import { nameInitials } from '@/components/profile/nameInitials';
import { formatPostDate } from '@/components/profile/profilePostFormat';
import { profilePostsColors, type ProfilePostsColors } from '@/components/profile/profilePostsColors';
import { viewPhotoLabel } from '@/components/profile/photoViewerLayout';
import { useColors } from '@/hooks/useColors';

/**
 * Tarjeta de una publicación del FEED de Comunidad (rediseño, pedido 7). Solo dibuja: no pide nada y no conoce la API. Todo llega por props y cada
 * acción avisa con un callback; la pantalla real los conecta con las funciones que ya existen.
 *  - Cabecera: foto o iniciales (sin cámara), nombre (toque: abre el perfil), fecha en hora de Chile y 24 h, y el menú de tres puntos (44 dp) arriba a la derecha.
 *  - Texto (más de 6 líneas: "Leer más" / "Ver menos"), fotos (1 grande; 2 a 4 en mosaico; tocar una avisa con `onOpenPhoto`) y las acciones del Perfil:
 *    "Apoyar" (burbuja de 4 reacciones, SIN números de reacciones) y "Comentar" (sin números: principio de WODPLACE).
 *  - Menú: las acciones salen de `feedMenuActions` (mismas reglas de hoy); un toque en una avisa con `onMenuAction`.
 * Presionado siempre con color sólido, nunca opacidad.
 */
export type FeedPostView = {
  id: string;
  authorName: string;
  authorAvatarUri?: string | null;
  createdAt: string;
  body: string;
  imageUris: readonly string[];
  myReaction: string | null;
  /** Reacción destacada (un emoji, sin cantidad) o null: la elige quien usa la tarjeta con `topReactionOf`. */
  topReaction?: string | null;
};

const MAX_FONT = 1.3;
const BODY_LINES = 6;
/** Palabras o enlaces larguísimos sin espacios: se cortan dentro de la tarjeta (en el teléfono ya se parten solas). */
const WRAP_LONG_WORDS = (Platform.OS === 'web' ? { wordBreak: 'break-word', overflowWrap: 'anywhere' } : {}) as TextStyle;
const PHOTO_RADIUS = 12;

export function FeedPostCard({
  post,
  isAdmin,
  isAuthor,
  canEdit,
  hasAuthorId = true,
  onPressAuthor,
  onOpenPhoto,
  onReact,
  onComment,
  onMenuAction,
}: {
  post: FeedPostView;
  isAdmin: boolean;
  isAuthor: boolean;
  canEdit: boolean;
  hasAuthorId?: boolean;
  onPressAuthor?: () => void;
  onOpenPhoto?: (index: number) => void;
  onReact?: (emoji: string) => void;
  onComment?: () => void;
  onMenuAction?: (key: FeedMenuKey) => void;
}) {
  const colors = useColors();
  const pc = profilePostsColors(colors);
  const c = pc.text;
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // Foto del autor que no carga: se vuelve a las iniciales (se recuerda cuál falló, así una foto nueva se intenta de nuevo).
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const [clampedH, setClampedH] = useState(0);
  const [fullH, setFullH] = useState(0);
  const [textLines, setTextLines] = useState<number | null>(null);
  const truncated = needsReadMore({ body: post.body, maxLines: BODY_LINES, textLines, fullH, clampedH });
  const actions = feedMenuActions({ isAdmin, isAuthor, canEdit, hasAuthorId });
  const photos = post.imageUris.slice(0, 4);

  return (
    <View testID="feed-post-card" style={[styles.card, { backgroundColor: c.background, borderColor: c.border }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver perfil de ${post.authorName}`}
          disabled={!onPressAuthor}
          onPress={onPressAuthor}
          style={({ pressed }) => [styles.author, { backgroundColor: pressed ? c.actionPressed : 'transparent' }]}
        >
          <Avatar
            size={40}
            readOnly
            initials={{ text: nameInitials(post.authorName), background: colors.charcoal, color: colors.charcoalAccentLight }}
            uri={post.authorAvatarUri && post.authorAvatarUri !== failedAvatar ? post.authorAvatarUri : null}
            onImageError={() => setFailedAvatar(post.authorAvatarUri ?? null)}
            onChange={() => {}}
          />
          <View style={styles.authorText}>
            <Text maxFontSizeMultiplier={MAX_FONT} numberOfLines={1} style={[styles.name, { color: c.body }]}>{post.authorName}</Text>
            <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.date, { color: c.date }]}>{formatPostDate(post.createdAt)}</Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Más opciones de la publicación"
          onPress={() => setMenuOpen(true)}
          style={({ pressed }) => [styles.menuButton, { backgroundColor: pressed ? c.actionPressed : 'transparent' }]}
        >
          <Feather name="more-horizontal" size={20} color={c.date} />
        </Pressable>
      </View>

      {post.body.trim().length > 0 ? (
        <View style={styles.bodyWrap}>
          <View style={[styles.bodyBox, !expanded && { maxHeight: clampMaxHeight(BODY_LINES, 22, MAX_FONT) }]}>
            <Text
              maxFontSizeMultiplier={MAX_FONT}
              numberOfLines={expanded ? undefined : BODY_LINES}
              onLayout={(e) => { if (!expanded) setClampedH(e.nativeEvent.layout.height); }}
              style={[styles.body, WRAP_LONG_WORDS, { color: c.body }]}
            >
              {post.body}
            </Text>
          </View>
          {/* Copia invisible sin límite de líneas, solo para medir: vive en una caja de alto 0 que la recorta (no ocupa lugar, no se sale de la tarjeta ni tapa toques). */}
          <View style={styles.measureBox} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Text
              maxFontSizeMultiplier={MAX_FONT}
              onLayout={(e) => setFullH(e.nativeEvent.layout.height)}
              onTextLayout={(e) => setTextLines(e.nativeEvent.lines.length)}
              style={[styles.body, WRAP_LONG_WORDS, styles.measure]}
            >
              {post.body}
            </Text>
          </View>
          {truncated || expanded ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={expanded ? 'Ver menos' : 'Leer más'}
              onPress={() => setExpanded((v) => !v)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={styles.readMoreBtn}
            >
              <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.readMore, { color: c.readMore }]}>{expanded ? 'Ver menos' : 'Leer más'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {photos.length === 1 ? (
        <View style={styles.photos}>
          <Tile
            uri={photos[0]}
            aspectRatio={4 / 3}
            label={viewPhotoLabel(0, 1)}
            onOpen={() => onOpenPhoto?.(0)}
            radii={{ borderTopLeftRadius: PHOTO_RADIUS, borderTopRightRadius: PHOTO_RADIUS, borderBottomRightRadius: PHOTO_RADIUS, borderBottomLeftRadius: PHOTO_RADIUS }}
            fallbackBackground={colors.postMediaFallback}
            fallbackIcon={colors.noticeBodyGray}
          />
        </View>
      ) : photos.length > 1 ? (
        <PostPhotoMosaic uris={photos} onOpen={(i) => onOpenPhoto?.(i)} />
      ) : null}

      {post.topReaction ? <TopReaction emoji={post.topReaction} style={styles.topReaction} /> : null}
      <View style={styles.footer}>
        <PostActions colors={pc as ProfilePostsColors} isOwnProfile={false} myReaction={post.myReaction} onReact={onReact} onComment={onComment} />
      </View>

      <FeedMenu
        visible={menuOpen}
        actions={actions}
        colors={pc}
        destructive={colors.destructiveTextSmall}
        onClose={() => setMenuOpen(false)}
        onPick={(key) => {
          setMenuOpen(false);
          onMenuAction?.(key);
        }}
      />
    </View>
  );
}

/** Menú de la publicación: lista de acciones de 44 dp (ícono + texto) con "Cancelar"; las destructivas en rojo oscuro. Presionado sólido. */
function FeedMenu({ visible, actions, colors, destructive, onClose, onPick }: { visible: boolean; actions: FeedMenuAction[]; colors: ProfilePostsColors; destructive: string; onClose: () => void; onPick: (key: FeedMenuKey) => void }) {
  const c = colors.text;
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} accessibilityLabel="Cerrar el menú" onPress={onClose}>
        <Pressable accessible={false} style={[styles.sheet, { backgroundColor: c.background }]}>
          {actions.map((a) => (
            <Pressable
              key={a.key}
              accessibilityRole="button"
              accessibilityLabel={a.label}
              onPress={() => onPick(a.key)}
              style={({ pressed }) => [styles.menuRow, { backgroundColor: pressed ? c.actionPressed : 'transparent' }]}
            >
              <Feather name={a.icon} size={18} color={a.destructive ? destructive : c.body} />
              <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.menuLabel, { color: a.destructive ? destructive : c.body }]}>{a.label}</Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancelar"
            onPress={onClose}
            style={({ pressed }) => [styles.menuRow, styles.cancelRow, { borderTopColor: c.border, backgroundColor: pressed ? c.actionPressed : 'transparent' }]}
          >
            <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.menuLabel, { color: c.action }]}>Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, paddingTop: 10, paddingBottom: 6, paddingHorizontal: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  author: { flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, paddingVertical: 2, paddingRight: 6 },
  authorText: { flex: 1, gap: 1 },
  name: { fontSize: 15, lineHeight: 20, fontFamily: 'Inter_700Bold' },
  date: { fontSize: 12, lineHeight: 16, fontFamily: 'Inter_400Regular' },
  menuButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  bodyWrap: { marginTop: 6 },
  body: { fontSize: 15, lineHeight: 22, fontFamily: 'Inter_400Regular' },
  bodyBox: { overflow: 'hidden' },
  measureBox: { height: 0, overflow: 'hidden' },
  measure: { color: 'transparent' },
  topReaction: { marginTop: 10 },
  readMoreBtn: { alignSelf: 'flex-start', marginTop: 4 },
  readMore: { fontSize: 13, lineHeight: 18, fontFamily: 'Inter_600SemiBold' },
  photos: { marginTop: 12 },
  footer: { marginTop: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 8, paddingBottom: 12 },
  menuRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 24 },
  menuLabel: { fontSize: 16, lineHeight: 22, fontFamily: 'Inter_600SemiBold' },
  cancelRow: { marginTop: 4, borderTopWidth: StyleSheet.hairlineWidth, justifyContent: 'center' },
});
