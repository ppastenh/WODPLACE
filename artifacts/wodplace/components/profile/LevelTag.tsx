import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { levelStreakColors } from '@/components/home/levelStreakColors';
import { levelText, levelView, rankFontSize } from '@/components/home/levelStreakModel';
import { useColors } from '@/hooks/useColors';

/**
 * Etiqueta de nivel de Perfil con el MISMO estilo de la tarjeta "Tu nivel" de Inicio (escudo de cobre, "Tu nivel" en gris cálido y el rango en
 * Anton crema), en versión chica y sin toque. Usa los modelos y colores de Inicio (levelStreakModel / levelStreakColors); el escudo se
 * redibuja aquí porque el de Inicio no se exporta y no se toca Inicio. `background` lo pone quien la usa (grafito sobre la crema, carbón
 * sobre el grafito). Decorativa salvo el texto: el escudo no tapa toques ni lo leen los lectores de pantalla.
 */
const SHIELD_PATH = 'M17 2 L31 7 V19 C31 28 25 34 17 36.5 C9 34 3 28 3 19 V7 Z';
const SHIELD = { w: 28, h: 31 };

/** `label`: "Tu nivel" en mi Perfil; "Nivel" en el de otra persona. */
export function LevelTag({ rank, background, label = 'Tu nivel' }: { rank: string | null | undefined; background: string; label?: string }) {
  const colors = useColors();
  const c = levelStreakColors(colors);
  const text = levelText(levelView(rank));
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${text}`}
      style={[styles.tag, { backgroundColor: background, borderColor: c.detail }]}
    >
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.shield}>
        <Svg width={SHIELD.w} height={SHIELD.h} viewBox="0 0 34 38">
          <Path d={SHIELD_PATH} fill={c.badgeFill} stroke={c.badgeBorder} strokeWidth={1.6} strokeLinejoin="round" />
        </Svg>
        <View style={styles.shieldIcon}>
          <Feather name="shield" size={11} color={c.icon} />
        </View>
      </View>
      <View importantForAccessibility="no-hide-descendants">
        <Text style={[styles.label, { color: c.secondary }]}>{label}</Text>
        <Text style={[styles.value, { color: c.primary, fontSize: rankFontSize(text, 17) }]} numberOfLines={1} ellipsizeMode="clip">
          {text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 14,
  },
  shield: { width: SHIELD.w, height: SHIELD.h, alignItems: 'center', justifyContent: 'center' },
  shieldIcon: { position: 'absolute' },
  label: { fontSize: 11, lineHeight: 13, fontFamily: 'Inter_600SemiBold' },
  value: { fontFamily: 'Anton_400Regular', includeFontPadding: false, lineHeight: 21 },
});
