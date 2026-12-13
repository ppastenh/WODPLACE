import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { SPACING } from '@/constants/spacing';
import { FONT_SIZE } from '@/constants/typography';

// Piezas compartidas por Comunidad y la ventana de comentarios (movidas tal cual desde app/community.tsx).

export function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('');
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return 'Ahora';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} h`;
  if (diff < 2_592_000_000) return `${Math.floor(diff / 86_400_000)} d`;
  return new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
}

/** Opens the tapped member's public profile — never for box-authored posts
 *  (those have no userId behind them). */
export function goToMemberProfile(userId: string, name: string) {
  router.push({ pathname: '/member/[id]', params: { id: userId, name } });
}

// ─── PostAvatar ───────────────────────────────────────────────────────────────

export function PostAvatar({ name, isBox, size = 40 }: { name: string; isBox?: boolean; size?: number }) {
  const colors = useColors();
  const circleStyle = { width: size, height: size, borderRadius: size / 2 };
  if (isBox) {
    return (
      <View style={[circleStyle, styles.avatarFallback, { backgroundColor: colors.navActive }]}>
        <Feather name="home" size={size * 0.44} color={colors.primaryForeground} />
      </View>
    );
  }
  return (
    <View style={[circleStyle, styles.avatarFallback, { backgroundColor: colors.secondary }]}>
      <Text style={[styles.initials, { color: colors.secondaryForeground, fontSize: size * 0.38 }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
}

// ─── CommentsLoadError ────────────────────────────────────────────────────────

/** Fallo al cargar los comentarios: se avisa y se puede reintentar (antes la hoja quedaba vacía, sin explicación). */
export function CommentsLoadError({ colors, onRetry }: { colors: ReturnType<typeof useColors>; onRetry: () => void }) {
  return (
    <View style={styles.emptyComments}>
      <Text style={[styles.emptyCommentsText, { color: colors.foreground }]}>No se pudieron cargar los comentarios.</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={({ pressed }) => [styles.commentsRetry, { backgroundColor: pressed ? colors.navActivePressed : colors.navActive }]}
      >
        <Text style={[styles.commentsRetryText, { color: colors.primaryForeground }]}>Reintentar</Text>
      </Pressable>
    </View>
  );
}


const styles = StyleSheet.create({
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: 'Inter_700Bold' },
  commentsRetry: { marginTop: SPACING.lg, paddingHorizontal: SPACING.xxl, paddingVertical: SPACING.md, borderRadius: 999 },
  commentsRetryText: { color: '#fff', fontSize: FONT_SIZE.md, fontFamily: 'Inter_700Bold' },
  emptyComments: { padding: SPACING.xxxl, alignItems: 'center' },
  emptyCommentsText: { fontSize: FONT_SIZE.md, fontFamily: 'Inter_500Medium' },
});
