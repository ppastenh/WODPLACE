import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { SPACING } from '@/constants/spacing';
import { RADIUS } from '@/constants/radius';
import { FONT_SIZE } from '@/constants/typography';
import type { CancelledClassItem } from '@/lib/cancelledBookings';

/**
 * Tarjeta sobria de una clase que el box canceló y en la que el alumno tenía reserva. No se puede tocar ni reservar
 * (no es un Pressable). Colores de la paleta existente; sin opacidad. Una sola frase completa para lectores de pantalla.
 */
export function CancelledClassCard({ item }: { item: CancelledClassItem }) {
  const colors = useColors();
  return (
    <View
      accessible
      accessibilityLabel={item.accessibilityLabel}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.name, { color: colors.mutedForeground }]} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.badgeText, { color: colors.secondaryForeground }]}>Cancelada</Text>
        </View>
      </View>
      <Text style={[styles.when, { color: colors.mutedForeground }]}>
        {item.dateLabel} · {item.timeLabel}
      </Text>
      {item.reason ? (
        <Text style={[styles.reason, { color: colors.foreground }]}>Motivo: {item.reason}</Text>
      ) : null}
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
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  badgeText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  when: { fontSize: FONT_SIZE.base, fontFamily: 'Inter_500Medium' },
  reason: { fontSize: FONT_SIZE.base, fontFamily: 'Inter_400Regular' },
});
