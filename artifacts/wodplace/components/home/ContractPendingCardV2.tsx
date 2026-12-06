import React from 'react';
import { NoticeCardV2 } from '@/components/home/NoticeCardV2';
import { TEXTS } from '@/components/home/contractPendingV2Spec';

/**
 * TARJETA "CONTRATO PENDIENTE", VERSIÓN DESTACADA (decisión (ag); pedidos 63 a 65). Conectada a Inicio real (pedido 65; HomeView) en lugar del banner anterior (PendingContractBanner, retirado); también se ve en "Estados de Inicio (dev)" → "Ver avisos" y "Todos los avisos".
 * Mismo toque y mismo destino que el aviso de siempre (Contratos Activos): solo dibuja y llama a `onPress`. El dibujo vive en NoticeCardV2 (compartido con el aviso fijo del box, decisión (ai)); aquí solo están los textos y el ícono del contrato, sin cambio alguno en cómo se ve.
 */
export function ContractPendingCardV2({ onPress }: { onPress: () => void }) {
  return (
    <NoticeCardV2
      onPress={onPress}
      idPrefix="contrato-v2"
      icon="file-text"
      labelIcon="alert-circle"
      label={TEXTS.label}
      title={TEXTS.title}
      description={TEXTS.description}
      accessibilityLabel={TEXTS.a11yLabel}
      accessibilityHint={TEXTS.a11yHint}
    />
  );
}
