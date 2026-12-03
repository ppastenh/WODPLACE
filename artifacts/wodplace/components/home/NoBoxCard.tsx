import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { AVISO_BORDER_WIDTH, avisoBorderColor } from '@/components/home/avisoBorderSpec';
import { readLayout } from '@/components/home/layoutEvents';
import { noBoxColors } from '@/components/home/noBoxCardColors';
import { useColors } from '@/hooks/useColors';
import { RADIUS } from '@/constants/radius';
import { SPACING } from '@/constants/spacing';

/**
 * TARJETA "TODAVÍA NO TIENES UN BOX" de Inicio (decisión (ac) de DECISIONES-DISENO.md): grafito con la FOTO de una textura de concreto en tono grafito de fondo (home-fondo-sin-box.jpg, pedido 62; créditos en CREDITOS-IMAGENES.md), ícono en un círculo con borde de cobre a la izquierda del título (una sola fila: tarjeta compacta), título en Anton crema, subtítulo en gris cálido
 * y un botón ancho de cobre #B98250 con texto carbón #0D0F10. Mismos textos y mismo botón que la tarjeta anterior (ya borrada): el botón abre la ventana para unirse (JoinBoxModal) con el mismo evento.
 * Presionado SÓLIDO (cobre claro #C79A6B), nunca opacidad; el botón mide 48 dp de alto como mínimo; los adornos van en Views con pointerEvents="none" (nunca en un Text). Es de claro fijo, como todo Inicio.
 */
type Props = { onPress: () => void };

type Parameter0 = Parameters<typeof readLayout>[0];

// Fondo fijo (decisión (ac)): foto de concreto en tono grafito con tope de claridad (#353535), medida en noBoxBackdropSpec.ts. Reemplaza al grafito liso y a los rombos del moleteado.
const FONDO_SIN_BOX = require('@/assets/images/home/home-fondo-sin-box.jpg');

export function NoBoxCard({ onPress }: Props) {
  const colors = useColors();
  const c = noBoxColors(colors);
  const borderColor = avisoBorderColor('sinbox', colors as unknown as Record<string, string>);
  // Alto medido (solo desarrollo). El evento se lee de forma SINCRÓNICA (readLayout) y solo después se usa setState.
  const [boxH, setBoxH] = useState(0);
  const onLayout = __DEV__
    ? (e: Parameter0) => {
        const m = readLayout(e);
        if (!m) return;
        const height = Math.round(m.height);
        setBoxH(height);
      }
    : undefined;
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };
  return (
    <View onLayout={onLayout} style={[styles.card, { backgroundColor: c.background, borderColor }]}>
      <Fondo />
      <View style={styles.header}>
        <View style={[styles.iconCircle, { borderColor: c.circleBorder }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Feather name="key" size={18} color={c.icon} />
        </View>
        <Text style={[styles.title, { color: c.primary }]} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
          Todavía no tienes un box
        </Text>
      </View>
      <Text style={[styles.subtitle, { color: c.secondary }]} maxFontSizeMultiplier={1.3}>
        Ingresa el código de invitación que te dio tu box para unirte y desbloquear el resto de la app.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ingresar código de invitación"
        onPress={handlePress}
        style={({ pressed }) => [styles.button, { backgroundColor: pressed ? c.buttonPressed : c.button }]}
      >
        <Feather name="plus-circle" size={18} color={c.buttonText} />
        <Text style={[styles.buttonText, { color: c.buttonText }]} maxFontSizeMultiplier={1.3}>
          Ingresar código de invitación
        </Text>
      </Pressable>
      {__DEV__ ? (
        <View pointerEvents="none" style={styles.devBadge}>
          <Text style={styles.devBadgeText}>{`Alto: ${boxH} dp`}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Foto de fondo: llena la tarjeta (se recorta con sus esquinas redondeadas), decorativa: en un View con pointerEvents="none", oculta a lectores. */
function Fondo() {
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      <Image source={FONDO_SIN_BOX} style={StyleSheet.absoluteFill} contentFit="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RADIUS.xl, padding: SPACING.xl, gap: SPACING.sm2, overflow: 'hidden', borderWidth: AVISO_BORDER_WIDTH },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, lineHeight: 24, fontFamily: 'Anton_400Regular' },
  subtitle: { fontSize: 11, lineHeight: 17, fontFamily: 'Inter_500Medium' },
  button: { minHeight: 48, borderRadius: 999, paddingHorizontal: 20, paddingVertical: SPACING.sm2, marginTop: SPACING.xs2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm2 },
  // Sin tope de líneas: si no cabe en una, pasa a dos líneas centradas dentro del botón (nunca con "…").
  buttonText: { flexShrink: 1, fontSize: 15, lineHeight: 20, textAlign: 'center', fontFamily: 'Inter_600SemiBold' },
  // Solo __DEV__ (texto de depuración con el alto medido).
  devBadge: { position: 'absolute', right: 6, top: 4, backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4 },
  devBadgeText: { fontSize: 9, color: '#FFFFFF', fontFamily: 'Inter_600SemiBold' },
});
