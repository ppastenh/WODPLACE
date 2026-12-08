import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useDarkColors } from '@/hooks/useDarkColors';
import { useTheme } from '@/context/ThemeContext';
import { RADIUS } from '@/constants/radius';

interface SkeletonProps {
  width: number | `${number}%`;
  height: number | `${number}%`;
  borderRadius?: number;
  /** See Badge.tsx's comment -- the caller's screen decides the palette. */
  palette?: 'light' | 'dark';
  /** Color de relleno propio (un token de la paleta). Sin él se usa el de siempre (`muted`). */
  color?: string;
  /** Duración de un ciclo completo del pulso en ms. Sin él: 1400 (como siempre). */
  cycleMs?: number;
  /** Si es true y el teléfono tiene "reducir movimiento", el esqueleto se queda quieto. Sin él: se mueve siempre (como siempre). */
  respectReducedMotion?: boolean;
}

/**
 * Pulsing placeholder bar. Plain `Animated` (not Reanimated) and no new
 * native dependency -- this round must not require another EAS build.
 */
export function Skeleton({ width, height, borderRadius = RADIUS.sm, palette = 'light', color, cycleMs = 1400, respectReducedMotion = false }: SkeletonProps) {
  const light = useColors();
  const dark = useDarkColors();
  const colors = palette === 'dark' ? dark : light;
  const { mode } = useTheme();
  // En el tema oscuro `muted` (#181A1D) es MÁS oscuro que la tarjeta (#24262A) y el esqueleto casi no se ve (1,15:1);
  // `inputBorder` es un token existente más claro que la tarjeta (3,23:1). En claro y en las islas oscuras (palette="dark")
  // no cambia nada.
  const fill = color ?? (palette !== 'dark' && mode === 'dark' ? colors.inputBorder : colors.muted);

  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    if (!respectReducedMotion) return;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduceMotion(v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      alive = false;
      sub.remove();
    };
  }, [respectReducedMotion]);

  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (respectReducedMotion && reduceMotion) {
      pulse.setValue(1);
      return;
    }
    const half = cycleMs / 2;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: half,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.4,
          duration: half,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, cycleMs, respectReducedMotion, reduceMotion]);

  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: fill,
        opacity: pulse,
      }}
    />
  );
}
