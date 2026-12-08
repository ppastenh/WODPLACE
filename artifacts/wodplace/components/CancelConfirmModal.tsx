import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { AppButton } from '@/components/AppButton';
import { RADIUS } from '@/constants/radius';

interface CancelConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** Defaults keep this component's original booking-cancellation copy —
   *  override for other destructive/costly confirmations (e.g. exiting the
   *  admin panel, see admin-dashboard.tsx). */
  title?: string;
  subtitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Solo el dibujo del botón de confirmar: 'destructive' (rojo, por defecto: cancelar o salir) o 'primary' (cobre: reservar igual). */
  confirmTone?: 'destructive' | 'primary';
}

/**
 * Ventana de confirmación (rediseño 2026-12): tarjeta de grafito como las ventanas de Inicio, título en Anton crema, texto en gris cálido.
 * Con tono destructivo, la opción segura ("No, mantener") es el botón de cobre y confirmar va con contorno rojo; con tono 'primary'
 * confirmar es el botón de cobre y cancelar el contorno crema. Presionados sólidos. Solo cambia el dibujo, no lo que hace cada botón.
 */
export function CancelConfirmModal({
  visible,
  onClose,
  onConfirm,
  title = '¿Cancelar esta reserva?',
  subtitle = 'Perderás tu cupo en esta clase.',
  confirmLabel = 'Sí, cancelar',
  cancelLabel = 'No, mantener',
  confirmTone = 'destructive',
}: CancelConfirmModalProps) {
  const a = useAgendaColors();
  const destructive = confirmTone === 'destructive';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.centerWrap} pointerEvents="box-none">
        <View style={[styles.card, { backgroundColor: a.card, borderColor: a.cardBorderBooked }]}>
          <Text style={[styles.title, { color: a.cardText }]} accessibilityRole="header">{title}</Text>
          <Text style={[styles.subtitle, { color: a.cardTextMuted }]}>{subtitle}</Text>
          <View style={styles.actions}>
            {destructive ? (
              <>
                <AppButton label={cancelLabel} variant="copper" fullWidth onPress={onClose} />
                <AppButton label={confirmLabel} variant="dangerOutline" fullWidth onPress={onConfirm} />
              </>
            ) : (
              <>
                <AppButton label={confirmLabel} variant="copper" fullWidth onPress={onConfirm} />
                <AppButton label={cancelLabel} variant="creamOutline" fullWidth onPress={onClose} />
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 14, 0.5)',
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    padding: 22,
    gap: 4,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Anton_400Regular',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    marginBottom: 14,
    lineHeight: 20,
  },
  actions: {
    gap: 10,
  },
});
