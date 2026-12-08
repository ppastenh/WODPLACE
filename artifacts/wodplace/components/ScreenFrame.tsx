import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CharcoalHeader } from '@/components/CharcoalHeader';
import { useColors } from '@/hooks/useColors';
import { RADIUS } from '@/constants/radius';

/**
 * MARCO DE LAS PANTALLAS INTERNAS (decisión de Pía, 2026-12-07): cabecera de carbón (CharcoalHeader) y, debajo, la superficie crema con
 * las esquinas superiores redondeadas de Inicio, que ocupa el resto de la pantalla. El contenido (normalmente un ScrollView) va dentro.
 * No hace consultas ni tiene reglas: solo dibuja el marco.
 */
interface ScreenFrameProps {
  onMenu?: () => void;
  menuOpen?: boolean;
  onBack?: () => void;
  showBell?: boolean;
  children: React.ReactNode;
}

export function ScreenFrame({ onMenu, menuOpen, onBack, showBell, children }: ScreenFrameProps) {
  const colors = useColors();
  return (
    <View style={[styles.root, { backgroundColor: colors.charcoal }]}>
      <CharcoalHeader onMenu={onMenu} menuOpen={menuOpen} onBack={onBack} showBell={showBell} />
      <View style={[styles.surface, { backgroundColor: colors.cream }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  surface: {
    flex: 1,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    overflow: 'hidden',
  },
});
