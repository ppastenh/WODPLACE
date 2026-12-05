import React from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AutoFitImage } from '@/components/AutoFitImage';
import { ArrowBadge } from '@/components/home/ArrowBadge';
import { ARROW_BADGE_CORNER_MARGIN, ARROW_BADGE_SMALL, arrowBadgeCorner } from '@/components/home/arrowBadgeSpec';
import { avisoBorderColor, type AvisoKind } from '@/components/home/avisoBorderSpec';
import { useColors } from '@/hooks/useColors';
import {
  NOTICE_BODY_COLOR,
  NOTICE_BODY_SIZE,
  NOTICE_BORDER_WIDTH,
  NOTICE_ICON_CIRCLE,
  NOTICE_ICON_CIRCLE_BORDER,
  NOTICE_ICON_SIZE,
  NOTICE_LINE_HEIGHT,
  NOTICE_IMAGE_RADIUS,
  NOTICE_PADDING,
  NOTICE_RADIUS,
  NOTICE_TITLE_SIZE,
  noticeImageWidth,
} from '@/components/ui/noticeBannerSpec';

/**
 * BANNER DE AVISO (pedido 43): una sola pieza para el aviso fijo del box y el aviso del plan, en el estilo oscuro de Inicio (grafito con cobre). El contrato pendiente tiene su propia tarjeta destacada (ContractPendingCardV2.tsx, pedido 65), así que el nivel "importante" (franja y rótulo) y el chevron se retiraron.
 * Conectada a Inicio real desde el pedido 50 (vía components/home/NoticeBanners.tsx); también se ve en "Estados de Inicio (dev)" → "Ver avisos". Es de claro fijo, como todo Inicio.
 * Decisión (ae): letra reducida (título 13 / cuerpo 12) y borde sólido de 1,5 dp del color de su tipo (`kind`).
 *
 *  - onPress: la tarjeta entera es un botón con la flecha pequeña de Inicio (ArrowBadge) en la esquina superior derecha, con el margen común (aviso fijo del box, decisión (af)); al presionar el fondo pasa a #2E2F35 SÓLIDO, nunca opacidad.
 */
export type NoticeBannerProps = {
  icon: React.ComponentProps<typeof Feather>['name'];
  /** Una línea de título o varias (el aviso del plan con dos reglas): todas con el mismo estilo de título, una bajo la otra. */
  title: string | string[];
  body?: string | null;
  /** Máximo de líneas del cuerpo (el aviso fijo del box usa 3). Sin tope si no se indica. */
  bodyMaxLines?: number;
  /** Solo el aviso del box: imagen bajo el texto, a todo el ancho de la tarjeta. */
  image?: string | null;
  onPress?: () => void;
  /** Lo que lee el lector de pantalla tras el nombre (solo con onPress): a dónde lleva. */
  accessibilityHint?: string;
  /** El tipo de aviso: define el color de su borde (aviso fijo crema, plan cobre claro). */
  kind: AvisoKind;
  /** Frase para el lector de pantalla; si no se indica se arma con el rótulo, los títulos y el cuerpo. */
  accessibilityLabel?: string;
};

export function NoticeBanner({ icon, title, body, bodyMaxLines, image, onPress, accessibilityHint, kind, accessibilityLabel }: NoticeBannerProps) {
  const colors = useColors();
  const titles = Array.isArray(title) ? title : [title];
  const showArrow = !!onPress;
  const label = accessibilityLabel ?? [...titles, body].filter(Boolean).join('. ');

  const render = (pressed: boolean) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: pressed ? colors.nextClassCardPressed : colors.nextClassCard,
          borderColor: avisoBorderColor(kind, colors as unknown as Record<string, string>),
        },
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.iconCircle, { borderColor: colors.charcoalAccent }]} importantForAccessibility="no-hide-descendants">
          <Feather name={icon} size={NOTICE_ICON_SIZE} color={colors.charcoalAccentLight} />
        </View>
        <View style={[styles.textCol, showArrow ? { marginRight: NOTICE_ARROW_RESERVE } : null]}>
          {titles.map((line) => (
            <Text key={line} style={[styles.title, { color: colors.nextClassCardForeground }]}>
              {line}
            </Text>
          ))}
          {body ? (
            <Text style={[styles.body, { color: NOTICE_BODY_COLOR }]} numberOfLines={bodyMaxLines}>
              {body}
            </Text>
          ) : null}
        </View>
      </View>
      {showArrow ? (
        <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={arrowBadgeCorner}>
          <ArrowBadge size={ARROW_BADGE_SMALL} borderColor={colors.charcoalAccent} backgroundColor={colors.glassBackground} arrowColor={colors.nextClassCardForeground} />
        </View>
      ) : null}
      {image ? (
        <View style={styles.imageWrap}>
          <AutoFitImage uri={image} width={noticeImageWidth(Dimensions.get('window').width)} borderRadius={NOTICE_IMAGE_RADIUS} />
        </View>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint} onPress={onPress}>
        {({ pressed }) => render(pressed)}
      </Pressable>
    );
  }
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={label}>
      {render(false)}
    </View>
  );
}

/** Espacio que se le quita al texto a la derecha cuando hay flecha: lo que la flecha entra en la tarjeta (margen + diámetro − relleno) más 8 dp de aire. */
const NOTICE_ARROW_RESERVE = Math.max(0, ARROW_BADGE_CORNER_MARGIN + ARROW_BADGE_SMALL - NOTICE_PADDING + 8);

const styles = StyleSheet.create({
  card: {
    borderRadius: NOTICE_RADIUS,
    borderWidth: NOTICE_BORDER_WIDTH,
    padding: NOTICE_PADDING,
    overflow: 'hidden',
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconCircle: {
    width: NOTICE_ICON_CIRCLE,
    height: NOTICE_ICON_CIRCLE,
    borderRadius: NOTICE_ICON_CIRCLE / 2,
    borderWidth: NOTICE_ICON_CIRCLE_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: { flex: 1, gap: 2 },
  title: { fontSize: NOTICE_TITLE_SIZE, lineHeight: NOTICE_LINE_HEIGHT, fontFamily: 'Inter_600SemiBold' },
  body: { fontSize: NOTICE_BODY_SIZE, lineHeight: NOTICE_LINE_HEIGHT, fontFamily: 'Inter_400Regular' },
  imageWrap: { alignItems: 'center' },
});
