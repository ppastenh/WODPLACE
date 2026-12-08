import { mixHex } from '../home/colorMath';

/**
 * Colores de la pantalla Agenda y de sus ventanas (rediseño, 2026-12). Lógica pura: solo tokens de la paleta y mezclas de dos tokens
 * (sin hex escritos a mano), igual que noBoxColors. Las tarjetas y el calendario son de grafito (como las tarjetas de Inicio) sobre la
 * superficie crema; el cobre claro marca lo seleccionado y lo reservado; el texto sobre cobre es carbón. Presionados SIEMPRE con color
 * sólido, nunca opacidad. Los contrastes de cada par se miden en scripts/src/test-agenda-colors.ts.
 */
export type AgendaPalette = {
  nextClassCard: string;
  nextClassCardPressed: string;
  nextClassCardForeground: string;
  charcoal: string;
  charcoalMuted: string;
  charcoalAccent: string;
  charcoalAccentLight: string;
  cream: string;
  creamMuted: string;
  destructive: string;
  foreground: string;
};

export type AgendaColors = {
  /** Superficie crema de la pantalla y su texto. */
  surface: string;
  surfaceText: string;
  surfaceTextMuted: string;
  /** Botones redondos de la cabecera del calendario (flechas) al presionar: sólido sobre la crema. */
  surfaceButtonPressed: string;
  /** Tarjetas grafito (calendario y clases). */
  card: string;
  cardPressed: string;
  cardText: string;
  cardTextMuted: string;
  /** Cobre claro para texto, íconos y bordes sobre el grafito. */
  accent: string;
  /** Cobre de los botones y del círculo del día elegido; el texto sobre él es carbón. */
  button: string;
  buttonPressed: string;
  buttonText: string;
  /** Día elegido del calendario: círculo de cobre con texto carbón. */
  daySelected: string;
  daySelectedPressed: string;
  daySelectedText: string;
  /** Días no disponibles o de otro mes (sin opacidad: un gris sólido). */
  dayDisabled: string;
  /** Clase terminada (sin reserva): textos sólidos más apagados en vez de opacidad. */
  endedText: string;
  endedBorder: string;
  /** Borde de la tarjeta: sutil si no hay reserva; cobre si el alumno está agendado o en lista de espera. */
  cardBorder: string;
  cardBorderBooked: string;
  /** Rojo para el texto de "Sí, cancelar" sobre el grafito; presionado: relleno de carbón sólido. */
  dangerPressedBg: string;
  danger: string;
};

export function agendaColors(p: AgendaPalette): AgendaColors {
  return {
    surface: p.cream,
    surfaceText: p.foreground,
    surfaceTextMuted: p.creamMuted,
    surfaceButtonPressed: mixHex(p.foreground, p.cream, 0.1),
    card: p.nextClassCard,
    cardPressed: p.nextClassCardPressed,
    cardText: p.nextClassCardForeground,
    cardTextMuted: p.charcoalMuted,
    accent: p.charcoalAccentLight,
    button: p.charcoalAccent,
    buttonPressed: p.charcoalAccentLight,
    buttonText: p.charcoal,
    daySelected: p.charcoalAccent,
    daySelectedPressed: p.charcoalAccentLight,
    daySelectedText: p.charcoal,
    dayDisabled: mixHex(p.charcoalMuted, p.nextClassCard, 0.6),
    endedText: p.charcoalMuted,
    endedBorder: p.nextClassCardPressed,
    cardBorder: p.nextClassCardPressed,
    cardBorderBooked: p.charcoalAccent,
    danger: p.destructive,
    dangerPressedBg: p.charcoal,
  };
}
