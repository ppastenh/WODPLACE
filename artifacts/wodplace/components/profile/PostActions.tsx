import React, { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { BUBBLE_EMOJI_AREA, BUBBLE_HEIGHT, BUBBLE_ITEM_WIDTH, BUBBLE_WIDTH, DEFAULT_REACTION, POST_REACTIONS, bubblePosition, emojiToSendOnPick, emojiToSendOnTap, reactionName } from '@/components/profile/postReactions';
import { useReduceMotion } from '@/components/profile/useReduceMotion';
import type { ProfilePostsColors } from '@/components/profile/profilePostsColors';

const MAX_FONT = 1.3;
/** Duración total del latido del ícono de "Apoyar" (sube y baja). */
export const BEAT_MS = 250;

/**
 * Pie de la tarjeta de texto (Mis publicaciones, rediseño): acciones SIN números. Perfil de otra persona: "Apoyar" a la izquierda y "Comentar"
 * a la derecha. Mi perfil: solo "Comentar", también a la derecha. "Apoyar" sin reacción lleva un corazón VACÍO (solo contorno); con la reacción por defecto, un corazón
 * LLENO rojo; con otra reacción de la burbuja, ese emoji y su nombre. Reaccionado se distingue SOLO por el ícono y el texto: sin cápsula, borde ni sombra, y el botón no se mueve. El botón no tiene fondo, ni en reposo ni al presionar (excepción consciente a la regla de presionado sólido, ver DECISIONES-DISENO.md): la señal es un latido breve del ícono (1 → 1,25 → 1 en ~250 ms) al apoyar o cambiar de reacción; al quitarla vuelve a vacío sin animación; con 'reducir movimiento' solo cambia el color. Un toque en "Apoyar" apoya con 💪 (o quita la reacción si ya hay una); mantener presionado (o la acción accesible
 * "Elegir reacción") abre una burbuja con las 5 reacciones. El componente no llama a ninguna API: avisa con `onReact` / `onComment`.
 */
export function PostActions({
  colors,
  isOwnProfile,
  myReaction,
  onReact,
  onComment,
}: {
  colors: ProfilePostsColors;
  isOwnProfile: boolean;
  /** Emoji con el que YO reaccioné, o null. */
  myReaction: string | null;
  /** Emoji a mandar al servidor (si ya es el tuyo, el servidor la quita). */
  onReact?: (emoji: string) => void;
  onComment?: () => void;
}) {
  const c = colors.text;
  const [bubbleAt, setBubbleAt] = useState<{ left: number; top: number } | null>(null);
  const anchorRef = useRef<View>(null);
  const { width } = useWindowDimensions();
  const reduce = useReduceMotion();
  const beat = useSharedValue(1);
  const prevReaction = useRef(myReaction);
  // Latido del ícono: solo al pasar a una reacción distinta (apoyar o cambiar de emoji), nunca al quitarla ni al dibujar por primera vez.
  React.useEffect(() => {
    const before = prevReaction.current;
    prevReaction.current = myReaction;
    if (myReaction && myReaction !== before && !reduce) beat.value = withSequence(withTiming(1.25, { duration: BEAT_MS / 2 }), withTiming(1, { duration: BEAT_MS / 2 }));
    else beat.value = 1;
  }, [myReaction, reduce, beat]);
  const beatStyle = useAnimatedStyle(() => ({ transform: [{ scale: beat.value }] }));

  const openBubble = () => {
    anchorRef.current?.measureInWindow((x, y, _w, h) => setBubbleAt(bubblePosition({ x, y, height: h }, width)));
  };
  const pick = (emoji: string) => {
    setBubbleAt(null);
    const toSend = emojiToSendOnPick(myReaction, emoji);
    if (toSend) onReact?.(toSend);
  };

  return (
    <View style={[styles.row, { justifyContent: isOwnProfile ? 'flex-end' : 'space-between' }]} testID="post-actions-row">
      {!isOwnProfile ? (
        <Pressable
          ref={anchorRef}
          accessibilityRole="button"
          accessibilityLabel={myReaction ? `Quitar reacción ${reactionName(myReaction)}` : 'Apoyar publicación'}
          accessibilityHint="Mantén presionado para elegir otra reacción"
          accessibilityActions={[{ name: 'chooseReaction', label: 'Elegir reacción' }]}
          onAccessibilityAction={(e) => e.nativeEvent.actionName === 'chooseReaction' && openBubble()}
          onPress={() => onReact?.(emojiToSendOnTap(myReaction))}
          onLongPress={openBubble}
          delayLongPress={350}
          style={styles.button}
        >
          <Animated.View style={beatStyle}>
            {myReaction && myReaction !== DEFAULT_REACTION ? (
              <Text maxFontSizeMultiplier={MAX_FONT} style={styles.emoji}>{myReaction}</Text>
            ) : (
              <Heart filled={myReaction === DEFAULT_REACTION} outline={c.action} fill={c.heartFilled} />
            )}
          </Animated.View>
          <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.label, { color: c.action }]}>{reactionName(myReaction ?? DEFAULT_REACTION)}</Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Comentar publicación"
        onPress={() => onComment?.()}
        style={({ pressed }) => [styles.button, { backgroundColor: pressed ? c.actionPressed : 'transparent' }]}
      >
        <Feather name="message-circle" size={15} color={c.action} />
        <Text maxFontSizeMultiplier={MAX_FONT} style={[styles.label, { color: c.action }]}>Comentar</Text>
      </Pressable>

      <Modal transparent visible={bubbleAt !== null} animationType="fade" onRequestClose={() => setBubbleAt(null)}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Cerrar reacciones" onPress={() => setBubbleAt(null)}>
          {bubbleAt ? (
            <View style={[styles.bubble, { left: bubbleAt.left, top: bubbleAt.top, backgroundColor: colors.bubble.background }]}>
              {POST_REACTIONS.map((r) => (
                <BubbleEmoji key={r.emoji} emoji={r.emoji} name={r.name} description={r.description} labelColor={colors.bubble.label} selected={myReaction === r.emoji} highlight={colors.bubble.highlight} onPick={pick} />
              ))}
            </View>
          ) : null}
        </Pressable>
      </Modal>
    </View>
  );
}

/** Corazón de "Apoyar": vacío (solo contorno, color de la acción) o lleno (rojo). Decorativo: el botón ya tiene su label. */
function Heart({ filled, outline, fill }: { filled: boolean; outline: string; fill: string }) {
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill={filled ? fill : 'none'} stroke={filled ? fill : outline} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </Svg>
    </View>
  );
}

function BubbleEmoji({ emoji, name, description, labelColor, selected, highlight, onPick }: { emoji: string; name: string; description: string; labelColor: string; selected: boolean; highlight: string; onPick: (e: string) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={description}
      accessibilityState={{ selected }}
      onPress={() => onPick(emoji)}
      style={styles.bubbleItem}
    >
      {({ pressed }) => (
        <>
          <View style={[styles.bubbleEmojiBox, { backgroundColor: pressed || selected ? highlight : 'transparent' }]}>
            <Text style={[styles.bubbleEmoji, { transform: [{ scale: pressed ? 1.2 : 1 }] }]}>{emoji}</Text>
          </View>
          <Text maxFontSizeMultiplier={MAX_FONT} numberOfLines={1} style={[styles.bubbleName, { color: labelColor }]}>{name}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: 18 },
  button: { minHeight: 44, minWidth: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 10, borderRadius: 22 },
  emoji: { fontSize: 15, lineHeight: 20 },
  label: { fontSize: 13, lineHeight: 18, fontFamily: 'Inter_600SemiBold' },
  bubble: { position: 'absolute', width: BUBBLE_WIDTH, height: BUBBLE_HEIGHT, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  bubbleItem: { width: BUBBLE_ITEM_WIDTH, alignItems: 'center' },
  bubbleName: { marginTop: 2, fontSize: 11, lineHeight: 14, fontFamily: 'Inter_500Medium' },
  bubbleEmojiBox: { width: BUBBLE_EMOJI_AREA, height: BUBBLE_EMOJI_AREA, borderRadius: BUBBLE_EMOJI_AREA / 2, alignItems: 'center', justifyContent: 'center' },
  bubbleEmoji: { fontSize: 26, lineHeight: 32 },
});
