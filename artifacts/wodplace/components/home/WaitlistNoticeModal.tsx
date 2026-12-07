import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import type { WaitlistNotice } from '@/lib/waitlistNotices';
import { CancelNoticeCard, noticeSheetStyles } from '@/components/home/CancelNoticeModal';
import {
  WAITLIST_NOTICE_ACK_LABEL,
  WAITLIST_NOTICE_ICON,
  WAITLIST_NOTICE_VIEW_LABEL,
  waitlistNoticeView,
} from '@/components/home/waitlistNoticeModel';

/**
 * VENTANA "TE INSCRIBIMOS EN UNA CLASE" (lista de espera; nivel 3: Inicio la abre solo cuando no hay una ventana importante ni una de cancelación).
 * Es la MISMA hoja que la de cancelación (CancelNoticeCard: grafito, círculo de cobre, título en Anton crema, filas en #232428, botón principal de
 * cobre y secundario en crema, presionado sólido, sin opacidad), con el ícono calendario con check y sus propios textos.
 *  - "Entendido" marca los avisos como leídos; "Ver mis reservas" los marca y lleva a Perfil > Agendado.
 *  - Tocar el fondo o "atrás" cierra SIN marcar como leído (Inicio no la vuelve a abrir en esta sesión).
 * La lógica de qué mostrar y el orden respecto de las otras ventanas están en waitlistNoticeModel.ts.
 */
interface WaitlistNoticeModalProps {
  visible: boolean;
  notices: WaitlistNotice[];
  /** "Entendido": marcar leídos. */
  onAcknowledge: (ids: string[]) => void;
  /** "Ver mis reservas": marcar leídos e ir a Perfil > Agendado. */
  onViewBookings: (ids: string[]) => void;
  /** Fondo o "atrás": cerrar sin marcar leído. */
  onDismiss: (ids: string[]) => void;
}

export function WaitlistNoticeModal({ visible, notices, onAcknowledge, onViewBookings, onDismiss }: WaitlistNoticeModalProps) {
  const view = waitlistNoticeView(notices);
  if (!view) return null;
  const dismiss = () => onDismiss(view.ids);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismiss}>
      <Pressable style={noticeSheetStyles.backdrop} onPress={dismiss} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <View style={noticeSheetStyles.centerWrap} pointerEvents="box-none">
        <CancelNoticeCard
          view={view}
          iconName={WAITLIST_NOTICE_ICON}
          ackLabel={WAITLIST_NOTICE_ACK_LABEL}
          viewLabel={WAITLIST_NOTICE_VIEW_LABEL}
          onAcknowledge={() => onAcknowledge(view.ids)}
          onViewBookings={() => onViewBookings(view.ids)}
        />
      </View>
    </Modal>
  );
}
