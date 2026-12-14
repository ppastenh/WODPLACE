import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Svg, { Path } from 'react-native-svg';
import { EDITORIAL_FONT } from '@/components/home/DailyQuoteCard';
import { groupProfilePosts, type ProfilePostItem, type ProfilePostRow } from '@/components/profile/groupProfilePosts';
import { firstPostLabel, formatPostDate, journalEndStory, monthLabel, postA11yLabel, postsCountLabel } from '@/components/profile/profilePostFormat';
import { extraPhotosBadge } from '@/components/profile/photoMosaicLayout';
import { PostActions } from '@/components/profile/PostActions';
import { TopReaction } from '@/components/profile/TopReaction';
import { clampMaxHeight, needsReadMore } from '@/components/community/bodyClamp';
import { profilePostsColors, type ProfilePostsColors } from '@/components/profile/profilePostsColors';
import { useColors } from '@/hooks/useColors';

/**
 * "Mis publicaciones" del perfil, estilo DIARIO (rediseño, pedido 1 v2): separadores de mes, tarjetas de texto (blancas) y de foto
 * (grafito), y un cierre "Aquí comienza mi historia…" cuando ya no hay más. Sin contadores, sin menú, sin estado vacío/carga/error y sin
 * navegación (pedidos 2 a 4): al tocar una tarjeta solo se avisa con `onPressPost`. Hoy solo se ve en la Galería (dev).
 * Medidas: margen horizontal 20, 10 entre tarjetas, radio 16.
 */
export const PROFILE_POSTS_SIDE_MARGIN = 20;
const GAP = 10;
const RADIUS = 16;
const MAX_FONT = 1.3;
const BODY_LINES = 4;
/** Palabras o enlaces larguísimos sin espacios: se cortan dentro de la tarjeta (en el teléfono ya se parten solas). */
const WRAP_LONG_WORDS = (Platform.OS === 'web' ? { wordBreak: 'break-word', overflowWrap: 'anywhere' } : {}) as TextStyle;

type OnPressPost = (post: ProfilePostItem) => void;

/** Props de las acciones de las tarjetas de texto (sin contadores). La galería las simula; la API real se conecta en el pedido 5. */
export type TextCardActions = {
  isOwnProfile: boolean;
  /** Emoji con el que YO reaccioné a cada publicación (por id); sin entrada = sin reacción. */
  myReactions?: Readonly<Record<string, string | null>>;
  onReact?: (post: ProfilePostItem, emoji: string) => void;
  onComment?: (post: ProfilePostItem) => void;
  /** Mostrar "Comentar" en mi perfil (por defecto sí). El perfil real lo apaga hasta que Comunidad ofrezca los comentarios (PLAN-COMENTARIOS.md). */
  showComment?: boolean;
};

/**
 * Tarjeta de solo texto, a lo ancho. "Leer más" aparece SOLO si el texto pasa de 4 líneas (alto recortado vs. copia invisible sin límite).
 * El contenido (fecha + texto) es un botón; las acciones van FUERA de él para que cada una sea un botón propio (lector de pantalla).
 */
export function TextPostCard({ post, colors, onPress, actions }: { post: ProfilePostItem; colors: ProfilePostsColors; onPress?: OnPressPost; actions: TextCardActions }) {
  const c = colors.text;
  const [clampedH, setClampedH] = useState(0);
  const [fullH, setFullH] = useState(0);
  const [textLines, setTextLines] = useState<number | null>(null);
  const [pressed, setPressed] = useState(false);
  const truncated = needsReadMore({ body: post.body, maxLines: BODY_LINES, textLines, fullH, clampedH });
  return (
    <View style={[styles.textCard, { backgroundColor: pressed ? c.pressed : c.background, borderColor: c.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={postA11yLabel(post)}
        onPress={() => onPress?.(post)}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={styles.textContent}
      >
        <View style={styles.dateRow} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Feather name="align-left" size={14} color={pressed ? c.iconPressed : c.icon} />
          <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.date, { color: c.date }]}>{formatPostDate(post.createdAt)}</Text>
        </View>
        <View style={[styles.bodyBox, { maxHeight: clampMaxHeight(BODY_LINES, 22, MAX_FONT) }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Text
            maxFontSizeMultiplier={MAX_FONT}
            numberOfLines={BODY_LINES}
            onLayout={(e) => setClampedH(e.nativeEvent.layout.height)}
            style={[styles.body, WRAP_LONG_WORDS, { color: c.body }]}
          >
            {post.body}
          </Text>
        </View>
        {/* Copia invisible sin límite de líneas, solo para medir: vive en una caja de alto 0 que la recorta (no ocupa lugar ni tapa toques). */}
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
        {truncated ? (
          <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.readMore, { color: c.readMore }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            Leer más
          </Text>
        ) : null}
      </Pressable>
      {post.topReaction ? <TopReaction emoji={post.topReaction} style={styles.topReaction} /> : null}
      {actions.isOwnProfile && actions.showComment === false ? null : (
      <View style={styles.textFooter}>
        <PostActions
          colors={colors}
          isOwnProfile={actions.isOwnProfile}
          myReaction={actions.myReactions?.[post.id] ?? null}
          onReact={(emoji) => actions.onReact?.(post, emoji)}
          onComment={() => actions.onComment?.(post)}
        />
      </View>
      )}
    </View>
  );
}

/** Tarjeta con foto: "pair" cuadrada (1:1; si la vecina no tiene texto, su imagen crece hasta igualar el alto) o "full" 16:9 con alto máximo de 220. */
export function MediaPostCard({ post, variant, colors, onPress }: { post: ProfilePostItem; variant: 'pair' | 'full'; colors: ProfilePostsColors; onPress?: OnPressPost }) {
  const c = colors.media;
  const [failed, setFailed] = useState(false);
  const pair = variant === 'pair';
  const hasText = post.body.trim().length > 0;
  const extraBadge = extraPhotosBadge(post.extraPhotos);
  return (
    <Pressable
      testID={pair ? 'profile-post-pair-card' : 'profile-post-full-card'}
      accessibilityRole="button"
      accessibilityLabel={postA11yLabel(post)}
      onPress={() => onPress?.(post)}
      style={({ pressed }) => [styles.mediaCard, pair ? styles.mediaPair : null, { backgroundColor: pressed && !hasText ? c.pressed : c.background }]}
    >
      {({ pressed }) => (
        <>
          <View style={[styles.imageBox, pair ? styles.imageSquare : styles.imageWide]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {failed || !post.imageUri ? (
              <View style={[StyleSheet.absoluteFill, styles.fallback, { backgroundColor: c.fallbackBackground }]}>
                <Feather name="image" size={24} color={c.fallbackIcon} />
              </View>
            ) : (
              <Image source={typeof post.imageUri === 'string' ? { uri: post.imageUri } : post.imageUri} style={StyleSheet.absoluteFill} contentFit="cover" onError={() => setFailed(true)} />
            )}
            {extraBadge ? (
              <View style={[styles.extraBadge, { backgroundColor: c.badgeBackground }]} pointerEvents="none">
                <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.extraBadgeText, { color: c.badgeText }]}>{extraBadge}</Text>
              </View>
            ) : null}
          </View>
          {hasText ? (
            <View style={[styles.strip, { backgroundColor: pressed ? c.pressed : c.background }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <Text
                maxFontSizeMultiplier={MAX_FONT}
                numberOfLines={pair ? 1 : 2}
                style={[styles.preview, { color: c.preview, fontSize: pair ? 13 : 14, lineHeight: pair ? 18 : 20 }]}
              >
                {post.body}
              </Text>
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

/** Separador de mes: "DICIEMBRE 2026" + línea fina que llena el resto. Decorativo. */
function MonthHeader({ year, month, colors }: { year: number; month: number; colors: ProfilePostsColors }) {
  return (
    <View style={styles.monthRow} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.monthText, { color: colors.journalText }]}>{monthLabel(year, month)}</Text>
      <View style={[styles.monthLine, { backgroundColor: colors.monthLine }]} />
    </View>
  );
}

/** Cierre del diario: adorno (línea + brote + línea), frase en serif cursiva y fecha de la primera publicación. */
function JournalEnd({ oldestCreatedAt, colors, isOwnProfile }: { oldestCreatedAt: string; colors: ProfilePostsColors; isOwnProfile: boolean }) {
  return (
    <View style={styles.end} importantForAccessibility="no-hide-descendants">
      <View style={styles.ornament} pointerEvents="none" accessible={false}>
        <View style={[styles.ornamentLine, { backgroundColor: colors.ornament }]} />
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={colors.ornament} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M12 21v-9" />
          <Path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z" />
        </Svg>
        <View style={[styles.ornamentLine, { backgroundColor: colors.ornament }]} />
      </View>
      <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.story, { color: colors.journalText }]}>{journalEndStory(isOwnProfile)}</Text>
      <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.firstPost, { color: colors.journalText }]}>{firstPostLabel(oldestCreatedAt)}</Text>
    </View>
  );
}

function Row({ row, colors, onPress, actions }: { row: ProfilePostRow; colors: ProfilePostsColors; onPress?: OnPressPost; actions: TextCardActions }) {
  switch (row.kind) {
    case 'month-header':
      return <MonthHeader year={row.year} month={row.month} colors={colors} />;
    case 'text-full':
      return <TextPostCard post={row.post} colors={colors} onPress={onPress} actions={actions} />;
    case 'media-full':
      return <MediaPostCard post={row.post} variant="full" colors={colors} onPress={onPress} />;
    case 'media-pair':
      return (
        <View style={styles.pairRow}>
          <MediaPostCard post={row.posts[0]} variant="pair" colors={colors} onPress={onPress} />
          <MediaPostCard post={row.posts[1]} variant="pair" colors={colors} onPress={onPress} />
        </View>
      );
    case 'journal-end':
      return <JournalEnd oldestCreatedAt={row.oldestCreatedAt} colors={colors} isOwnProfile={actions.isOwnProfile} />;
  }
}

/** Margen superior de cada fila: 0 la primera, 18 antes de un mes (salvo el primero), 10 tras el encabezado y entre tarjetas. */
function rowMarginTop(rows: readonly ProfilePostRow[], i: number): number {
  if (i === 0) return 0;
  const kind = rows[i].kind;
  if (kind === 'month-header') return 18;
  if (kind === 'journal-end') return 0;
  return GAP;
}

/** Lista agrupada. `total` es el total REAL (el encabezado solo se dibuja si se conoce; en la Galería es la cantidad de ejemplos). `reachedEnd` = ya no hay más páginas. */
export function ProfilePostRows({ posts, reachedEnd, holdLonePhoto, footer, total, onPressPost, isOwnProfile, myReactions, onReact, onComment, showComment }: { posts: readonly ProfilePostItem[]; reachedEnd: boolean; /** Ver `groupProfilePosts`: por defecto se retiene la última foto sola si no se llegó al final. */ holdLonePhoto?: boolean; /** Lo que va al final de la lista (indicador o aviso de error). */ footer?: React.ReactNode; total?: number; onPressPost?: OnPressPost } & TextCardActions) {
  const palette = useColors();
  const colors = profilePostsColors(palette);
  const rows = groupProfilePosts(posts, reachedEnd, { holdLonePhoto });
  const actions: TextCardActions = { isOwnProfile, myReactions, onReact, onComment, showComment };
  return (
    <View style={styles.list}>
      {typeof total === 'number' ? (
        <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.count, { color: colors.journalText }]}>{postsCountLabel(total)}</Text>
      ) : null}
      {rows.map((row, i) => (
        <View key={row.key} style={{ marginTop: rowMarginTop(rows, i) }}>
          <Row row={row} colors={colors} onPress={onPressPost} actions={actions} />
        </View>
      ))}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: PROFILE_POSTS_SIDE_MARGIN },
  count: { fontSize: 12, lineHeight: 16, fontFamily: 'Inter_500Medium', marginBottom: 12 },
  pairRow: { flexDirection: 'row', gap: GAP, alignItems: 'stretch' },

  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 0 },
  monthText: { fontSize: 11, lineHeight: 14, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.5 },
  monthLine: { flex: 1, height: 1 },

  textCard: { borderRadius: RADIUS, borderWidth: 1 },
  textContent: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 12 },
  // Las acciones tienen 10 de relleno interno: con 6 aquí su texto queda alineado a los 16 del contenido.
  textFooter: { paddingHorizontal: 6, paddingBottom: 6 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  date: { fontSize: 12, lineHeight: 16, fontFamily: 'Inter_400Regular' },
  bodyBox: { marginTop: 10, overflow: 'hidden' },
  body: { fontSize: 15, lineHeight: 22, fontFamily: 'Inter_400Regular', flexShrink: 1 },
  measureBox: { height: 0, overflow: 'hidden' },
  measure: { color: 'transparent' },
  topReaction: { marginLeft: 16, marginBottom: 2 },
  readMore: { marginTop: 4, fontSize: 13, lineHeight: 18, fontFamily: 'Inter_600SemiBold' },

  mediaCard: { borderRadius: RADIUS, overflow: 'hidden' },
  mediaPair: { flex: 1 },
  imageBox: { width: '100%' },
  imageSquare: { aspectRatio: 1, flexGrow: 1 },
  imageWide: { aspectRatio: 16 / 9, maxHeight: 220 },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  extraBadge: { position: 'absolute', top: 8, right: 8, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 8 },
  extraBadgeText: { fontSize: 12, lineHeight: 16, fontFamily: 'Inter_600SemiBold' },
  strip: { paddingVertical: 10, paddingHorizontal: 12 },
  preview: { fontFamily: 'Inter_600SemiBold' },

  end: { alignItems: 'center', paddingTop: 26, paddingBottom: 12 },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ornamentLine: { width: 56, height: 1 },
  story: { marginTop: 12, fontFamily: EDITORIAL_FONT, fontStyle: 'italic', fontSize: 22, lineHeight: 28, textAlign: 'center' },
  firstPost: { marginTop: 8, fontSize: 11, lineHeight: 14, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.5, textAlign: 'center' },
});
