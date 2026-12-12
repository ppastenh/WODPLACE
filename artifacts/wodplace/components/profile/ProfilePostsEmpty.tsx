import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { EDITORIAL_FONT } from '@/components/home/DailyQuoteCard';
import { EMPTY_ILLUSTRATION, EMPTY_ILLUSTRATION_HEIGHT, EMPTY_ILLUSTRATION_WIDTH, type IllustrationShape } from '@/components/profile/emptyIllustrationData';
import { EMPTY_BUTTON, EMPTY_DESCRIPTION, EMPTY_OTHER_PERSON, EMPTY_QUOTE, EMPTY_TITLE } from '@/components/profile/profileEmptyState';
import { PROFILE_POSTS_SIDE_MARGIN } from '@/components/profile/ProfilePostCards';
import { profilePostsColors } from '@/components/profile/profilePostsColors';
import { useColors } from '@/hooks/useColors';

const MAX_FONT = 1.3;

function Shape({ s }: { s: IllustrationShape }) {
  switch (s.k) {
    case 'circle':
      return <Circle cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} stroke={s.stroke} strokeWidth={s.strokeWidth} />;
    case 'rect':
      return <Rect x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx} fill={s.fill} stroke={s.stroke} strokeWidth={s.strokeWidth} />;
    case 'path':
      return <Path d={s.d} fill={s.fill} stroke={s.stroke} strokeWidth={s.strokeWidth} strokeLinecap={s.linecap} strokeLinejoin={s.linejoin} />;
    case 'g':
      return (
        <G transform={s.transform} fill={s.fill} stroke={s.stroke} strokeWidth={s.strokeWidth} strokeLinecap={s.linecap} strokeLinejoin={s.linejoin}>
          {s.children.map((c, i) => (
            <Shape key={i} s={c} />
          ))}
        </G>
      );
  }
}

/** Ilustración decorativa (160 × 120): sin accesibilidad y sin tomar toques. */
export function EmptyIllustration() {
  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={EMPTY_ILLUSTRATION_WIDTH} height={EMPTY_ILLUSTRATION_HEIGHT} viewBox={`0 0 ${EMPTY_ILLUSTRATION_WIDTH} ${EMPTY_ILLUSTRATION_HEIGHT}`}>
        {EMPTY_ILLUSTRATION.map((s, i) => (
          <Shape key={i} s={s} />
        ))}
      </Svg>
    </View>
  );
}

/**
 * Estado vacío de "Mis publicaciones" (rediseño, pedido 2). Mi perfil: ilustración, título, descripción, botón "Crear mi primera publicación"
 * y frase. Perfil de otra persona (`isOwnProfile` falso): solo ilustración y "Aún no hay publicaciones.". El botón solo avisa con `onCreate`
 * (abrir el creador de Comunidad se conecta después). Cuándo mostrarlo lo decide `getPostsViewState` (no se conecta todavía).
 * Va con 24 dp de aire arriba (bajo el selector) y 32 abajo.
 */
export function ProfilePostsEmpty({ isOwnProfile, onCreate }: { isOwnProfile: boolean; onCreate?: () => void }) {
  const palette = useColors();
  const e = profilePostsColors(palette).empty;
  return (
    <View style={styles.wrap}>
      <EmptyIllustration />
      {isOwnProfile ? (
        <>
          <Text maxFontSizeMultiplier={MAX_FONT} accessibilityRole="header" style={[styles.title, { color: e.title }]}>{EMPTY_TITLE}</Text>
          <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.description, { color: e.body }]}>{EMPTY_DESCRIPTION}</Text>
          {onCreate ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={EMPTY_BUTTON}
            onPress={onCreate}
            style={({ pressed }) => [styles.button, { backgroundColor: pressed ? e.buttonPressed : e.buttonBackground }]}
          >
            <Feather name="plus" size={18} color={e.buttonIcon} />
            <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.buttonText, { color: e.buttonText }]}>{EMPTY_BUTTON}</Text>
          </Pressable>
          ) : null}
          <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.quote, { color: e.quote }]}>{EMPTY_QUOTE}</Text>
        </>
      ) : (
        <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.other, { color: e.body }]}>{EMPTY_OTHER_PERSON}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 24, paddingBottom: 32, paddingHorizontal: PROFILE_POSTS_SIDE_MARGIN },
  title: { marginTop: 16, fontSize: 20, lineHeight: 26, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  description: { marginTop: 8, fontSize: 14, lineHeight: 21, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  // Alto 48 (sube si la letra crece: el texto nunca se corta).
  button: { marginTop: 20, alignSelf: 'stretch', minHeight: 48, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonText: { flexShrink: 1, fontSize: 15, lineHeight: 20, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  quote: { marginTop: 16, fontFamily: EDITORIAL_FONT, fontStyle: 'italic', fontSize: 15, lineHeight: 22, textAlign: 'center' },
  other: { marginTop: 16, fontSize: 14, lineHeight: 21, fontFamily: 'Inter_400Regular', textAlign: 'center' },
});
