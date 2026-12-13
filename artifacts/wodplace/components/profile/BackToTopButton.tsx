import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

/**
 * Botón redondo flotante "Volver arriba" (Perfil). 44 dp, grafito, flecha cobre claro de 20 dp; presionado SÓLIDO (#2E2F35), nunca opacidad.
 * El que lo usa decide cuándo se ve (`visible`) y qué hace al tocarlo (`onPress`: ir al inicio de la lista).
 */
export function BackToTopButton({ visible, onPress }: { visible: boolean; onPress: () => void }) {
  const colors = useColors();
  if (!visible) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Volver arriba"
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: pressed ? colors.nextClassCardPressed : colors.nextClassCard }]}
    >
      <Feather name="arrow-up" size={20} color={colors.charcoalAccentLight} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { position: 'absolute', right: 16, bottom: 12, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
