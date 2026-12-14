import React from 'react';
import { Modal } from 'react-native';
import { PhotoViewer } from '@/components/profile/PhotoViewer';

/**
 * El visor de fotos (`PhotoViewer`) metido en su propia ventana, para usarlo FUERA del detalle de una publicación (feed de Comunidad). Dentro del
 * detalle sigue yendo en el mismo Modal, como siempre (no se abren dos ventanas). Atrás de Android cierra el visor.
 */
export function PhotoViewerModal({ uris, startIndex, onClose }: { uris: readonly string[]; startIndex: number | null; onClose: () => void }) {
  if (startIndex === null) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <PhotoViewer uris={uris} startIndex={startIndex} onClose={onClose} />
    </Modal>
  );
}
