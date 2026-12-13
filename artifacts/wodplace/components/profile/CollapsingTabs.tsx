import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { useReduceMotion } from '@/components/profile/useReduceMotion';
import { SPACING } from '@/constants/spacing';

/**
 * Selector de Perfil que se achica (rediseño). Normal: cápsula con texto (igual que SegmentedControl). Compacto: cápsula de solo íconos
 * (calendar / edit-3), cada uno con área táctil de 44 dp (ícono 16, píldora visible 36x32, cápsula de 40 de alto; el resto del área es hitSlop) y su label de accesibilidad. Mismos colores; la pestaña activa en cobre; presionado
 * SÓLIDO, nunca opacidad. `compact` lo decide la pantalla según el scroll. Con "reducir movimiento" el cambio es inmediato.
 */
export type CollapsingTabOption = {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  /** Ícono propio (p. ej. la pesa de Progreso) en vez del de Feather; recibe el color y el tamaño del ícono compacto. */
  renderIcon?: (color: string, size: number) => React.ReactNode;
};

const TOUCH = 44;
const FULL_SEGMENT_HEIGHT = 37; // 10 + línea de 17 + 10, como el selector de siempre
const COMPACT_SEGMENT_HEIGHT = 32; // visible; el área táctil sigue en 44 (hitSlop vertical + ancho de 44)
const COMPACT_SEGMENT_MARGIN = 4; // a cada lado: ícono visible de 36 dp de ancho dentro del área de 44
const COMPACT_ICON = 16;
const FULL_MARGIN = 12; // arriba (contra la tarjeta) y abajo (contra el contenido) con texto
const COMPACT_MARGIN = 6; // lo mismo en la versión de íconos (el hitSlop de 6 llega justo al borde, sin pasarse)
const HIT_SLOP = { top: (TOUCH - COMPACT_SEGMENT_HEIGHT) / 2, bottom: (TOUCH - COMPACT_SEGMENT_HEIGHT) / 2 }; // 6 + 32 + 6 = 44
const DURATION = 220;

export function CollapsingTabs({ options, value, onChange, compact }: { options: CollapsingTabOption[]; value: string; onChange: (key: string) => void; compact: boolean }) {
  const a = useAgendaColors();
  const reduce = useReduceMotion();
  const [fullWidth, setFullWidth] = useState(0);
  const progress = useRef(new Animated.Value(compact ? 1 : 0)).current;

  useEffect(() => {
    if (reduce) {
      progress.setValue(compact ? 1 : 0);
      return;
    }
    Animated.timing(progress, { toValue: compact ? 1 : 0, duration: DURATION, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [compact, reduce, progress]);

  const compactWidth = options.length * TOUCH + SPACING.xs2 * 2;
  const width = fullWidth > 0 ? progress.interpolate({ inputRange: [0, 1], outputRange: [fullWidth, compactWidth] }) : undefined;
  const segHeight = progress.interpolate({ inputRange: [0, 1], outputRange: [FULL_SEGMENT_HEIGHT, COMPACT_SEGMENT_HEIGHT] });
  const outerMargin = progress.interpolate({ inputRange: [0, 1], outputRange: [FULL_MARGIN, COMPACT_MARGIN] });
  const segMargin = progress.interpolate({ inputRange: [0, 1], outputRange: [0, COMPACT_SEGMENT_MARGIN] });
  const textOpacity = progress.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0], extrapolate: 'clamp' });
  const iconOpacity = progress.interpolate({ inputRange: [0.5, 1], outputRange: [0, 1], extrapolate: 'clamp' });

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && w !== fullWidth) setFullWidth(w);
  };

  return (
    <Animated.View onLayout={onLayout} style={[styles.outer, { marginTop: outerMargin, marginBottom: outerMargin }]}>
      <Animated.View accessibilityRole="tablist" style={[styles.container, { backgroundColor: a.card }, width !== undefined ? { width, alignSelf: 'center' } : { alignSelf: 'stretch' }]}>
        {options.map((option) => {
          const active = option.key === value;
          const fg = active ? a.buttonText : a.cardTextMuted;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="tab"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option.key)}
              hitSlop={HIT_SLOP}
              style={styles.segmentHit}
            >
              {({ pressed }) => (
                <Animated.View
                  style={[
                    styles.segment,
                    { height: segHeight, marginHorizontal: segMargin, backgroundColor: active ? (pressed ? a.buttonPressed : a.button) : pressed ? a.cardPressed : 'transparent' },
                  ]}
                >
                  <Animated.View style={{ opacity: textOpacity }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                    <Text numberOfLines={1} style={[styles.label, { color: fg }]}>{option.label}</Text>
                  </Animated.View>
                  <Animated.View style={[styles.iconWrap, { opacity: iconOpacity }]} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                    {option.renderIcon ? option.renderIcon(fg, COMPACT_ICON) : <Feather name={option.icon} size={COMPACT_ICON} color={fg} />}
                  </Animated.View>
                </Animated.View>
              )}
            </Pressable>
          );
        })}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: { alignSelf: 'stretch', alignItems: 'center' },
  container: { flexDirection: 'row', borderRadius: 999, padding: SPACING.xs2 },
  segmentHit: { flex: 1, minWidth: TOUCH, justifyContent: 'center' },
  segment: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  iconWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
