import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { isAfterPlanExpiry, isExpiryDay } from '@/components/agenda/bookingWindowView';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { WEEK_HEADER_DAYS, getMonthMatrix, isAfterDay, isBeforeDay, isSameDay, toDateKey } from '@/lib/dateUtils';

interface MonthCalendarProps {
  monthDate: Date;
  selectedDate: Date;
  today: Date;
  /** Último día que ya se puede agendar (hoy + 6). Los días posteriores se pueden tocar para ver sus clases, pero van en gris cálido y la
   *  tarjeta de la clase dice cuándo se abren. */
  maxDate: Date;
  /** dateKeys ("YYYY-MM-DD") que tienen una reserva confirmada o en lista de espera: punto bajo el número. */
  bookedDates: Set<string>;
  /** Último día de vigencia del plan (ese día aún cuenta): aro y número rojos; los posteriores se apagan y no se pueden tocar. null = sin dato. */
  planExpiresOn?: Date | null;
  onSelect: (date: Date) => void;
}

/**
 * Calendario del mes, COMPACTO (Agenda v2, 2026-12), sobre una tarjeta de grafito: filas bajas y números de 13 px para que las clases del
 * día se vean sin bajar. Se quitan las filas que son todas de otro mes y los días de otro mes quedan en blanco. Día elegido en círculo de
 * cobre con texto carbón, hoy con aro de cobre claro, punto de cobre claro en los días con reserva y aro y número rojos en el día en que vence el
 * plan (los días posteriores se apagan y no se pueden tocar). Solo los días pasados están desactivados (gris sólido apagado, sin opacidad); los de más allá de hoy+6 se pueden tocar y van en
 * el gris cálido legible (≥ 4,5:1). Presionado: círculo en grafito presionado (cobre claro si es el elegido), siempre sólido.
 */
export function MonthCalendar({ monthDate, selectedDate, today, maxDate, bookedDates, planExpiresOn = null, onSelect }: MonthCalendarProps) {
  const a = useAgendaColors();
  const weeks = getMonthMatrix(monthDate.getFullYear(), monthDate.getMonth()).filter((week) =>
    week.some((d) => d.getMonth() === monthDate.getMonth()),
  );

  return (
    <View>
      <View style={styles.weekHeader}>
        {WEEK_HEADER_DAYS.map((day) => (
          <Text key={day} style={[styles.weekHeaderText, { color: a.cardTextMuted }]}>
            {day}
          </Text>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={styles.weekRow}>
          {week.map((day) => {
            if (day.getMonth() !== monthDate.getMonth()) return <View key={day.toISOString()} style={styles.dayCell} />;
            const isPast = isBeforeDay(day, today);
            const isTooFar = isAfterDay(day, maxDate);
            const isToday = isSameDay(day, today);
            const isSelected = isSameDay(day, selectedDate);
            const isBookedDay = bookedDates.has(toDateKey(day));
            const isExpiry = isExpiryDay(day, planExpiresOn);
        const isAfterPlan = isAfterPlanExpiry(day, planExpiresOn);
            const markColor = isSelected ? a.daySelectedText : a.accent;

            return (
              <Pressable
                key={day.toISOString()}
                disabled={isPast || isAfterPlan}
                onPress={() => onSelect(day)}
                accessibilityRole="button"
                accessibilityLabel={`${day.getDate()}${isExpiry ? ', vence tu plan' : ''}${isAfterPlan ? ', después del vencimiento de tu plan' : ''}${isBookedDay ? ', con reserva' : ''}`}
                style={styles.dayCell}
              >
                {({ pressed }) => (
                  <View
                    style={[
                      styles.dayCircle,
                      {
                        backgroundColor: isSelected
                          ? pressed ? a.daySelectedPressed : a.daySelected
                          : pressed ? a.cardPressed : 'transparent',
                      },
                      isToday && !isSelected && { borderWidth: 1.5, borderColor: a.accent },
                      isExpiry && { borderWidth: 1.5, borderColor: a.danger },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: isSelected ? a.daySelectedText : isPast || isAfterPlan ? a.dayDisabled : isExpiry ? (pressed ? a.cardText : a.danger) : isTooFar ? a.cardTextMuted : a.cardText,
                          fontFamily: isToday || isSelected ? 'Inter_700Bold' : 'Inter_500Medium',
                        },
                      ]}
                    >
                      {day.getDate()}
                    </Text>
                    {isBookedDay ? <View style={[styles.dayDot, { backgroundColor: markColor }]} /> : null}
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  weekHeaderText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  weekRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 1,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 13,
  },
  // Punto de reserva y rayita del vencimiento, DENTRO del círculo (abajo) para no agrandar la fila.
  dayDot: {
    position: 'absolute',
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
