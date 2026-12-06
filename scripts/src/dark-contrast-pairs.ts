/**
 * Pares texto/fondo REALES de la paleta oscura (artifacts/wodplace/constants/darkColors.ts) y su medición con la fórmula de
 * contraste WCAG 2.x. Lo usan la prueba (test-dark-contrast.ts, que FALLA bajo el mínimo) y los informes de antes/después.
 *
 * Mínimos: 4,5:1 para texto y 3:1 para íconos y bordes de campos de formulario. El borde decorativo (`border`) no se mide:
 * no delimita un campo (para eso existe `inputBorder`).
 */
/**
 * `bgOver` / `textOver`: el token se dibuja con esa opacidad sobre otro token (insignias con `opacity`).
 * `bgLiteral`: un color escrito a mano (hex) con opacidad sobre un token (por ejemplo rgba(224,82,74,0.15) sobre el fondo).
 */
export type Over = { over: string; alpha: number };
export type Pair = {
  text: string;
  bg: string;
  min: 4.5 | 3;
  note: string;
  bgOver?: Over;
  textOver?: Over;
  bgLiteral?: { hex: string; over: string; alpha: number };
  /**
   * EXCEPCIÓN ACEPTADA: el par NO cumple su mínimo y se acepta a propósito. La prueba NO finge que cumple ni falla el resto: comprueba que el valor medido siga
   * siendo el registrado (si cambia el color o el velo, avisa) y deja constancia de la fecha y de quién la aceptó.
   */
  accepted?: { value: number; date: string; by: string };
};

const t = (text: string, bg: string, note: string): Pair => ({ text, bg, min: 4.5, note });
const ui = (text: string, bg: string, note: string): Pair => ({ text, bg, min: 3, note });

export const PAIRS: Pair[] = [
  // Texto principal
  t('foreground', 'background', 'texto principal'),
  t('foreground', 'card', 'texto en tarjeta'),
  t('cardForeground', 'card', 'texto de tarjeta'),
  t('foreground', 'input', 'texto en campo'),
  t('foreground', 'muted', 'texto sobre muted'),
  t('foreground', 'cardPressed', 'tarjeta presionada'),
  t('foreground', 'successBackground', 'PR destacado'),
  t('foreground', 'warningBackground', 'avisos'),
  // Texto secundario
  t('mutedForeground', 'background', 'texto secundario'),
  t('mutedForeground', 'card', 'texto secundario en tarjeta'),
  t('mutedForeground', 'muted', ''),
  t('mutedForeground', 'mutedPressed', 'muted presionado'),
  t('mutedForeground', 'input', 'placeholder en campo'),
  t('navInactive', 'background', 'leyendas y pestañas inactivas'),
  t('navInactive', 'card', 'leyendas en tarjeta'),
  t('navInactive', 'input', ''),
  t('navInactive', 'cardPressed', 'leyendas en tarjeta presionada'),
  t('navInactive', 'successBackground', 'PR destacado'),
  t('navInactive', 'warningBackground', 'avisos'),
  // Cobre
  t('navActive', 'background', 'cobre como texto/ícono'),
  t('navActive', 'card', ''),
  t('navActive', 'cardPressed', ''),
  t('navActive', 'input', ''),
  t('navActiveTextSmall', 'background', 'texto chico cobre'),
  t('navActiveTextSmall', 'card', ''),
  t('card', 'navActive', 'texto de tarjeta sobre cobre (lista de espera)'),
  t('card', 'navActivePressed', 'idem, presionado'),
  // Botones y rellenos
  t('primaryForeground', 'primary', 'botón primario'),
  t('primaryForeground', 'primaryPressed', 'botón primario presionado'),
  t('secondaryForeground', 'secondary', 'botón secundario'),
  t('secondaryForeground', 'secondaryPressed', 'presionado'),
  t('accentForeground', 'accent', 'chips y WOD'),
  t('destructiveForeground', 'destructive', 'botón destructivo'),
  t('destructiveForeground', 'destructivePressed', 'presionado'),
  t('destructiveTextSmall', 'background', 'error en texto'),
  t('destructiveTextSmall', 'card', ''),
  t('destructiveTextSmall', 'input', ''),
  t('destructiveTextSmall', 'cardPressed', ''),
  t('successForeground', 'success', ''),
  t('success', 'background', 'verde como texto'),
  t('success', 'card', ''),
  t('success', 'successBackground', ''),
  t('warning', 'background', 'ámbar como texto'),
  t('warning', 'card', ''),
  t('warning', 'warningBackground', ''),
  t('navFloatingForeground', 'navFloating', 'botón Agendar'),
  t('navFloatingForeground', 'navFloatingPressed', 'Agendar presionado'),
  t('adminActionForeground', 'adminAction', 'botón de panel en el menú'),
  t('adminActionForeground', 'adminActionPressed', 'presionado'),
  t('nextClassCardForeground', 'nextClassCard', 'tarjeta de próxima clase'),
  t('nextClassCardForeground', 'nextClassCardPressed', 'presionada'),
  t('warningForeground', 'warning', 'ícono del aviso de plan por vencer'),
  t('accentForeground', 'accentGradientEnd', 'texto de la frase sobre el extremo del degradado'),
  t('accentForeground', 'accent', 'texto de la frase sobre el inicio del degradado'),
  t('navActive', 'secondary', 'inicial del box y avatares'),
  t('inactive', 'background', 'gris inactivo como texto'),
  t('inactive', 'card', ''),
  t('inactive', 'nextClassCard', 'meta de la tarjeta de próxima clase'),
  t('inactive', 'nextClassCardPressed', 'meta, presionada'),
  t('inactiveForeground', 'inactive', 'chip inactivo'),
  // Menú lateral (SideDrawer)
  t('primary', 'card', 'nombre del plan/enlace en cobre sobre el menú'),
  t('secondaryForeground', 'secondary', 'fila activa del menú'),
  t('foreground', 'secondary', 'texto sobre el relleno de fila activa'),
  t('destructiveForeground', 'destructive', 'contador de notificaciones del menú (#FFFFFF)'),
  t('destructiveTextSmall', 'card', 'Cerrar sesión'),
  // Perfil
  t('successForeground', 'success', 'Cuenta Activa (texto y punto)'),
  { ...t('destructiveAccent', 'background', 'Cuenta no activa sobre su tinte rgba(224,82,74,0.15)'), bgLiteral: { hex: '#E0524A', over: 'background', alpha: 0.15 } },
  t('navActive', 'background', 'pestaña activa de Perfil'),
  t('navInactive', 'background', 'pestaña inactiva de Perfil'),
  t('foreground', 'input', 'opción del interruptor de Apariencia'),
  // Calendario y Agendar (WeekCalendar, MonthCalendar, ClassCard y sus insignias)
  t('primaryForeground', 'primary', 'día seleccionado'),
  ui('primary', 'card', 'borde del día de hoy y punto de cupo'),
  t('primary', 'card', 'cifras y enlaces en cobre dentro de ClassCard'),
  t('mutedForeground', 'card', 'días fuera de mes, coach y detalles'),
  ui('success', 'card', 'punto de día con clase reservada'),
  t('secondaryForeground', 'secondary', 'insignia "Agendado"'),
  t('secondaryForeground', 'secondaryPressed', 'insignia "Agendado" presionada'),
  t('destructiveForeground', 'destructive', 'insignia "Cancelando"'),
  { ...ui('secondaryForeground', 'secondary', 'insignia "Terminada" (estado deshabilitado a propósito, opacidad 0,6; 3:1)'), bgOver: { over: 'card', alpha: 0.6 }, textOver: { over: 'card', alpha: 0.6 } },
  // Esqueleto de carga en el tema oscuro (inputBorder sobre la tarjeta y sobre la tarjeta de próxima clase)
  ui('inputBorder', 'nextClassCard', 'esqueleto de la tarjeta de próxima clase'),
  // Barra de pestaña activa (3 px, solo tema oscuro)
  ui('navActive', 'card', 'barra de acento sobre el ícono activo'),
  // Comunidad (publicaciones, comentarios, hojas de comentarios, avisos y reporte)
  t('likeAccent', 'card', 'corazón y contador de "me gusta" en la tarjeta'),
  t('likeAccent', 'background', 'corazón y contador sobre el fondo (hojas)'),
  t('primaryForeground', 'navActive', 'enviar comentario, Reportar, Reintentar, avatar del box'),
  t('primaryForeground', 'navActivePressed', 'idem, presionado'),
  t('navInactive', 'navBorder', 'texto de "Reportar" deshabilitado'),
  t('destructiveAccent', 'card', 'acción destructiva en la hoja de opciones (Eliminar)'),
  t('warning', 'warningBackground', 'etiqueta BOX'),
  t('navInactive', 'background', 'hora, contadores y textos de apoyo'),
  ui('inputBorderNav', 'background', 'borde del campo de publicación y del botón de adjuntar imágenes'),
  ui('inputBorderNav', 'card', 'borde sobre tarjeta'),
  // WOD del día y resultados
  t('mutedForeground', 'card', 'descripción del WOD y separador de tiempo'),
  t('foreground', 'background', 'notas del WOD (caja sobre la tarjeta) y campos de tiempo'),
  t('secondaryForeground', 'secondary', 'formato y nivel del WOD'),
  t('primaryForeground', 'primaryPressed', 'botón Guardar resultado presionado'),
  // Plan (el plan suscrito invierte los colores: relleno foreground, texto background)
  t('background', 'foreground', 'nombre, precio y beneficios del plan suscrito'),
  t('successForeground', 'success', 'etiqueta "Suscrito"'),
  t('primary', 'card', 'ícono de beneficio de los planes no suscritos'),
  // Contratos activos
  t('successForeground', 'success', 'etiqueta "Leído"'),
  t('primaryForeground', 'inactive', 'etiqueta "Pendiente"'),
  t('destructiveAccent', 'secondary', 'enlace "Retirar" sobre el cuadro de aceptado'),
  t('mutedForeground', 'secondary', 'avisos dentro de cuadros secundarios'),
  t('secondaryForeground', 'secondary', 'cuadro de contrato aceptado y de faltantes'),
  t('primaryForeground', 'primary', 'palomita de las casillas marcadas'),
  ui('inputBorder', 'card', 'borde de los campos de contacto y fecha'),
  // Barra de fila activa del menú lateral (3 px, solo tema oscuro)
  ui('navActive', 'secondary', 'barra de acento junto a la fila activa'),
  // Notificaciones, Datos personales y detalle del box (solo tokens: sin cambios de código)
  t('foreground', 'secondary', 'notificación sin leer (su relleno es secondary)'),
  t('mutedForeground', 'secondary', 'cuerpo y fecha de la notificación sin leer'),
  ui('destructive', 'secondary', 'punto rojo de notificación sin leer'),
  t('success', 'card', 'estado "Activa" en Datos personales'),
  t('inactive', 'card', 'estado inactivo en Datos personales'),
  t('primaryForeground', 'primary', 'inicial del logo del box en Datos personales y detalle del box'),
  t('secondaryForeground', 'secondaryPressed', 'redes sociales presionadas (detalle del box)'),
  // Pantallas de acceso y candado
  t('authText', 'authBackground', ''),
  t('authText', 'authCard', ''),
  t('authText', 'authInput', ''),
  t('authMuted', 'authBackground', ''),
  t('authMuted', 'authCard', ''),
  t('authMuted', 'authInput', ''),
  // Íconos y bordes de campos (3:1)
  ui('inputBorder', 'background', 'borde de campo'),
  ui('inputBorder', 'card', 'borde de campo en tarjeta'),
  ui('inputBorder', 'input', 'borde sobre el relleno del campo'),
  ui('destructive', 'background', 'punto/relleno rojo (campana)'),
];

/**
 * Pares del diseño nuevo de Inicio (decisión (k)), medidos contra la paleta CLARA, porque ese diseño es de claro fijo.
 * El punto más claro de la foto real clase-piernas.jpg mide luminancia 0,83 (gris sRGB 235, #EBEBEB), medido con System.Drawing
 * sobre los 747.360 píxeles; el vidrio es negro al 60 % y se mezcla en sRGB, como hace React Native.
 * La foto activa hoy (home-banner-anillo.jpg, decisión (o)) mide gris 239 como máximo bajo la tarjeta SIN velo y 58 con velo 40 % y vidrio
 * (crema 9,43:1 a 9,63:1 según el ancho): la diferencia con el #EBEBEB (235) del par sin velo es de 4 niveles de gris y no cambia el resultado (crema 5,3:1 con el vidrio, sobre el mínimo de 4,5:1).
 */
export const PAIRS_LIGHT: Pair[] = [
  // Barra superior
  t('cream', 'charcoal', 'logo WODPLACE y menú/campana sobre la barra'),
  t('cream', 'charcoalPressed', 'menú/campana presionados'),
  ui('navActive', 'charcoal', 'punto cobre de notificaciones sobre la barra'),
  ui('navActive', 'charcoalPressed', 'punto cobre sobre el botón presionado'),
  t('#A29E94', 'charcoal', 'gris claro sobre carbón'),
  // Tarjeta de vidrio sobre la foto (peor caso: el punto más claro de la foto)
  { ...t('cream', 'charcoal', 'nombre del box y saludo, PEOR caso: punto más claro de la foto SIN velo, vidrio 60 %'), bgLiteral: { hex: '#000000', over: '#EBEBEB', alpha: 0.6 } },
  { ...t('cream', 'charcoal', 'idem con el velo mínimo (40 %) sobre el punto más claro'), bgLiteral: { hex: '#000000', over: '#8D8D8D', alpha: 0.6 } },
  // Peor caso con el banner de 202 dp (foco 50 % / 75 %), medido sobre la foto real con System.Drawing en anchos de 320, 360 y 412 dp, con el
  // velo mínimo (40 %) y el vidrio al 60 %: el gris sRGB del fondo más claro bajo la tarjeta (el más desfavorable de los tres anchos).
  // La barra superior ya NO va sobre la foto: es carbón sólido (pares cream/charcoal y cream/charcoalPressed de arriba).
  t('cream', '#3A3A3A', 'tarjeta de vidrio con el banner de 192 dp, foto entera o recortada: peor caso de los tres anchos'),
  // Borde de cobre al 50 % de la tarjeta de vidrio sobre ese peor fondo (el texto queda a 10 dp del borde; el halo va FUERA de la tarjeta).
  // El borde pasó al cobre claro #C79A6B al 45 %; el gris más claro bajo la tarjeta con el banner actual es 240 en los tres anchos (base 60 con
  // velo 40 % y vidrio 60 %), por eso la base es #3C3C3C: 4,52:1 (a 0,5 daba 4,27:1).
  { ...t('cream', '#3C3C3C', 'texto crema junto al borde de cobre claro al 45 %, peor caso'), bgLiteral: { hex: '#C79A6B', over: '#3C3C3C', alpha: 0.45 } },
  // Recuadro de cobre CLARO #C79A6B al 55 % (marcador del logo del box, LOGO_MARKER_ALPHA = 8C) con letra blanca (a 0,60 daba 4,41:1 a 320 dp): base más clara bajo el recuadro (peor caso:
  // la madera del aro, gris 229 sin velo -> 57 con velo 40 % y vidrio 60 %; se usa 58 para cubrir ambos recortes de la foto) y base casi negra.
  { ...t('primaryForeground', 'charcoalAccentLight', 'inicial blanca sobre el cobre claro al 55 %, base más clara bajo el recuadro (4,78:1 a 320 y 360 dp)'), bgLiteral: { hex: '#C79A6B', over: '#3A3A3A', alpha: 0.55 } },
  { ...t('primaryForeground', 'charcoalAccentLight', 'inicial blanca sobre el cobre claro al 55 %, base casi negra'), bgLiteral: { hex: '#C79A6B', over: '#020202', alpha: 0.55 } },
  // Menú inferior nuevo (decisión (p)): carbón fijo con rótulos de 11 sp (texto, 4,5:1) e íconos y borde de Agenda (3:1). El ítem YA seleccionado
  // no se rellena al presionarlo (tocarlo no navega), así que no hay par cobre sobre charcoalPressed para el texto: ahí el cobre da 4,44:1.
  t('charcoalMuted', 'charcoal', 'rótulo inactivo del menú inferior'),
  t('charcoalMuted', 'charcoalPressed', 'rótulo inactivo presionado'),
  t('charcoalAccent', 'charcoal', 'rótulo seleccionado del menú inferior (cobre #B98250, ya sin uso: la enmienda de (p) pasó al cobre claro)'),
  ui('charcoalMuted', 'charcoal', 'ícono inactivo del menú inferior'),
  ui('charcoalMuted', 'charcoalPressed', 'ícono inactivo presionado'),
  ui('charcoalAccent', 'charcoal', 'ícono seleccionado y borde de Agenda'),
  ui('charcoalAccent', 'charcoalPressed', 'ícono y borde de Agenda presionado'),
  // Enmienda de (p): opción seleccionada y borde de Agenda en cobre claro #C79A6B (charcoalAccentLight).
  t('charcoalAccentLight', 'charcoal', 'rótulo seleccionado del menú inferior, cobre claro'),
  ui('charcoalAccentLight', 'charcoal', 'ícono seleccionado y borde de Agenda, cobre claro'),
  ui('charcoalAccentLight', 'charcoalPressed', 'ícono y borde de Agenda presionado, cobre claro'),
  // Regla del cobre (pedido 13): el punto de la campana y el halo de la tarjeta de vidrio pasan al cobre claro. El punto es un ícono sobre carbón
  // (3:1); el halo es decorativo (anillos de 22 %, 11 % y 5 % de opacidad fuera de la tarjeta, sin texto encima). El recuadro de cobre y el borde
  // de la tarjeta también pasaron al cobre claro (ver los pares de más arriba: marcador al 55 % y borde al 45 %).
  ui('charcoalAccentLight', 'charcoal', 'punto de la campana sobre la barra de carbón'),
  // Tarjeta "Tu próxima clase" rediseñada (decisión (r)): fondo grafito/carbón con textura a la derecha y velo negro (100 % hasta el 66 % del
  // ancho, 20 % en el borde derecho; foto al 80 %). Peor caso = el punto más claro de cualquier foto (la pizarra elegida, el aro y, como referencia, otras candidatas aclaradas con gamma 0,70; L máx. 0,991) en 320, 360 y 412 dp; los
  // patrones dibujados en código (rombos, líneas, puntos) son más oscuros que ese peor caso, así que quedan cubiertos por estos pares.
  t('nextClassCardForeground', 'charcoal', 'tarjeta de próxima clase: nombre y textos crema sobre el fondo plano'),
  t('nextClassCardForeground', 'nextClassCardPressed', 'tarjeta de próxima clase: textos crema, presionada'),
  t('charcoalMuted', 'nextClassCardPressed', 'tarjeta de próxima clase: gris cálido (etiqueta, coach, duración y nivel), presionada; el gris va siempre sobre el tramo 100 % negro'),
  t('nextClassCardForeground', '#555555', 'tarjeta de próxima clase: nombre de la clase sobre la textura, peor caso (gris 85)'),
  t('nextClassCardForeground', '#6A6A6A', 'tarjeta de próxima clase: nombre de la clase sobre la textura, presionada, peor caso (gris 106)'),
  { ...ui('nextClassCardForeground', 'charcoal', 'tarjeta de próxima clase: flecha crema en su círculo de vidrio sobre la textura, peor caso'), bgLiteral: { hex: '#000000', over: '#8B8B8B', alpha: 0.6 } },
  { ...ui('charcoalAccent', 'charcoal', 'tarjeta de próxima clase: borde cobre del círculo de la flecha, peor caso'), bgLiteral: { hex: '#000000', over: '#8B8B8B', alpha: 0.6 } },
  { ...ui('charcoalAccentLight', 'charcoal', 'tarjeta de próxima clase: borde cobre claro del círculo de la flecha, peor caso'), bgLiteral: { hex: '#000000', over: '#8B8B8B', alpha: 0.6 } },
  // Tarjeta de frases del día (decisión (s)), opción C editorial. Los tokens quote* valen lo mismo en las dos paletas. El degradado va de quoteCream
  // a cream: se miden los dos extremos. Comillas y montañas son decorativas (sin mínimo; sus razones se informan en ESTADO.md).
  t('quoteInk', 'quoteCream', 'frase: grafito suave sobre el crema (extremo claro del degradado)'),
  t('quoteInk', 'cream', 'frase: grafito suave sobre el beige (extremo oscuro del degradado)'),
  ui('quoteInk', 'quoteCream', 'ícono de compartir sobre el crema'),
  ui('quoteInk', 'border', 'ícono de compartir presionado (círculo sólido border)'),
  t('quoteCopperText', 'quoteCream', 'resaltado final en cobre oscuro sobre el crema'),
  t('quoteCopperText', 'cream', 'resaltado final en cobre oscuro sobre el beige (extremo oscuro del degradado)'),
  // Tarjeta de frases con foto: velo oscuro #0D0F10 UNIFORME del 74 % sobre el punto más claro de la foto (gris 255); el texto va en crema, el resaltado en un
  // marcador de cobre claro con texto oscuro y el ícono de compartir sobre un disco rgba(0,0,0,0.6). (El 74 % es el mínimo con el que el cobre claro de la letra llega a 4,5:1; a 62 % daba 2,97:1.)
  { ...t('nextClassCardForeground', 'charcoal', 'frase con foto: texto crema sobre el velo del 74 % y el punto más claro de la foto'), bgLiteral: { hex: '#0D0F10', over: '#FFFFFF', alpha: 0.74 } },
  t('charcoal', 'charcoalAccentLight', 'frase con foto: texto oscuro sobre el marcador de cobre claro'),
  // Ícono de compartir SIN círculo visible: crema directo sobre la foto con el velo del 62 % (peor caso: gris 255), mínimo 3:1; al presionar, sobre el círculo sólido nextClassCardPressed.
  { ...ui('nextClassCardForeground', 'charcoal', 'frase con foto: ícono de compartir crema sin círculo, sobre el velo del 74 % y el punto más claro de la foto'), bgLiteral: { hex: '#0D0F10', over: '#FFFFFF', alpha: 0.74 } },
  ui('nextClassCardForeground', 'nextClassCardPressed', 'frase con foto: ícono de compartir crema sobre el círculo sólido al presionar'),
  // Corrección de contraste (2026-12-02; retira la EXCEPCIÓN ACEPTADA de Pía del 2026-11-14, 1,64:1): la frase y sus dos comillas en cobre claro #E8B781 (medalCopperLight) sobre la foto con el velo del 74 %, el MÍNIMO que llega a 4,5:1
  // en el peor punto (gris 255, igual a 320, 360 y 412 dp): 4,65:1; con la foto media (gris 128) 7,68:1; con la más oscura (gris 0) 10,81:1. Las palabras resaltadas van en crema (7,53:1, el par de arriba).
  { ...t('medalCopperLight', 'charcoal', 'frase con foto: letra y comillas en cobre claro #E8B781 sobre el velo del 74 % y el punto más claro de la foto'), bgLiteral: { hex: '#0D0F10', over: '#FFFFFF', alpha: 0.74 } },
  { ...t('medalCopperLight', 'charcoal', 'frase con foto: letra en cobre claro #E8B781 sobre el velo del 74 % y el punto MÁS OSCURO de la foto (gris 0)'), bgLiteral: { hex: '#0D0F10', over: '#000000', alpha: 0.74 } },
  // Tarjeta "Progreso mensual" (decisión (v), ajuste del 2026-11-15): el MISMO fondo de cobre oscuro de Medallas (degradado #754522 → #8B5E34 con brillo) con TODO el texto en crema; barra como la
  // de Medallas (relleno medalProgress sobre la pista café); cápsula "Plan ilimitado" de carbón con texto crema y borde de cobre claro. Reemplaza al cobre claro con letra oscura. Vale igual a 320, 360 y 412 dp.
  t('nextClassCardForeground', '#85552f', 'progreso mensual: título y número (crema) sobre el brillo del extremo izquierdo'),
  t('nextClassCardForeground', '#80522b', 'progreso mensual: texto (crema) sobre el punto medio del degradado'),
  t('nextClassCardForeground', 'navActiveTextSmall', 'progreso mensual: "N reservada(s)" y "Plan ilimitado" cerca del extremo derecho; peor punto del texto (crema)'),
  t('nextClassCardForeground', 'navActiveTextSmall', 'progreso mensual, estado sin plan: "Sin plan activo" (crema) sobre el extremo derecho'),
  ui('medalProgress', '#472f1e', 'progreso mensual: relleno de la barra contra su pista (la de Medallas)'),
  ui('medalProgress', '#85552f', 'progreso mensual: relleno de la barra contra la tarjeta (brillo del extremo izquierdo)'),
  ui('medalProgress', '#80522b', 'progreso mensual: relleno de la barra contra la tarjeta (punto medio del degradado)'),
  t('nextClassCardForeground', 'charcoal', 'progreso mensual: texto crema de la cápsula "Plan ilimitado" sobre su carbón'),
  ui('medalCopperLight', 'navActiveTextSmall', 'progreso mensual: borde de cobre claro de la cápsula contra el peor punto del fondo (extremo derecho)'),
  ui('medalCopperLight', '#80522b', 'progreso mensual: borde de cobre claro de la cápsula contra el punto medio del degradado'),
  // NoticeBanner (pedido 43; components/ui/NoticeBanner.tsx): banner de aviso grafito #18191A (nextClassCard) y #2E2F35 (nextClassCardPressed, sólido) al presionar. Título crema, cuerpo #BDB6A8 (color nuevo, escrito a mano en
  // noticeBannerSpec.ts), ícono en cobre claro #C79A6B y contorno del círculo en cobre #B98250 (el nivel "importante", la franja, el rótulo y el chevron se retiraron con el banner del contrato, pedido 65). Vale igual a 320, 360 y 412 dp (no depende del tamaño).
  t('nextClassCardForeground', 'nextClassCard', 'banner de aviso: título (crema) sobre el grafito'),
  t('nextClassCardForeground', 'nextClassCardPressed', 'banner de aviso: título (crema) sobre el grafito presionado'),
  t('noticeBodyGray', 'nextClassCard', 'banner de aviso: cuerpo (#BDB6A8) sobre el grafito'),
  t('noticeBodyGray', 'nextClassCardPressed', 'banner de aviso: cuerpo (#BDB6A8) sobre el grafito presionado'),
  ui('charcoalAccentLight', 'nextClassCard', 'banner de aviso: ícono (cobre claro) sobre el grafito'),
  ui('charcoalAccentLight', 'nextClassCardPressed', 'banner de aviso: ícono (cobre claro) sobre el grafito presionado'),
  ui('charcoalAccent', 'nextClassCard', 'banner de aviso: contorno del círculo del ícono sobre el grafito'),
  ui('charcoalAccent', 'nextClassCardPressed', 'banner de aviso: contorno del círculo del ícono sobre el grafito presionado'),
  // Tarjeta del WOD (decisión (ab); components/home/WodCard.tsx y wodCardColors.ts): grafito #18191A y #2E2F35 sólido al presionar, superficie interna #232428 (mezcla 50 % de los dos), crema, gris cálido charcoalMuted #A29E94,
  // cobre #B98250 (rayo, bordes de etiquetas y de la flecha), cobre claro #C79A6B (rótulo, borde de la tarjeta especial, "Registrado" y texto de la cápsula "SOLO HOY") y cápsula de cobre muy oscuro (cobre al 20 % sobre el grafito).
  // Rombos del moleteado: crema al 5 % (peor punto sobre el grafito: bgLiteral); al presionar la textura se apaga. Vale igual a 320, 360 y 412 dp.
  t('nextClassCardForeground', 'nextClassCard', 'WOD: nombre y texto principal (crema) sobre el grafito'),
  t('nextClassCardForeground', 'nextClassCardPressed', 'WOD: crema sobre el grafito presionado'),
  t('nextClassCardForeground', '#232428', 'WOD: etiquetas de modalidad (crema) sobre #232428'),
  t('charcoalMuted', 'nextClassCard', 'WOD: rótulo "WOD DEL DÍA" y texto del coach (gris cálido) sobre el grafito'),
  t('charcoalMuted', 'nextClassCardPressed', 'WOD: gris cálido sobre el grafito presionado'),
  t('charcoalMuted', '#232428', 'WOD: gris cálido sobre #232428'),
  { ...t('charcoalMuted', 'nextClassCard', 'WOD: peor punto de la textura (rombos de crema al 5 %) bajo el gris cálido'), bgLiteral: { hex: '#F6F1E8', over: 'nextClassCard', alpha: 0.05 } },
  { ...t('nextClassCardForeground', 'nextClassCard', 'WOD: peor punto de la textura (rombos de crema al 5 %) bajo la crema'), bgLiteral: { hex: '#F6F1E8', over: 'nextClassCard', alpha: 0.05 } },
  ui('charcoalAccentLight', 'nextClassCard', 'WOD: borde de la tarjeta especial (cobre claro) sobre el grafito'),
  t('charcoalAccentLight', 'nextClassCard', 'WOD: rótulo "WOD ESPECIAL" y texto de "Registrado" (cobre claro) sobre el grafito'),
  ui('charcoalAccent', 'nextClassCard', 'WOD: rayo, contorno de "Registrado", borde de la flecha y borde de las etiquetas (cobre) sobre el grafito'),
  ui('charcoalAccent', 'nextClassCardPressed', 'WOD: rayo, contornos y borde de la flecha (cobre) sobre el grafito presionado'),
  ui('charcoalAccent', '#232428', 'WOD: borde de las etiquetas de modalidad en la especial (cobre) sobre #232428'),
  ui('charcoalMuted', '#232428', 'WOD: borde de las etiquetas de modalidad en la estándar (gris cálido) sobre #232428'),
  { ...t('charcoalAccentLight', 'nextClassCard', 'WOD: texto de la cápsula "SOLO HOY" (cobre claro) sobre su fondo de cobre muy oscuro'), bgLiteral: { hex: '#B98250', over: 'nextClassCard', alpha: 0.2 } },
  ui('charcoalAccent', 'nextClassCard', 'WOD: borde de la cápsula "SOLO HOY" (cobre) sobre el grafito'),
  { ...ui('nextClassCardForeground', 'nextClassCard', 'WOD: flecha crema sobre su relleno (negro al 60 % sobre el grafito)'), bgLiteral: { hex: '#000000', over: 'nextClassCard', alpha: 0.6 } },
  { ...ui('nextClassCardForeground', 'nextClassCardPressed', 'WOD: flecha crema sobre su relleno (negro al 60 % sobre el grafito presionado)'), bgLiteral: { hex: '#000000', over: 'nextClassCardPressed', alpha: 0.6 } },
  // Sin box (decisión (ac); components/home/NoBoxCard.tsx, noBoxCardColors.ts y JoinBoxModal.tsx): grafito #18191A, superficie interna #232428 (campo de la ventana), crema, gris cálido charcoalMuted, botón de cobre #B98250 con texto
  // carbón #0D0F10 y, al presionar, cobre claro #C79A6B sólido; borde del círculo y foco del campo en cobre; error (destructive) y enviado (success) sobre el grafito de la hoja. Vale igual a 320, 360 y 412 dp.
  t('nextClassCardForeground', 'nextClassCard', 'sin box: título y texto (crema) sobre el grafito'),
  t('nextClassCardForeground', '#232428', 'sin box: texto escrito en el campo (crema) sobre #232428'),
  t('charcoalMuted', 'nextClassCard', 'sin box: subtítulo (gris cálido) sobre el grafito'),
  t('charcoalMuted', '#232428', 'sin box: marcador del campo (gris cálido) sobre #232428'),
  // Fondo con textura (pedido 62; home-fondo-sin-box.jpg): rampa grafito con tope #353535; el peor píxel real del archivo es #333536. Se mide contra el TOPE (que es más claro: peor caso).
  t('nextClassCardForeground', '#353535', 'sin box: título (crema) sobre el peor punto de la foto de fondo (tope #353535)'),
  t('charcoalMuted', '#353535', 'sin box: subtítulo (gris cálido) sobre el peor punto de la foto de fondo (tope #353535)'),
  ui('charcoalAccent', '#353535', 'sin box: borde de cobre del círculo del ícono sobre el peor punto de la foto de fondo'),
  ui('charcoalAccentLight', '#353535', 'sin box: ícono de la llave (cobre claro) sobre el peor punto de la foto de fondo'),
  ui('charcoalAccent', '#353535', 'sin box: botón de cobre contra el peor punto de la foto de fondo (se distingue del fondo)'),
  t('charcoal', 'charcoalAccent', 'sin box: texto carbón del botón sobre el cobre'),
  t('charcoal', 'charcoalAccentLight', 'sin box: texto carbón del botón sobre el cobre claro (presionado sólido)'),
  ui('charcoalAccent', 'nextClassCard', 'sin box: borde de cobre del círculo del ícono sobre el grafito'),
  ui('charcoalAccentLight', 'nextClassCard', 'sin box: ícono de la llave (cobre claro) sobre el grafito'),
  ui('charcoalAccent', '#232428', 'sin box: borde de cobre del campo con foco sobre #232428'),
  t('destructive', 'nextClassCard', 'sin box: mensaje de error (destructive) sobre el grafito de la hoja'),
  t('success', 'nextClassCard', 'sin box: mensaje de enviado (success) sobre el grafito de la hoja'),
  // Ventana de aviso importante nueva (decisión (ad); components/AnnouncementModal.tsx): hoja grafito #18191A, título y cuerpo en crema, texto secundario en gris cálido, botón principal de cobre con texto carbón (presionado en cobre claro
  // sólido), botón secundario en crema sin relleno con borde crema (presionado sólido #2E2F35), X de cerrar crema sobre #232428 e ícono de la confirmación en cobre claro con círculo de cobre. Vale igual a 320, 360 y 412 dp.
  t('nextClassCardForeground', 'nextClassCard', 'aviso importante: título y cuerpo (crema) sobre el grafito'),
  t('charcoalMuted', 'nextClassCard', 'aviso importante: texto secundario de la confirmación (gris cálido) sobre el grafito'),
  t('charcoal', 'charcoalAccent', 'aviso importante: texto carbón del botón "Sí, ya lo leí" sobre el cobre'),
  t('charcoal', 'charcoalAccentLight', 'aviso importante: texto carbón del botón principal sobre el cobre claro (presionado)'),
  ui('nextClassCardForeground', 'nextClassCard', 'aviso importante: borde crema del botón "Volver al aviso" sobre el grafito'),
  t('nextClassCardForeground', 'nextClassCardPressed', 'aviso importante: texto crema del botón secundario presionado sobre #2E2F35'),
  ui('nextClassCardForeground', '#232428', 'aviso importante: X de cerrar (crema) sobre #232428'),
  ui('nextClassCardForeground', 'nextClassCardPressed', 'aviso importante: X de cerrar (crema) presionada sobre #2E2F35'),
  ui('charcoalAccentLight', 'nextClassCard', 'aviso importante: ícono de la confirmación (cobre claro) sobre el grafito'),
  ui('charcoalAccent', 'nextClassCard', 'aviso importante: círculo de cobre del ícono de la confirmación sobre el grafito'),
  // (Los pares de los cumpleaños anteriores, pedido 45, se retiraron junto con BirthdayCardsNew.tsx; los de V3 están al final de esta lista.)
  // Fotos de fondo (pedido 40): "Progreso mensual" usa home-fondo-progreso.jpg y "Medallas" home-fondo-medallas.jpg, las dos en duotono de cobre con la MISMA rampa (#5E3A1A a #8B5E34, intensidad media).
  // Peor punto = el píxel MÁS CLARO de toda la foto con los archivos finales (#875D37 en las dos; vale para 320, 360 y 412 dp y cualquier letra). La prueba de scripts/src/test-home-logic.ts fija el hash de cada archivo:
  // si una foto cambia hay que volver a medir y actualizar estos pares. Los pares del degradado de arriba quedan como respaldo (el degradado va debajo de la foto mientras carga).
  t('nextClassCardForeground', '#875D37', 'fotos de fondo de Progreso mensual y Medallas: texto crema sobre el píxel más claro de la foto (peor punto)'),
  ui('medalProgress', '#875D37', 'fotos de fondo: relleno de la barra de progreso contra el píxel más claro de la foto'),
  ui('medalCopperLight', '#875D37', 'fotos de fondo: borde de cobre claro de la cápsula "Plan ilimitado" y de la flecha de Medallas contra el píxel más claro de la foto'),
  // Recuadros "Tu nivel" y "Racha de constancia" (decisión (w), VIGENTE: opción E en grafito; componente LevelStreakCards.tsx, colores en levelStreakColors.ts). Fondo
  // nextClassCard (#18191A); las insignias de escudo son de carbón con borde e ícono de cobre #B98250; los indicadores completados son de cobre y los pendientes llevan contorno gris cálido.
  // Vale igual a 320, 360 y 412 dp y con la letra 1,0, 1,1 y 1,3. Las opciones C, el diseño anterior y el tratamiento cobre se descartaron.
  t('nextClassCardForeground', 'nextClassCard', 'nivel y racha: rango y número de días en crema sobre el grafito'),
  t('charcoalMuted', 'nextClassCard', 'nivel y racha: etiqueta, detalle, "días seguidos" y flecha en gris cálido sobre el grafito'),
  t('nextClassCardForeground', 'nextClassCardPressed', 'nivel y racha: rango en crema sobre el grafito presionado (sólido)'),
  t('charcoalMuted', 'nextClassCardPressed', 'nivel y racha: etiqueta, detalle y flecha en gris cálido sobre el grafito presionado'),
  ui('charcoalAccent', 'nextClassCard', 'nivel y racha: borde de la insignia y indicadores completados en cobre sobre el grafito'),
  ui('charcoalAccent', 'charcoal', 'nivel y racha: ícono de cobre sobre el relleno de carbón de la insignia'),
  ui('charcoalMuted', 'nextClassCard', 'nivel y racha: contorno de los indicadores pendientes (gris cálido) sobre el grafito'),
  // Tarjeta "PR destacado" (decisión (x), concepto PR Champion; componente PrHighlightCard.tsx, colores en prHighlightColors.ts). Fondo grafito nextClassCard (#18191A) con un degradado
  // MUY sutil hacia #232428 (mezcla 50 % de nextClassCard y nextClassCardPressed; el #24262A pedido no es un token). El cobre es el MISMO de "Tu nivel" y "Racha": charcoalAccent #B98250.
  // Peor punto a la derecha: el extremo claro del degradado con la textura de rombos (charcoalMuted al 7 %, solo el trazo) encima; la etiqueta y la sugerencia del vacío quedan en la mitad
  // izquierda (la textura empieza al 58 % del ancho), sobre el punto medio del degradado (#1d1e21). Cápsula: relleno #232428, borde y texto de cobre. Insignia hexagonal: relleno de carbón.
  // Presionado: el cobre sobre nextClassCardPressed daría 4,05:1, así que la etiqueta pasa a crema mientras se presiona. Vale igual a 320, 360 y 412 dp y con la letra 1,0, 1,1 y 1,3.
  { ...t('nextClassCardForeground', '#232428', 'PR destacado: nombre del movimiento (crema) sobre el peor punto del degradado con la textura'), bgLiteral: { hex: '#A29E94', over: '#232428', alpha: 0.07 } },
  t('charcoalAccent', '#1d1e21', 'PR destacado: etiqueta "PR destacado" (cobre) sobre el punto medio del degradado'),
  t('charcoalMuted', '#1d1e21', 'PR destacado: sugerencia atenuada del estado vacío sobre el punto medio del degradado'),
  { ...ui('nextClassCardForeground', '#232428', 'PR destacado: flecha lineal en crema sobre el peor punto del degradado con la textura'), bgLiteral: { hex: '#A29E94', over: '#232428', alpha: 0.07 } },
  t('nextClassCardForeground', 'nextClassCardPressed', 'PR destacado: nombre y etiqueta (crema) sobre el grafito presionado (sólido)'),
  t('charcoalAccent', '#232428', 'PR destacado: valor de la marca (cobre, Inter Bold) sobre el relleno de la cápsula'),
  ui('charcoalAccent', 'nextClassCard', 'PR destacado: borde de la cápsula y de la insignia hexagonal en cobre sobre el grafito'),
  ui('charcoalAccent', 'charcoal', 'PR destacado: barra olímpica en cobre sobre el relleno de carbón de la insignia'),
  // Tarjeta "Medallas" (decisión (y), Copper Achievement; componente MedalsCard.tsx, colores en medalsColors.ts). Degradado LEGIBLE horizontal de medalCopperDeep #754522 (izquierda) a
  // navActiveTextSmall #8B5E34 (derecha); brillo difuso de cobre claro al 14 % en la esquina superior izquierda. Peor fondo del lado izquierdo: el brillo sobre el extremo izquierdo (#85552f)
  // o el punto medio del degradado (#80522b); lado derecho (etiqueta, nombre, flecha): el extremo derecho. El degradado "como lo pedí" (de #B98250 a #754522) NO pasa y no es el de Inicio.
  t('nextClassCardForeground', '#85552f', 'medallas: título "Medallas" (crema) sobre el brillo del extremo izquierdo'),
  t('nextClassCardForeground', '#80522b', 'medallas: título "Medallas" (crema) sobre el punto medio del degradado'),
  t('nextClassCardForeground', 'navActiveTextSmall', 'medallas: etiqueta "ÚLTIMO LOGRO" y nombre del logro (crema) sobre el extremo derecho'),
  ui('nextClassCardForeground', '#85552f', 'medallas: contador "N de M" en Anton (crema, texto grande) sobre el brillo del extremo izquierdo'),
  ui('nextClassCardForeground', 'navActiveTextSmall', 'medallas: flecha lineal (crema) sobre el extremo derecho'),
  t('nextClassCardForeground', '#472f1e', 'medallas: texto (crema) sobre el cobre presionado (mezcla sólida de nextClassCard y medalCopperDeep)'),
  ui('medalProgress', '#472f1e', 'medallas: relleno de la barra (crema dorado) contra su pista'),
  ui('medalProgress', '#85552f', 'medallas: relleno de la barra contra la tarjeta (brillo del extremo izquierdo)'),
  ui('medalProgress', '#80522b', 'medallas: relleno de la barra contra la tarjeta (punto medio del degradado)'),
  ui('nextClassCardForeground', '#7A4E2A', 'medallas: ícono real del logro (crema #F6F1E8) dentro de la medalla de logro, sobre el tramo MÁS CLARO de su degradado (#7A4E2A)'),
  t('nextClassCardForeground', 'navActiveTextSmall', 'medallas: nombre del logro (Inter SemiBold 14, crema) bajo el laurel, en la mitad derecha de la tarjeta: peor punto, el extremo derecho'),
  t('nextClassCardForeground', '#865830', 'medallas: nombre del logro (crema) en el punto de tres cuartos del degradado'),
  // Medallas, cinta del ícono (ajuste de la decisión (y)): café #5E3A1A; el ícono de cobre claro #E8B781 sobre la cinta. La silueta de la cinta
  // contra el fondo de la tarjeta NO llega a 3:1 (1,51:1 con el café) y está ACEPTADO por la dueña (sin filo).
  ui('medalCopperLight', 'medalRibbon', 'medallas: ícono de medalla (cobre claro) sobre la cinta de café'),
  // Flecha en círculo (la de 'Tu próxima clase' en versión pequeña: ArrowBadge). Relleno translúcido = negro al 60 % (glassBackground) sobre el fondo de cada tarjeta; borde de 1,5 dp (a escala).
  // PR destacado (grafito): borde de cobre medio #B98250 como el modelo. Medallas (cobre oscuro): borde de cobre claro #E8B781, porque el cobre medio casi no se vería sobre ese fondo.
  ui('charcoalAccent', '#232428', 'PR destacado: borde de la flecha (cobre medio) contra el extremo claro del degradado'),
  ui('charcoalAccent', 'nextClassCardPressed', 'PR destacado: borde de la flecha contra el grafito presionado'),
  ui('nextClassCardForeground', '#0e0e10', 'PR destacado: flecha crema sobre su relleno (negro al 60 % sobre #232428)'),
  ui('nextClassCardForeground', '#121315', 'PR destacado: flecha crema sobre su relleno presionado (negro al 60 % sobre #2E2F35)'),
  ui('charcoalAccent', 'nextClassCard', 'Tu nivel: borde de la flecha (cobre medio) contra el grafito'),
  ui('charcoalAccent', 'nextClassCardPressed', 'Tu nivel: borde de la flecha contra el grafito presionado'),
  ui('nextClassCardForeground', '#0a0a0a', 'Tu nivel: flecha crema sobre su relleno (negro al 60 % sobre #18191A)'),
  ui('medalCopperLight', 'navActiveTextSmall', 'medallas: borde de la flecha (cobre claro) contra el extremo derecho'),
  ui('medalCopperLight', '#472f1e', 'medallas: borde de la flecha contra el cobre presionado'),
  ui('nextClassCardForeground', '#382615', 'medallas: flecha crema sobre su relleno (negro al 60 % sobre #8B5E34)'),
  ui('nextClassCardForeground', '#1c1209', 'medallas: flecha crema sobre su relleno presionado (negro al 60 % sobre #472F1E)'),
  // Cápsula de la fecha: A (cobre con texto e ícono carbón), B (cobre oscuro con crema), C (vidrio con borde cobre y texto crema).
  t('charcoal', 'charcoalAccent', 'cápsula A: texto e ícono carbón sobre cobre #B98250'),
  t('charcoal', 'charcoalAccentLight', 'cápsula A con cobre claro: texto e ícono carbón sobre #C79A6B'),
  t('nextClassCardForeground', 'navActiveTextSmall', 'cápsula B: texto e ícono crema sobre cobre oscuro #8B5E34'),
  { ...t('nextClassCardForeground', 'charcoal', 'cápsula C: texto crema sobre el vidrio negro al 60 % sobre la textura, peor caso'), bgLiteral: { hex: '#000000', over: '#333333', alpha: 0.6 } },
  { ...ui('charcoalAccent', 'charcoal', 'cápsula C: borde e ícono cobre sobre el vidrio, peor caso'), bgLiteral: { hex: '#000000', over: '#333333', alpha: 0.6 } },
  // Estado sin reserva: título de 21 sp (antes 26) con el MISMO crema: el tamaño no cambia la razón de contraste, pero el título ya no es texto
  // grande, así que se exige 4,5:1 en el peor caso (sobre la textura, hasta 80 % del ancho, antes de la flecha).
  t('nextClassCardForeground', 'charcoal', 'título "Reserva tu próxima clase" (21 sp) sobre el velo negro'),
  t('nextClassCardForeground', '#555555', 'título "Reserva tu próxima clase" (21 sp) sobre la textura, peor caso (gris 85)'),
  t('nextClassCardForeground', '#6A6A6A', 'título "Reserva tu próxima clase" (21 sp) sobre la textura presionada, peor caso (gris 106)'),
  { ...ui('charcoalAccentLight', 'charcoal', 'cápsula C con cobre claro: borde e ícono sobre el vidrio, peor caso'), bgLiteral: { hex: '#000000', over: '#333333', alpha: 0.6 } },
  // Texto sobre la superficie crema y sobre las tarjetas
  t('foreground', 'cream', 'títulos y nombres sobre la crema'),
  t('creamMuted', 'cream', 'gris de texto sobre la crema'),
  t('navActiveTextSmall', 'cream', 'ícono y texto chico cobre sobre la crema'),
  t('creamMuted', 'card', 'etiquetas y leyendas sobre tarjetas blancas'),
  t('creamMuted', 'cardPressed', 'etiquetas sobre tarjeta blanca presionada'),
  t('creamMuted', 'successBackground', 'etiqueta del PR destacado'),
  t('creamMuted', 'successBackgroundPressed', 'etiqueta del PR destacado presionado'),
  t('creamMuted', 'warningBackground', 'etiqueta de los avisos'),
  t('creamMuted', 'accent', 'gris de texto sobre el relleno cobre claro'),
  t('navActiveTextSmall', 'card', 'inicial de los cumpleaños sobre blanco'),
  t('foreground', 'cardPressed', 'tarjeta blanca presionada'),
  t('foreground', 'successBackgroundPressed', 'PR destacado presionado'),
  t('foreground', 'warningBackgroundPressed', 'aviso importante presionado'),
  t('creamMuted', 'warningBackgroundPressed', 'etiqueta del aviso importante presionado'),
  t('accentForeground', 'accent', 'WOD de hoy y frase'),
  t('accentForeground', 'accentPressed', 'WOD de hoy presionado'),
  // Tarjeta "Contrato pendiente" destacada (pedido 63 a 65; contractPendingV2Spec.ts). Fondo interior #18191A a #0D0F10 (presionado #232428 sólido); etiqueta = cobre oscuro #754522 al 40 % sobre #18191A (#3D2B1D); halo = cobre claro al 18 % sobre #18191A (#383029).
  t('medalCopperLight', '#3d2b1d', 'contrato destacado: IMPORTANTE (cobre luminoso) sobre la cápsula'),
  t('nextClassCardForeground', '#383029', 'contrato destacado: título (crema) sobre el punto más claro del halo'),
  t('noticeBodyGray', '#383029', 'contrato destacado: descripción (gris cálido) sobre el punto más claro del halo'),
  t('nextClassCardForeground', 'nextClassCard', 'contrato destacado: título (crema) sobre el grafito'),
  t('noticeBodyGray', 'nextClassCard', 'contrato destacado: descripción sobre el grafito'),
  ui('medalCopperLight', 'nextClassCard', 'contrato destacado: ícono de documento (cobre luminoso) sobre el grafito'),
  t('nextClassCardForeground', '#232428', 'contrato destacado presionado: título (crema) sobre #232428'),
  t('noticeBodyGray', '#232428', 'contrato destacado presionado: descripción sobre #232428'),
  ui('medalCopperLight', '#232428', 'contrato destacado presionado: ícono sobre #232428'),
  // Lista "Próximos cumpleaños" V3 (pedido 57): tarjeta durazno #F2E0D0, texto #18191A y #4C3D33, "Hoy" crema sobre #754522, torta crema sobre la parte superior del banderín (#A86C3C, mínimo 3:1) e iniciales sobre #B98250.
  t('nextClassCard', 'birthdayListBg', 'cumpleaños V3: título y nombres sobre el fondo de la lista (13,7:1)'),
  t('birthdayListMuted', 'birthdayListBg', 'cumpleaños V3: subtítulo y fechas sobre el fondo de la lista (8,1:1)'),
  t('nextClassCardForeground', 'medalCopperDeep', 'cumpleaños V3: "Hoy" y su calendario sobre la cápsula (7,1:1)'),
  ui('nextClassCardForeground', 'medalCopper', 'cumpleaños V3: torta crema sobre la parte superior del banderín (3,8:1)'),
  t('nextClassCard', 'charcoalAccent', 'cumpleaños V3: iniciales del avatar (5,3:1)'),
];

const parse = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixHex = (fg: string, bg: string, alpha: number): string =>
  '#' +
  parse(fg)
    .map((v, i) => Math.round(v * alpha + (parse(bg)[i] as number) * (1 - alpha)).toString(16).padStart(2, '0'))
    .join('');

/** Un token de la paleta o un hex escrito a mano (por ejemplo el punto más claro de la foto). */
const pick = (palette: Record<string, string>, key: string): string | undefined => (key.startsWith('#') ? key : palette[key]);

const lin = (hex: string): number[] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
};
const luminance = (hex: string): number => {
  const [r, g, b] = lin(hex) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export type Measure = { pair: Pair; ratio: number | null; ok: boolean };

/** `ratio: null` = el token no existe en la paleta (cuenta como falla). */
export function measure(palette: Record<string, string>, pairs: Pair[] = PAIRS): Measure[] {
  return pairs.map((pair) => {
    let a = pick(palette, pair.text);
    let b = pick(palette, pair.bg);
    if (!a || !b) return { pair, ratio: null, ok: false };
    if (pair.textOver) {
      const under = pick(palette, pair.textOver.over);
      if (!under) return { pair, ratio: null, ok: false };
      a = mixHex(a, under, pair.textOver.alpha);
    }
    if (pair.bgOver) {
      const under = pick(palette, pair.bgOver.over);
      if (!under) return { pair, ratio: null, ok: false };
      b = mixHex(b, under, pair.bgOver.alpha);
    }
    if (pair.bgLiteral) {
      const under = pick(palette, pair.bgLiteral.over);
      if (!under) return { pair, ratio: null, ok: false };
      b = mixHex(pair.bgLiteral.hex, under, pair.bgLiteral.alpha);
    }
    const ratio = contrast(a, b);
    return { pair, ratio, ok: ratio >= pair.min };
  });
}
