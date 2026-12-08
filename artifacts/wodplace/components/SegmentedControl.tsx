import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { SPACING } from '@/constants/spacing';

interface SegmentedControlProps {
  options: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}

/**
 * Selector de dos o más opciones del rediseño (2026-12): cápsula de grafito; la opción elegida va en cobre con texto carbón y las demás en
 * gris cálido sobre el grafito. Presionado SÓLIDO (cobre claro / grafito presionado), nunca opacidad. Usa los colores de Agenda
 * (components/agenda/agendaColors.ts), cuyos contrastes se miden en scripts/src/test-agenda-colors.ts.
 */
export function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  const a = useAgendaColors();

  return (
    <View accessibilityRole="tablist" style={[styles.container, { backgroundColor: a.card }]}>
      {options.map((option) => {
        const active = option.key === value;
        return (
          <Pressable
            key={option.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.key)}
            style={({ pressed }) => [
              styles.segment,
              { backgroundColor: active ? (pressed ? a.buttonPressed : a.button) : pressed ? a.cardPressed : 'transparent' },
            ]}
          >
            <Text style={[styles.label, { color: active ? a.buttonText : a.cardTextMuted }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: SPACING.xs2,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});
