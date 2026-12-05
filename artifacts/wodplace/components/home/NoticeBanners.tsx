import React from 'react';
import type { BoxAnnouncement } from '@workspace/api-client-react';
import { NoticeBanner } from '@/components/ui/NoticeBanner';

/**
 * El aviso fijo del box de Inicio en la pieza NoticeBanner (pedido 43). Está conectado a Inicio real desde el pedido 50 y también se ve en "Estados de Inicio (dev)" → "Ver avisos". El contrato pendiente tiene su propia tarjeta (ContractPendingCardV2, pedido 65) y los avisos del plan también tienen su propia tarjeta (pedido 68; el banner anterior del plan se retiró).
 */

/**
 * Aviso fijo del box: info, con imagen opcional bajo el texto y hasta 4 líneas de cuerpo. Con `onPress` es un botón (flecha pequeña de Inicio, presionado sólido) que abre el aviso completo en la hoja de solo lectura (decisión (af));
 * sin `onPress` (los ejemplos de desarrollo antiguos) se dibuja como antes.
 */
export function PinnedAvisoBanner({ announcement, onPress }: { announcement: BoxAnnouncement; onPress?: () => void }) {
  const text = [announcement.title, announcement.body].filter(Boolean).join('. ');
  return (
    <NoticeBanner
      kind="fijo"
      icon="bell"
      title={announcement.title}
      body={announcement.body}
      bodyMaxLines={4}
      image={announcement.imageUrl}
      onPress={onPress}
      accessibilityLabel={onPress ? `Aviso del box: ${text}. Ver aviso completo` : undefined}
    />
  );
}
