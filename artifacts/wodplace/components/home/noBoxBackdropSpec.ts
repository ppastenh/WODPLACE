import { contrastRatio } from './colorMath';

/**
 * FONDO CON TEXTURA de la tarjeta "Todavía no tienes un box" (decisión (ac); pedido 62). Datos del archivo versionado `home-fondo-sin-box.jpg` y su medición, en lógica pura (sin React Native) para que las pruebas los lean.
 * La foto es "Gray concrete floor" de František G. (Unsplash; créditos en CREDITOS-IMAGENES.md), pasada a tono GRAFITO: rampa de #0D0F10 a un tope de #353535, de modo que el texto crema y el gris cálido #A29E94 sigan ≥ 4,5:1 y el
 * borde de cobre del círculo, el ícono y el botón ≥ 3:1 en el peor punto. El archivo no se puede cambiar sin volver a medir: una prueba fija su hash.
 */
export const NOBOX_BACKDROP = {
  file: 'home-fondo-sin-box.jpg',
  /** 372 dp (el ancho de la tarjeta a 412 dp) × 3 y 199 dp (su alto máximo) × 3. */
  width: 1116,
  height: 597,
  maxBytes: 120 * 1024,
  bytes: 98890,
  sha256: '75f5ffeceb01d931ae28f155c9f54eb12ab64d4dd0f898989681ca4254c3c882',
  /** Techo de claridad de la rampa (ningún píxel supera su luminancia) y el peor píxel REAL del JPEG ya codificado. */
  tope: '#353535',
  peor: '#333536',
} as const;

export type NoBoxBackdropColors = { primary: string; secondary: string; circleBorder: string; icon: string; button: string };

/** Contraste de cada elemento contra el fondo en su peor punto (por defecto, el peor píxel real del archivo). */
export function noBoxBackdropContrasts(c: NoBoxBackdropColors, bg: string = NOBOX_BACKDROP.peor) {
  return {
    primary: contrastRatio(c.primary, bg),
    secondary: contrastRatio(c.secondary, bg),
    circleBorder: contrastRatio(c.circleBorder, bg),
    icon: contrastRatio(c.icon, bg),
    button: contrastRatio(c.button, bg),
  };
}
