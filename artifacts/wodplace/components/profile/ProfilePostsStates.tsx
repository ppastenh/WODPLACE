import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ERROR_BODY, ERROR_MORE, ERROR_RETRY, ERROR_TITLE, LOADING_LABEL, LOADING_MORE_LABEL } from '@/components/profile/profileEmptyState';
import { PROFILE_POSTS_SIDE_MARGIN } from '@/components/profile/ProfilePostCards';
import { profilePostsColors } from '@/components/profile/profilePostsColors';
import { Skeleton } from '@/components/ui/Skeleton';
import { useColors } from '@/hooks/useColors';

const MAX_FONT = 1.3;
const GAP = 10;
const RADIUS = 16;
/** Un ciclo del pulso de los esqueletos: ~1200 ms. */
const CYCLE_MS = 1200;

type Palette = ReturnType<typeof profilePostsColors>;

function Bar({ width, height, radius, color }: { width: number | `${number}%`; height: number | `${number}%`; radius: number; color: string }) {
  return <Skeleton width={width} height={height} borderRadius={radius} color={color} cycleMs={CYCLE_MS} respectReducedMotion />;
}

function TextCardSkeleton({ colors, lines }: { colors: Palette; lines: (`${number}%`)[] }) {
  const k = colors.skeleton;
  return (
    <View style={[styles.textCard, { backgroundColor: k.cardBackground, borderColor: k.cardBorder }]}>
      <Bar width={80} height={10} radius={5} color={k.bar} />
      <View style={styles.lines}>
        {lines.map((w, i) => (
          <Bar key={i} width={w} height={12} radius={6} color={k.line} />
        ))}
      </View>
    </View>
  );
}

/**
 * Esqueletos de la PRIMERA carga (decorativos): mismo margen lateral (20) y separaciones (10) que la grilla real. Barra de mes, tarjeta de
 * texto, par de fotos 1:1 y otra tarjeta de texto. Se anuncia UNA vez como "Cargando tus publicaciones"; las piezas no se anuncian.
 */
export function PostsLoadingSkeleton() {
  const colors = profilePostsColors(useColors());
  const k = colors.skeleton;
  return (
    <View style={styles.list} accessible accessibilityLabel={LOADING_LABEL} accessibilityRole="progressbar" accessibilityLiveRegion="polite">
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none">
        <View style={styles.monthBar}>
          <Bar width={90} height={10} radius={5} color={k.bar} />
        </View>
        <TextCardSkeleton colors={colors} lines={['100%', '92%', '60%']} />
        <View style={[styles.pair, { marginTop: GAP }]}>
          <View style={styles.square}>
            <Bar width="100%" height="100%" radius={RADIUS} color={k.bar} />
          </View>
          <View style={styles.square}>
            <Bar width="100%" height="100%" radius={RADIUS} color={k.bar} />
          </View>
        </View>
        <View style={{ marginTop: GAP }}>
          <TextCardSkeleton colors={colors} lines={['100%', '70%']} />
        </View>
      </View>
    </View>
  );
}

/** Pantalla de error SIN datos: ícono, título, texto y "Reintentar". 32 dp bajo el selector. */
export function PostsErrorScreen({ onRetry }: { onRetry?: () => void }) {
  const s = profilePostsColors(useColors()).status;
  return (
    <View style={styles.errorWrap}>
      <View style={[styles.errorCircle, { borderColor: s.icon }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Feather name="wifi-off" size={28} color={s.icon} />
      </View>
      <Text maxFontSizeMultiplier={MAX_FONT} accessibilityRole="header" style={[styles.errorTitle, { color: s.title }]}>{ERROR_TITLE}</Text>
      <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.errorBody, { color: s.body }]}>{ERROR_BODY}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ERROR_RETRY}
        onPress={() => onRetry?.()}
        style={({ pressed }) => [styles.retry, { borderColor: s.buttonBorder, backgroundColor: pressed ? s.buttonPressed : 'transparent' }]}
      >
        <Feather name="refresh-cw" size={16} color={s.buttonText} />
        <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.retryText, { color: s.buttonText }]}>{ERROR_RETRY}</Text>
      </Pressable>
    </View>
  );
}

/** Al final de la lista: cargando la página siguiente. */
export function PostsFooterLoading() {
  const s = profilePostsColors(useColors()).status;
  return (
    <View style={styles.footerLoading}>
      <ActivityIndicator size="small" color={s.spinner} accessibilityLabel={LOADING_MORE_LABEL} />
    </View>
  );
}

/** Al final de la lista: falló la página siguiente (o la recarga). Las publicaciones ya cargadas no se tocan. */
export function PostsFooterError({ onRetry }: { onRetry?: () => void }) {
  const s = profilePostsColors(useColors()).status;
  return (
    <View style={styles.footerError}>
      <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.footerText, { color: s.body }]}>{ERROR_MORE}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ERROR_RETRY}
        onPress={() => onRetry?.()}
        style={({ pressed }) => [styles.link, { backgroundColor: pressed ? s.linkPressed : 'transparent' }]}
      >
        {({ pressed }) => (
          <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.linkText, { color: pressed ? s.linkPressedText : s.link }]}>{ERROR_RETRY}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: PROFILE_POSTS_SIDE_MARGIN },
  monthBar: { marginBottom: 18 },
  textCard: { borderRadius: RADIUS, borderWidth: 1, padding: 16 },
  lines: { marginTop: 14, gap: 8 },
  pair: { flexDirection: 'row', gap: GAP },
  square: { flex: 1, aspectRatio: 1, borderRadius: RADIUS, overflow: 'hidden' },

  errorWrap: { alignItems: 'center', paddingTop: 32, paddingBottom: 32, paddingHorizontal: PROFILE_POSTS_SIDE_MARGIN },
  errorCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  errorTitle: { marginTop: 14, fontSize: 16, lineHeight: 22, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  errorBody: { marginTop: 6, fontSize: 14, lineHeight: 20, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  retry: { marginTop: 18, minHeight: 44, paddingHorizontal: 20, borderRadius: 12, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  retryText: { fontSize: 15, lineHeight: 20, fontFamily: 'Inter_600SemiBold' },

  footerLoading: { paddingVertical: 20, alignItems: 'center' },
  footerError: { alignItems: 'center', paddingVertical: 12, paddingHorizontal: PROFILE_POSTS_SIDE_MARGIN },
  footerText: { fontSize: 13, lineHeight: 18, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  link: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontSize: 13, lineHeight: 18, fontFamily: 'Inter_600SemiBold' },
});
