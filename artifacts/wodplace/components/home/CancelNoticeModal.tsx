import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { CancellationNotice } from '@/lib/cancellationNotices';
import {
  CANCEL_NOTICE_ACK_LABEL,
  CANCEL_NOTICE_VIEW_LABEL,
  cancelNoticeView,
  type CancelNoticeView,
} from '@/components/home/cancelNoticeModel';
import { noBoxColors } from '@/components/home/noBoxCardColors';
import colors from '@/constants/colors';
import { RADIUS } from '@/constants/radius';

/**
 * VENTANA "SE CANCELÓ TU CLASE" (cancelación de clases, paso 7 parte 3; nivel 2: Inicio la abre solo cuando no hay una ventana importante). Mismo estilo que AnnouncementModal: hoja grafito con esquinas
 * RADIUS.xl, círculo de cobre con el ícono (calendario con X), título en Anton crema, filas en la superficie interna #232428 con crema y gris cálido, botón principal de cobre con texto carbón (presionado
 * sólido en cobre claro) y secundario en crema sin relleno (presionado sólido #2E2F35). Sin opacidad ni colores escritos a mano. Es de claro fijo, como todo Inicio.
 *  - "Entendido" marca los avisos como leídos; "Ver mis reservas" los marca y lleva a Perfil > Agendado.
 *  - Tocar el fondo o "atrás" cierra SIN marcar como leído (Inicio no la vuelve a abrir en esta sesión).
 * La lógica de qué mostrar y el orden respecto de la ventana importante están en cancelNoticeModel.ts.
 */
const CARD_MAX_WIDTH = 380;
const CARD_PADDING = 20;

const c = noBoxColors(colors.light);
const PRESSED_GRAPHITE = colors.light.nextClassCardPressed;

interface CancelNoticeModalProps {
  visible: boolean;
  notices: CancellationNotice[];
  /** "Entendido": marcar leídos. */
  onAcknowledge: (ids: string[]) => void;
  /** "Ver mis reservas": marcar leídos e ir a Perfil > Agendado. */
  onViewBookings: (ids: string[]) => void;
  /** Fondo o "atrás": cerrar sin marcar leído. */
  onDismiss: (ids: string[]) => void;
}

export function CancelNoticeModal({ visible, notices, onAcknowledge, onViewBookings, onDismiss }: CancelNoticeModalProps) {
  const view = cancelNoticeView(notices);
  if (!view) return null;
  const dismiss = () => onDismiss(view.ids);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismiss}>
      <Pressable style={styles.backdrop} onPress={dismiss} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <View style={styles.centerWrap} pointerEvents="box-none">
        <CancelNoticeCard view={view} onAcknowledge={() => onAcknowledge(view.ids)} onViewBookings={() => onViewBookings(view.ids)} />
      </View>
    </Modal>
  );
}

/**
 * La hoja, separada para dibujarla también dentro de una pantalla (estados de desarrollo y capturas). Sin lógica propia.
 * La comparte WaitlistNoticeModal ("Te inscribimos en una clase"): solo cambian el ícono y los rótulos de los botones; sin esas props se dibuja
 * EXACTAMENTE como siempre (calendario con X, "Entendido" y "Ver mis reservas").
 */
export function CancelNoticeCard({
  view,
  onAcknowledge,
  onViewBookings,
  iconName = 'calendar-remove',
  ackLabel = CANCEL_NOTICE_ACK_LABEL,
  viewLabel = CANCEL_NOTICE_VIEW_LABEL,
}: {
  view: CancelNoticeView;
  onAcknowledge: () => void;
  onViewBookings: () => void;
  iconName?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  ackLabel?: string;
  viewLabel?: string;
}) {
  // Alto máximo en dp (80 % de la pantalla): con 5 filas el texto se desplaza dentro, los botones quedan siempre a la vista.
  const maxCardHeight = Math.round(useWindowDimensions().height * 0.8);
  return (
    <View style={[styles.card, { backgroundColor: c.background, maxHeight: maxCardHeight }]}>
      <View style={styles.header}>
        <View pointerEvents="none" style={[styles.iconCircle, { borderColor: c.circleBorder }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <MaterialCommunityIcons name={iconName} size={22} color={c.icon} />
        </View>
        <Text style={[styles.title, { color: c.primary }]} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
          {view.title}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.rows}>
        {view.rows.map((row) => (
          <View key={row.id} style={[styles.row, { backgroundColor: c.inner }]}>
            <Text style={[styles.rowName, { color: c.primary }]} maxFontSizeMultiplier={1.3}>
              {row.name}
            </Text>
            <Text style={[styles.rowWhen, { color: c.secondary }]} maxFontSizeMultiplier={1.3}>
              {row.when}
            </Text>
            {row.reason ? (
              <Text style={[styles.rowReason, { color: c.secondary }]} maxFontSizeMultiplier={1.3}>
                {row.reason}
              </Text>
            ) : null}
          </View>
        ))}
        {view.moreLabel ? (
          <Text style={[styles.more, { color: c.secondary }]} maxFontSizeMultiplier={1.3}>
            {view.moreLabel}
          </Text>
        ) : null}
        <Text style={[styles.note, { color: c.primary }]} maxFontSizeMultiplier={1.3}>
          {view.note}
        </Text>
      </ScrollView>

      <View style={styles.actions}>
        <SheetButton label={ackLabel} kind="primary" onPress={onAcknowledge} />
        <SheetButton label={viewLabel} kind="secondary" onPress={onViewBookings} />
      </View>
    </View>
  );
}

/** Botón ancho de la ventana (igual que el de AnnouncementModal): principal = cobre con texto carbón (presionado sólido en cobre claro); secundario = crema sin relleno con borde crema (presionado sólido #2E2F35). 48 dp de alto mínimo; sin opacidad. */
function SheetButton({ label, kind, onPress }: { label: string; kind: 'primary' | 'secondary'; onPress: () => void }) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        primary
          ? { backgroundColor: pressed ? c.buttonPressed : c.button }
          : { backgroundColor: pressed ? PRESSED_GRAPHITE : 'transparent', borderWidth: 1, borderColor: c.primary },
      ]}
    >
      <Text style={[styles.buttonText, { color: primary ? c.buttonText : c.primary }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 14, 0.6)',
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: CARD_MAX_WIDTH,
    borderRadius: RADIUS.xl,
    padding: CARD_PADDING,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 22,
    fontFamily: 'Anton_400Regular',
  },
  scroll: {
    marginTop: 14,
    flexShrink: 1,
  },
  rows: {
    gap: 8,
  },
  row: {
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
  rowName: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Inter_600SemiBold',
  },
  rowWhen: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
  },
  rowReason: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
  },
  more: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Inter_600SemiBold',
    paddingHorizontal: 4,
  },
  note: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    paddingHorizontal: 4,
  },
  actions: {
    gap: 10,
    marginTop: 16,
  },
  button: {
    minHeight: 48,
    borderRadius: 999,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
});

/** Estilos de la hoja y su fondo, compartidos con WaitlistNoticeModal (para que las dos ventanas queden idénticas). */
export const noticeSheetStyles = styles;
