/**
 * Colores PUROS de la parte de arriba de Perfil (v1, 2026-12): solo tokens de la paleta (sin hex a mano) y, como en Agenda, sin opacidad.
Dentro de una tarjeta de grafito tipo Inicio (opción B, elegida el 2026-12-08). El estado de la cuenta: punto verde (token statusActive, decisión (as)) cuando está activa, y rojo cuando no lo está; el texto va en el color de texto de la superficie. Los contrastes de cada par
 * se miden en scripts/src/test-home-logic.ts.
 */
export type ProfileTopPalette = {
  /** Superficie (grafito) sobre la que va la parte de arriba. */
  surface: string;
  text: string;
  textMuted: string;
  /** Punto de "Cuenta Activa". */
  dotActive: string;
  /** Punto de "Cuenta inactiva". */
  dotInactive: string;
  /** Cámara de la foto: círculo de cobre (oscuro sobre la crema, normal sobre el grafito), ícono y borde del color de la superficie. */
  cameraBg: string;
  cameraIcon: string;
  cameraBorder: string;
  /** Fondo de la etiqueta de nivel: carbón sobre el grafito. */
  tagBackground: string;
};

type Source = {
  cream: string;
  foreground: string;
  creamMuted: string;
  navActiveTextSmall: string;
  destructiveTextSmall: string;
  destructive: string;
  charcoal: string;
  charcoalAccent: string;
  charcoalAccentLight: string;
  statusActive: string;
  charcoalMuted: string;
  nextClassCard: string;
  nextClassCardForeground: string;
};

export function profileTopPalette(p: Source): ProfileTopPalette {
  return {
    surface: p.nextClassCard,
    text: p.nextClassCardForeground,
    textMuted: p.charcoalMuted,
    dotActive: p.statusActive,
    dotInactive: p.destructive,
    cameraBg: p.charcoalAccent,
    cameraIcon: p.charcoal,
    cameraBorder: p.nextClassCard,
    tagBackground: p.charcoal,
  };
}

/** Texto del estado de la cuenta (sin color: el color lo da el punto). */
export function accountStatusLabel(status: string | null | undefined): { active: boolean; label: string } {
  return status === 'active' ? { active: true, label: 'Cuenta Activa' } : { active: false, label: 'Cuenta inactiva' };
}
