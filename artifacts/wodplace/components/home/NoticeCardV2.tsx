import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Defs, G, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ArrowBadge } from '@/components/home/ArrowBadge';
import { ARROW_BADGE_SMALL } from '@/components/home/arrowBadgeSpec';
import {
  ARROW_RIGHT_MARGIN,
  BORDER_WIDTH,
  CARD_MIN_HEIGHT,
  CARD_PADDING,
  CARD_RADIUS,
  CIRCLE_ARROW_RESERVE,
  DESCRIPTION,
  HALO_ALPHA,
  HALO_SIZE,
  ICON_CIRCLE,
  ICON_RING,
  ICON_SIZE,
  LABEL,
  SEP_ALPHA,
  SEP_HEIGHT,
  SEP_MARGIN,
  SEP_WIDTH,
  STRIPE_ALPHA,
  STRIPE_ANGLE,
  STRIPE_FIRST_FROM_RIGHT,
  STRIPE_GAP,
  STRIPE_WIDTH,
  TITLE,
  contractV2Colors,
  hexAlpha,
  separatorVisible,
} from '@/components/home/contractPendingV2Spec';
import { readLayout } from '@/components/home/layoutEvents';
import { useColors } from '@/hooks/useColors';

/**
 * TARJETA DESTACADA COMÚN (decisión (ag), reutilizada por el aviso fijo del box en la decisión (ai)). Es el dibujo de la tarjeta del contrato pendiente (pedidos 63 a 65) sin cambios: lo único que varía entre usos son los datos que recibe (ícono del círculo, ícono y texto de la cápsula, título, descripción y frases para lectores de pantalla).
 * Toda la tarjeta es el botón y solo llama a `onPress`. Presionado SÓLIDO (el fondo interior pasa a #232428), nunca opacidad.
 * Los degradados son de react-native-svg (borde metálico, fondo, halo del ícono); todo lo decorativo va en Views con pointerEvents="none", accessible={false} y oculto a los lectores de pantalla.
 * La flecha es el círculo pequeño de Inicio (ArrowBadge: mismo tamaño y colores), centrado en vertical en el costado derecho: EXCEPCIÓN CONSCIENTE a la esquina superior de las otras tarjetas (conserva su margen horizontal común).
 * `titleLines` y `descriptionLines` limitan las líneas (el contrato no las usa: sus textos son fijos y cortos).
 */
export type NoticeCardV2Props = {
  onPress?: () => void;
  idPrefix: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  labelIcon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  title: string;
  description: string;
  titleLines?: number;
  descriptionLines?: number;
  accessibilityLabel: string;
  accessibilityHint?: string;
};

let uid = 0;
const hidden = { pointerEvents: 'none', accessible: false, importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const;

export function NoticeCardV2({ onPress, idPrefix, icon, labelIcon, label, title, description, titleLines, descriptionLines, accessibilityLabel, accessibilityHint }: NoticeCardV2Props) {
  const colors = useColors();
  const c = contractV2Colors(colors);
  const { width: screenWidth } = useWindowDimensions();
  const id = useRef(`${idPrefix}-${uid++}`).current;
  const [size, setSize] = useState({ w: 0, h: 0 });
  const showSeparator = separatorVisible(screenWidth);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      onLayout={(e) => {
        const m = readLayout(e);
        if (!m) return;
        const w = m.width;
        const h = m.height;
        setSize((s) => (Math.abs(s.w - w) < 0.5 && Math.abs(s.h - h) < 0.5 ? s : { w, h }));
      }}
      style={styles.card}
    >
      {({ pressed }) => (
        <>
          {/* Fondo, franjas, halo y borde metálico (decorativos, detrás del contenido). */}
          <View {...hidden} style={StyleSheet.absoluteFill}>
            {size.w > 0 ? (
              <Svg width={size.w} height={size.h}>
                <Defs>
                  <LinearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="0">
                    <Stop offset={0} stopColor={c.graphite} />
                    <Stop offset={1} stopColor={c.carbon} />
                  </LinearGradient>
                  <LinearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
                    {c.edge.map((s) => (
                      <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
                    ))}
                  </LinearGradient>
                  <RadialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
                    <Stop offset={0} stopColor={c.copperLight} stopOpacity={HALO_ALPHA} />
                    <Stop offset={1} stopColor={c.copperLight} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Rect x={0} y={0} width={size.w} height={size.h} fill={pressed ? c.surface : `url(#${id}-bg)`} />
                <G>
                  {[0, STRIPE_WIDTH + STRIPE_GAP].map((dx) => {
                    const x = size.w - STRIPE_FIRST_FROM_RIGHT + dx;
                    return <Rect key={dx} x={x} y={-size.h / 2} width={STRIPE_WIDTH} height={size.h * 2} fill={c.copperMid} fillOpacity={STRIPE_ALPHA} transform={`rotate(${STRIPE_ANGLE} ${x + STRIPE_WIDTH / 2} ${size.h / 2})`} />;
                  })}
                </G>
                <Circle cx={CARD_PADDING + ICON_CIRCLE / 2} cy={size.h / 2} r={HALO_SIZE / 2} fill={`url(#${id}-halo)`} />
                <Rect x={BORDER_WIDTH / 2} y={BORDER_WIDTH / 2} width={size.w - BORDER_WIDTH} height={size.h - BORDER_WIDTH} rx={CARD_RADIUS - BORDER_WIDTH / 2} fill="none" stroke={`url(#${id}-edge)`} strokeWidth={BORDER_WIDTH} />
              </Svg>
            ) : null}
          </View>

          <View style={styles.row}>
            <View {...hidden} style={styles.icon}>
              <Svg width={ICON_CIRCLE} height={ICON_CIRCLE} style={StyleSheet.absoluteFill}>
                <Defs>
                  <LinearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="1">
                    {c.edge.map((s) => (
                      <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
                    ))}
                  </LinearGradient>
                </Defs>
                <Circle cx={ICON_CIRCLE / 2} cy={ICON_CIRCLE / 2} r={ICON_CIRCLE / 2 - ICON_RING / 2} fill={c.graphite} stroke={`url(#${id}-ring)`} strokeWidth={ICON_RING} />
              </Svg>
              <Feather name={icon} size={ICON_SIZE} color={c.copperBright} />
            </View>

            {showSeparator ? <View {...hidden} style={[styles.separator, { backgroundColor: hexAlpha(c.copperMid, SEP_ALPHA) }]} /> : <View {...hidden} style={styles.separatorSpace} />}

            <View style={[styles.textCol, { marginRight: CIRCLE_ARROW_RESERVE }]}>
              <View style={[styles.label, { borderColor: c.copperMid, backgroundColor: hexAlpha(c.copperDeep, LABEL.bgAlpha) }]}>
                <Feather name={labelIcon} size={LABEL.icon} color={c.copperBright} />
                <Text style={[styles.labelText, { color: c.copperBright }]} maxFontSizeMultiplier={1.3}>
                  {label}
                </Text>
              </View>
              <Text style={[styles.title, { color: c.cream }]} maxFontSizeMultiplier={1.3} numberOfLines={titleLines}>
                {title}
              </Text>
              <Text style={[styles.description, { color: c.warmGray }]} maxFontSizeMultiplier={1.3} numberOfLines={descriptionLines}>
                {description}
              </Text>
            </View>

          </View>

          <View {...hidden} style={styles.arrow}>
            <ArrowBadge size={ARROW_BADGE_SMALL} borderColor={colors.charcoalAccent} backgroundColor={colors.glassBackground} arrowColor={c.cream} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: CARD_RADIUS, minHeight: CARD_MIN_HEIGHT, padding: CARD_PADDING, overflow: 'hidden', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: ICON_CIRCLE, height: ICON_CIRCLE, alignItems: 'center', justifyContent: 'center' },
  separator: { width: SEP_WIDTH, height: SEP_HEIGHT, marginHorizontal: SEP_MARGIN },
  separatorSpace: { width: SEP_MARGIN },
  textCol: { flex: 1 },
  label: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: LABEL.gap, borderRadius: LABEL.radius, borderWidth: LABEL.border, paddingHorizontal: LABEL.padH, paddingVertical: LABEL.padV },
  labelText: { fontSize: LABEL.size, letterSpacing: LABEL.spacing, fontFamily: 'Inter_600SemiBold' },
  title: { marginTop: TITLE.marginTop, fontSize: TITLE.size, lineHeight: TITLE.line, fontFamily: 'Inter_700Bold' },
  description: { marginTop: DESCRIPTION.marginTop, fontSize: DESCRIPTION.size, lineHeight: DESCRIPTION.line, fontFamily: 'Inter_400Regular' },
  // Flecha al MEDIO del costado derecho (EXCEPCIÓN a arrowBadgeCorner, que la deja arriba); mismo margen horizontal común.
  arrow: { position: 'absolute', right: ARROW_RIGHT_MARGIN, top: '50%', marginTop: -ARROW_BADGE_SMALL / 2 },
});
