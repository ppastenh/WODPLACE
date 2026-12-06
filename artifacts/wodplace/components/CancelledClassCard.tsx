import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { SPACING } from '@/constants/spacing';
import { RADIUS } from '@/constants/radius';
import { FONT_SIZE } from '@/constants/typography';
import type { CancelledClassItem } from '@/lib/cancelledBookings';

/**
 * Tarjeta sobria de una clase que el box canceló y en la que el alumno tenía reserva (Perfil > Agendado > Canceladas). No se puede tocar ni reservar
 * (no es un Pressable, así que no tiene estado presionado). Solo tokens de la paleta activa (claro u oscuro), sin opacidad y sin colores escritos a mano:
 *   - nombre tachado, fecha · hora de 24 horas y motivo en `foreground`;
 *   - etiqueta "Cancelada" SOLO con borde (sin relleno): ícono de calendario con X, borde y texto en `navActiveTextSmall` (cobre de texto chico: #8B5E34 en
 *     claro, #C79A6B en oscuro);
 *   - la línea "No se descontó de tu plan." en `navActiveTextSmall`.
 * Los contrastes de cada par se miden en scripts test:home-logic. Una sola frase completa para lectores de pantalla.
 */
export const NOT_DISCOUNTED_NOTE = 'No se descontó de tu plan.';

export function CancelledClassCard({ item }: { item: CancelledClassItem }) {
  const colors = useColors();
  return (
    <View
      accessible
      accessibilityLabel={`${item.accessibilityLabel} ${NOT_DISCOUNTED_NOTE}`}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={[styles.badge, { borderColor: colors.navActiveTextSmall }]}>
          <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <MaterialCommunityIcons name="calendar-remove" size={14} color={colors.navActiveTextSmall} />
          </View>
          <Text style={[styles.badgeText, { color: colors.navActiveTextSmall }]}>Cancelada</Text>
        </View>
      </View>
      <Text style={[styles.when, { color: colors.foreground }]}>
        {item.dateLabel} · {item.timeLabel}
      </Text>
      {item.reason ? <Text style={[styles.reason, { color: colors.foreground }]}>Motivo: {item.reason}</Text> : null}
      <Text style={[styles.note, { color: colors.navActiveTextSmall }]}>{NOT_DISCOUNTED_NOTE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    gap: SPACING.sm2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flexShrink: 1,
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    textDecorationLine: 'line-through',
  },
  badge: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1.5,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  badgeText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  when: { fontSize: FONT_SIZE.base, fontFamily: 'Inter_500Medium' },
  reason: { fontSize: FONT_SIZE.base, fontFamily: 'Inter_400Regular' },
  note: { fontSize: FONT_SIZE.sm, fontFamily: 'Inter_600SemiBold' },
});
