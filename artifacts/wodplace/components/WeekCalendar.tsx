import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { isAfterPlanExpiry, isExpiryDay } from '@/components/agenda/bookingWindowView';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { DAY_NAMES_SHORT, getWeekDays, isAfterDay, isBeforeDay, isSameDay, toDateKey } from '@/lib/dateUtils';

interface WeekCalendarProps {
  anchorDate: Date;
  selectedDate: Date;
  today: Date;
  /** Mismo corte que MonthCalendar: último día que ya se puede agendar (hoy + 6). */
  maxDate: Date;
  /** dateKeys ("YYYY-MM-DD") que tienen una reserva confirmada o en lista de espera. */
  bookedDates: Set<string>;
  /** Último día de vigencia del plan: aro y número rojos; los posteriores se apagan y no se pueden tocar. null = sin dato. */
  planExpiresOn?: Date | null;
  onSelect: (date: Date) => void;
}

/** Semana sobre una tarjeta de grafito: mismos colores y estados que MonthCalendar (ver ahí). */
export function WeekCalendar({ anchorDate, selectedDate, today, maxDate, bookedDates, planExpiresOn = null, onSelect }: WeekCalendarProps) {
  const a = useAgendaColors();
  const days = getWeekDays(anchorDate);

  return (
    <View style={styles.row}>
      {days.map((day) => {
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
            accessibilityLabel={`${DAY_NAMES_SHORT[day.getDay()]} ${day.getDate()}${isExpiry ? ', vence tu plan' : ''}${isAfterPlan ? ', después del vencimiento de tu plan' : ''}${isBookedDay ? ', con reserva' : ''}`}
            style={styles.dayCell}
          >
            {({ pressed }) => (
              <>
                <Text style={[styles.weekday, { color: a.cardTextMuted }]}>{DAY_NAMES_SHORT[day.getDay()]}</Text>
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
                      { color: isSelected ? a.daySelectedText : isPast || isAfterPlan ? a.dayDisabled : isExpiry ? (pressed ? a.cardText : a.danger) : isTooFar ? a.cardTextMuted : a.cardText },
                    ]}
                  >
                    {day.getDate()}
                  </Text>
                  {isBookedDay ? <View style={[styles.dayDot, { backgroundColor: markColor }]} /> : null}
                </View>
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCell: {
    alignItems: 'center',
    gap: 6,
  },
  weekday: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  dayDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
