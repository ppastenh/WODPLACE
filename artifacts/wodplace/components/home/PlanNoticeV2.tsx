import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { MyPlan } from '@workspace/api-client-react';
import { ArrowBadge } from '@/components/home/ArrowBadge';
import { ARROW_BADGE_SMALL, arrowBadgeCorner } from '@/components/home/arrowBadgeSpec';
import {
  CARD_BORDER,
  CARD_PAD,
  CARD_RADIUS,
  CARD_STACK_GAP,
  digitBoxFor,
  type DigitBoxSpec,
  LABEL,
  MARKER_TEXT_GAP,
  NORMAL_BORDER_ALPHA,
  SUPPORT,
  titleFor,
  URGENT_BOX_BORDER,
  hexAlpha,
  planNoticeCards,
  planV2Colors,
  type PlanNoticeCardModel,
} from '@/components/home/planNoticeV2Spec';
import { useColors } from '@/hooks/useColors';

/**
 * AVISOS DEL PLAN, VERSIÓN NUEVA (pedido 66). Por ahora solo se ve en "Estados de Inicio (dev)" → "Ver avisos", junto al diseño actual (PlanNoticeBanner, el de Inicio real); NO está conectada a Inicio.
 * Una tarjeta por regla (clases y plan), la urgente arriba, separadas por 8 dp. Cada una es un botón completo: el plan abre Mi plan y las clases abren la Agenda (el componente solo dibuja y llama al toque que reciba). Presionado SÓLIDO (#2E2F35), nunca opacidad.
 * El marcador de dígitos y la flecha pequeña de Inicio (ArrowBadge, que ya apunta a la derecha) son decorativos: pointerEvents="none", accessible={false} y ocultos a los lectores de pantalla.
 */
const hidden = { pointerEvents: 'none', accessible: false, importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const;

/** Un casillero del marcador (reloj de paletas): carácter en Anton con una línea horizontal a media altura. */
function DigitBox({ ch, urgent, c, box }: { ch: string; urgent: boolean; c: ReturnType<typeof planV2Colors>; box: DigitBoxSpec }) {
  return (
    <View
      style={[
        styles.box,
        { width: box.w, height: box.h, borderRadius: box.radius },
        { backgroundColor: urgent ? c.copperDeep : c.surface },
        urgent ? { borderWidth: URGENT_BOX_BORDER, borderColor: c.copperBright } : null,
      ]}
    >
      <Text style={[styles.digit, { fontSize: box.fontSize, lineHeight: box.fontSize + 6, color: urgent ? c.cream : c.copperBright }]} allowFontScaling={false}>
        {ch}
      </Text>
      <View style={[styles.boxLine, { backgroundColor: c.graphite, marginTop: -box.line / 2, height: box.line }]} />
    </View>
  );
}

export function PlanNoticeV2Card({ card, onPress }: { card: PlanNoticeCardModel; onPress: () => void }) {
  const colors = useColors();
  const c = planV2Colors(colors);
  const urgent = card.level === 'urgente';
  const screenWidth = useWindowDimensions().width;
  const box = digitBoxFor(screenWidth);
  const titleSpec = titleFor(screenWidth);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={card.a11yLabel}
      accessibilityHint={card.a11yHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: pressed ? c.pressed : c.graphite, borderColor: urgent ? c.copperBright : hexAlpha(c.copperLight, NORMAL_BORDER_ALPHA) },
      ]}
    >
      <View style={styles.row}>
        <View {...hidden} style={[styles.marker, { gap: box.gap }]}>
          {card.digits.map((ch, i) => (
            <DigitBox key={i} ch={ch} urgent={urgent} c={c} box={box} />
          ))}
        </View>
        <View style={styles.textCol}>
          <Text style={[styles.label, { color: c.copperBright }]} maxFontSizeMultiplier={1.3}>
            {card.label}
          </Text>
          <Text style={[styles.title, { fontSize: titleSpec.size, lineHeight: titleSpec.line, color: c.cream }]} maxFontSizeMultiplier={1.3}>
            {card.title}
          </Text>
          {card.support ? (
            <Text style={[styles.support, { color: c.warmGray }]} maxFontSizeMultiplier={1.3}>
              {card.support}
            </Text>
          ) : null}
        </View>
      </View>
      <View {...hidden} style={arrowBadgeCorner}>
        <ArrowBadge size={ARROW_BADGE_SMALL} borderColor={colors.charcoalAccent} backgroundColor={colors.glassBackground} arrowColor={colors.nextClassCardForeground} />
      </View>
    </Pressable>
  );
}

/** Las tarjetas del plan de una alumna (hasta dos), una sobre otra. Sin ninguna regla no dibuja nada. */
export function PlanNoticeV2({ plan, onOpenPlan, onOpenCalendar }: { plan: MyPlan; onOpenPlan: () => void; onOpenCalendar: () => void }) {
  const cards = planNoticeCards(plan);
  if (cards.length === 0) return null;
  return (
    <View style={styles.stack}>
      {cards.map((card) => (
        <PlanNoticeV2Card key={card.kind} card={card} onPress={card.kind === 'plan' ? onOpenPlan : onOpenCalendar} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: CARD_STACK_GAP },
  card: {
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER,
    paddingTop: CARD_PAD.top,
    paddingBottom: CARD_PAD.bottom,
    paddingLeft: CARD_PAD.left,
    paddingRight: CARD_PAD.right,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  marker: { flexDirection: 'row' },
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  digit: { fontFamily: 'Anton_400Regular', textAlign: 'center' },
  boxLine: { position: 'absolute', left: 0, right: 0, top: '50%' },
  textCol: { flex: 1, marginLeft: MARKER_TEXT_GAP },
  label: { fontSize: LABEL.size, letterSpacing: LABEL.spacing, fontFamily: 'Inter_600SemiBold' },
  title: { marginTop: 3, fontFamily: 'Inter_700Bold' },
  support: { marginTop: SUPPORT.marginTop, fontSize: SUPPORT.size, lineHeight: SUPPORT.line, fontFamily: 'Inter_400Regular' },
});
