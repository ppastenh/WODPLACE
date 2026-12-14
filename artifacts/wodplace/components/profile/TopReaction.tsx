import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { reactionName } from '@/components/profile/postReactions';

/**
 * REACCIÓN DESTACADA: UN solo emoji, el que más recibió la publicación (se elige con `topReaction`/`topReactionOf` de postReactions.ts; la cantidad se
 * usa solo por dentro). SIN número, nunca. Si no hay, no se dibuja nada (sin espacio reservado). Tamaño 16. Decorativa para el lector: un solo
 * rótulo "Reacción destacada: [nombre]" en la fila; el emoji queda oculto para él. PRINCIPIO DE WODPLACE (DECISIONES-DISENO.md).
 */
export function TopReaction({ emoji, style }: { emoji: string | null | undefined; style?: object }) {
  if (!emoji) return null;
  return (
    <View testID="top-reaction" accessible accessibilityLabel={`Reacción destacada: ${reactionName(emoji)}`} style={[styles.row, style]}>
      <Text importantForAccessibility="no" accessibilityElementsHidden style={styles.emoji}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignSelf: 'flex-start', minHeight: 22, justifyContent: 'center' },
  emoji: { fontSize: 16, lineHeight: 22 },
});
