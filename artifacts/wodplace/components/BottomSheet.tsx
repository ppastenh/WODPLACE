import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { RADIUS } from '@/constants/radius';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * Hoja que sube desde abajo (rediseño 2026-12): grafito como las ventanas de Inicio, título en Anton crema y barrita en gris cálido. Hoy
 * solo la usa AttendeesModal. Tocar el fondo la cierra, igual que antes.
 */
export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const a = useAgendaColors();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: a.card,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: a.cardTextMuted }]} />
        {title ? (
          <Text style={[styles.title, { color: a.cardText }]}>{title}</Text>
        ) : null}
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 14, 0.5)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Anton_400Regular',
    letterSpacing: 0.3,
    marginBottom: 14,
  },
});
