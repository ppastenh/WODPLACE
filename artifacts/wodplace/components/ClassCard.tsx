import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { ClassSession } from '@/context/BookingContext';
import { formatClassDateShort, formatHM } from '@/lib/dateUtils';
import { AppButton } from '@/components/AppButton';
import { lockLabel, type DayLock } from '@/components/agenda/bookingWindowView';
import { SPACING } from '@/constants/spacing';
import { RADIUS } from '@/constants/radius';
import { FONT_SIZE } from '@/constants/typography';

interface ClassCardProps {
  session: ClassSession;
  now: Date;
  showDayLabel?: boolean;
  onPressAttendees: () => void;
  actionSlot: React.ReactNode;
}

/**
 * TARJETA DE CLASE (Agenda y Perfil > Agendado), rediseño 2026-12: grafito como las tarjetas de Inicio, nombre en Anton crema, hora en
 * 24 h ("07:00", "19:30") en cobre claro, textos secundarios en gris cálido, puntos y números de cobre claro. Con reserva o en lista de
 * espera el borde es de cobre. Una clase terminada sin reserva se apaga con colores SÓLIDOS más apagados (no con opacidad). Los botones
 * son de cobre con texto carbón y todos los presionados son sólidos. Solo cambia el dibujo: quién reserva, cancela o espera lo decide
 * calendar.tsx / profile.tsx, no esta tarjeta.
 */
export function ClassCard({
  session,
  now,
  showDayLabel,
  onPressAttendees,
  actionSlot,
}: ClassCardProps) {
  const a = useAgendaColors();

  // Apagada y sin botón de reservar si ya terminó (hora de fin, hora de
  // Chile -- ver isSessionEndedInChile) y el alumno no tiene nada
  // reservado ahí; una reserva ya hecha sigue viéndose normal (el
  // historial, ver profile.tsx, la necesita visible igual que antes).
  const dimmed = session.hasEnded && !session.isBooked && !session.isWaitlisted;
  const mine = session.isBooked || session.isWaitlisted;
  const primary = dimmed ? a.endedText : a.cardText;
  const secondary = a.cardTextMuted;
  const accent = dimmed ? a.endedText : a.accent;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: a.card, borderColor: mine ? a.cardBorderBooked : a.cardBorder },
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.type, { color: primary }]} numberOfLines={1}>
          {session.type}
        </Text>
        <Text style={[styles.time, { color: accent }]} numberOfLines={1}>
          {showDayLabel ? `${formatClassDateShort(session.date)} · ` : ''}
          {formatHM(session.startMinutes)}
        </Text>
      </View>

      <Text style={[styles.coach, { color: secondary }]}>
        Imparte: {session.coach}
      </Text>

      {session.notes ? (
        <Text style={[styles.notes, { color: primary }]} numberOfLines={3}>
          {session.notes}
        </Text>
      ) : null}

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <Text style={[styles.statText, { color: secondary }]}>
            {session.durationLabel}
          </Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <Text style={[styles.statText, { color: secondary }]}>
            {session.capacity} máx
          </Text>
        </View>
      </View>

      <View style={styles.footerRow}>
        <Pressable
          onPress={onPressAttendees}
          hitSlop={8}
          style={({ pressed }) => [
            styles.attendeesLink,
            { transform: [{ scale: pressed ? 0.95 : 1 }] },
          ]}
        >
          <Text style={[styles.footerText, { color: secondary }]}>
            {session.remaining === 1 ? 'Queda' : 'Quedan'}{' '}
            <Text style={{ color: accent, fontFamily: 'Inter_700Bold' }}>
              {session.remaining}
            </Text>{' '}
            {session.remaining === 1 ? 'cupo' : 'cupos'}
          </Text>
          <Feather name="users" size={13} color={accent} />
        </Pressable>
        <View style={styles.actionSlot}>{actionSlot}</View>
      </View>
    </View>
  );
}

export function AgendadoBadge({
  canCancel = true,
  active = false,
  onRequestCancel,
  label = 'Agendado',
}: {
  canCancel?: boolean;
  active?: boolean;
  onRequestCancel?: () => void;
  label?: string;
}) {
  const a = useAgendaColors();

  const handlePress = () => {
    if (!onRequestCancel) return;
    if (!canCancel) {
      Alert.alert(
        'No se puede cancelar',
        'Ya no puedes cancelar esta clase porque falta menos de 1 hora para que comience.',
      );
      return;
    }
    onRequestCancel();
  };

  // Etiqueta con contorno de cobre claro sobre el grafito (reservado) o rojo sólido con texto carbón ("Cancelando…"). Si ya no se puede
  // cancelar (falta menos de 1 hora) el contorno y el texto pasan a gris cálido SÓLIDO, sin opacidad. Presionado: relleno sólido.
  function renderBadge(pressed: boolean) {
    const waiting = label.startsWith('En espera');
    const fg = active ? a.buttonText : canCancel ? a.accent : a.cardTextMuted;
    const border = active ? a.danger : canCancel ? a.accent : a.cardTextMuted;
    const bg = active ? a.danger : pressed ? a.cardPressed : 'transparent';
    return (
      <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
        <Feather name={active ? 'x' : waiting ? 'clock' : 'check'} size={13} color={fg} />
        <Text style={[styles.badgeText, { color: fg }]}>{active ? 'Cancelando…' : label}</Text>
      </View>
    );
  }

  if (!onRequestCancel) return renderBadge(false);

  return <Pressable onPress={handlePress} hitSlop={6}>{({ pressed }) => renderBadge(pressed)}</Pressable>;
}

/** Clase que todavía no se puede agendar ("Se abre el lun 14 dic") o de un plan vencido. Solo informa: ícono y texto en gris cálido sólido, SIN borde ni forma de botón. */
function LockBadge({ lock }: { lock: NonNullable<DayLock> }) {
  const a = useAgendaColors();
  return (
    <View style={styles.lockInfo} accessibilityLabel={lockLabel(lock)}>
      <Feather name={lock.kind === 'opens' ? 'clock' : 'alert-circle'} size={13} color={a.cardTextMuted} />
      <Text style={[styles.badgeText, { color: a.cardTextMuted }]} numberOfLines={1}>{lockLabel(lock)}</Text>
    </View>
  );
}

function EndedBadge() {
  const a = useAgendaColors();
  return (
    <View style={[styles.badge, { borderColor: a.endedText }]}>
      <Feather name="check-circle" size={13} color={a.endedText} />
      <Text style={[styles.badgeText, { color: a.endedText }]}>Terminada</Text>
    </View>
  );
}

export function ClassActionButton({
  session,
  onBook,
  onRequestCancel,
  cancelPending = false,
  lock = null,
}: {
  session: ClassSession;
  onBook: () => void;
  onRequestCancel: () => void;
  cancelPending?: boolean;
  /** Si la clase está fuera de la ventana de agendamiento o después del vencimiento del plan, en vez de "Agendar" se muestra por qué. */
  lock?: DayLock;
}) {
  if (session.isBooked) {
    return <AgendadoBadge canCancel={session.canCancel} active={cancelPending} onRequestCancel={onRequestCancel} />;
  }
  if (session.isWaitlisted) {
    return (
      <AgendadoBadge
        canCancel={session.canCancel}
        active={cancelPending}
        onRequestCancel={onRequestCancel}
        label={`En espera${session.waitlistPosition ? ` #${session.waitlistPosition}` : ''}`}
      />
    );
  }
  // Terminada (hora de fin ya pasada) y sin nada reservado ahí: ni botón
  // de reservar ni de lista de espera, solo la etiqueta.
  if (session.hasEnded) {
    return <EndedBadge />;
  }
  // Fuera de la ventana de 7 días o después del vencimiento del plan: el servidor la rechazaría, así que no se ofrece "Agendar".
  if (lock) {
    return <LockBadge lock={lock} />;
  }
  // A started-but-still-today class stays bookable — calendar.tsx's
  // handleBook() gates it behind a confirmation ("¿reservar igual?") instead
  // of blocking it outright here.
  if (session.remaining <= 0) {
    return <AppButton label="Lista de espera" variant="copperOutline" onPress={onBook} compact />;
  }
  return <AppButton label="Agendar" variant="copper" onPress={onBook} compact />;
}

// Fase 1 (tokens): solo valores que calzan EXACTO con SPACING/RADIUS/
// FONT_SIZE. Fase 2, paso 1 (2026-10-21): los 8/4 que eran gap/marginTop
// reales ya se migraron a SPACING.sm2/xs2. 17, 3 no calzan con ningún
// token y quedan sin tocar a propósito -- ver la propuesta de Fase 2
// (alineación) antes de mover cualquiera de esos.
const styles = StyleSheet.create({
  lockInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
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
    gap: SPACING.sm2,
  },
  type: {
    flexShrink: 1,
    fontSize: 20,
    fontFamily: 'Anton_400Regular',
  },
  time: {
    flexShrink: 0,
    fontSize: FONT_SIZE.lg,
    fontFamily: 'Inter_700Bold',
  },
  coach: {
    fontSize: FONT_SIZE.base,
    fontFamily: 'Inter_400Regular',
  },
  notes: {
    fontSize: FONT_SIZE.base,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.xl,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statText: {
    fontSize: FONT_SIZE.sm,
    fontFamily: 'Inter_500Medium',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // Si el botón no cabe al lado de "Quedan N cupos" (p. ej. "Tu plan vence el 17 dic") baja a otra línea, alineado a la derecha.
    flexWrap: 'wrap',
    rowGap: SPACING.sm2,
    marginTop: SPACING.xs2,
  },
  actionSlot: {
    marginLeft: 'auto',
  },
  attendeesLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  footerText: {
    fontSize: FONT_SIZE.base,
    fontFamily: 'Inter_500Medium',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  badgeText: {
    fontSize: FONT_SIZE.base,
    fontFamily: 'Inter_600SemiBold',
  },
});
