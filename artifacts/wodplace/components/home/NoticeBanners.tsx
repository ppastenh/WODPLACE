import React from 'react';
import type { BoxAnnouncement } from '@workspace/api-client-react';
import { NoticeCardV2 } from '@/components/home/NoticeCardV2';

/**
 * El aviso fijo del box de Inicio, con el MISMO diseño de la tarjeta del contrato pendiente (decisión (ai); reemplaza la franja con borde crema, título 13 y cuerpo 12 de la decisión (ae)). Está conectado a Inicio real y también se ve en "Estados de Inicio (dev)" → "Ver avisos".
 * El contrato pendiente tiene su propia tarjeta (ContractPendingCardV2, pedido 65) y los avisos del plan también (pedido 68); las dos comparten el dibujo con esta (NoticeCardV2 el contrato; el plan tiene el suyo).
 */

export const PINNED_AVISO_LABEL = 'AVISO DEL BOX';
/** Líneas máximas del título y del cuerpo en la tarjeta de Inicio; el aviso completo (con imagen) se lee en la hoja de solo lectura. */
export const PINNED_AVISO_TITLE_LINES = 2;
export const PINNED_AVISO_BODY_LINES = 2;

/** Frase única para lectores de pantalla (la imagen NO va en la tarjeta, solo en la hoja). */
export function pinnedAvisoA11yLabel(announcement: Pick<BoxAnnouncement, 'title' | 'body'>): string {
  const text = [announcement.title, announcement.body].filter(Boolean).join('. ');
  return `Aviso del box: ${text}. Ver aviso completo`;
}

/**
 * Aviso fijo del box: toda la tarjeta es un botón (campana en el círculo y en la cápsula "AVISO DEL BOX", flecha pequeña de Inicio, presionado sólido) que abre el aviso completo en la hoja de solo lectura, sin confirmar ni marcar leído (decisión (af)).
 */
export function PinnedAvisoBanner({ announcement, onPress }: { announcement: BoxAnnouncement; onPress?: () => void }) {
  return (
    <NoticeCardV2
      onPress={onPress}
      idPrefix="aviso-fijo-v2"
      icon="bell"
      labelIcon="bell"
      label={PINNED_AVISO_LABEL}
      title={announcement.title}
      description={announcement.body}
      titleLines={PINNED_AVISO_TITLE_LINES}
      descriptionLines={PINNED_AVISO_BODY_LINES}
      accessibilityLabel={pinnedAvisoA11yLabel(announcement)}
    />
  );
}
