/**
 * Colores PUROS de "Mis publicaciones" estilo diario (Perfil, rediseño, pedido 1 v2). Solo tokens de la paleta y ninguna opacidad: el
 * presionado es siempre un color sólido. Sus contrastes se miden en scripts/src/test-home-logic.ts.
 * Tarjeta de texto: blanca (superficie NUEVA en la app, decisión (al)). Tarjeta con foto: grafito de Inicio. Los textos del diario van en
 * #4C3D33 (token birthdayListMuted) y la línea del mes en #DAC5B3 (token birthdayListBorder): se reutilizan, no hay tokens nuevos de color
 * salvo postMediaFallback (aprobado el 2026-12-08).
 */
export type ProfilePostsPalette = {
  card: string;
  border: string;
  background: string;
  foreground: string;
  navActive: string;
  navActiveTextSmall: string;
  navInactive: string;
  birthdayListMuted: string;
  birthdayListBorder: string;
  nextClassCard: string;
  nextClassCardPressed: string;
  nextClassCardForeground: string;
  cream: string;
  input: string;
  charcoalAccentLight: string;
  destructive: string;
  noticeBodyGray: string;
  postMediaFallback: string;
};

export function profilePostsColors(p: ProfilePostsPalette) {
  return {
    /** "N publicaciones" y textos del diario sobre la superficie crema de Perfil (#F2E9DB): #4C3D33, 8,6:1. */
    journalText: p.birthdayListMuted,
    /** Línea del separador de mes (decorativa). */
    monthLine: p.birthdayListBorder,
    /** Adorno del cierre (líneas y brote). */
    ornament: p.charcoalAccentLight,
    text: {
      background: p.card,
      /** Presionado SÓLIDO. */
      pressed: p.background,
      border: p.border,
      icon: p.navActive,
      /** Ícono con la tarjeta presionada: cobre oscuro (#B98250 sobre #F6F1E8 da 2,93:1). */
      iconPressed: p.navActiveTextSmall,
      date: p.navInactive,
      body: p.foreground,
      readMore: p.navActiveTextSmall,
      /** Acciones ("Apoyar", "Comentar"): texto en cobre oscuro, 5,6:1 sobre blanco. */
      action: p.navActiveTextSmall,
      /** Corazón LLENO de "Apoyar" (token destructive #E0524A): 3,84:1 sobre blanco, 3,41:1 sobre #F6F1E8 y 3,19:1 sobre #F2E9DB. */
      heartFilled: p.destructive,
      /** Presionado SÓLIDO de un botón de acción. */
      actionPressed: p.background,
    },
    /** Estado vacío: título #18191A, textos #4C3D33, botón grafito con ícono #C79A6B y texto #F6F1E8 (presionado #2E2F35, sólido). */
    empty: {
      title: p.foreground,
      body: p.birthdayListMuted,
      quote: p.birthdayListMuted,
      buttonBackground: p.nextClassCard,
      buttonPressed: p.nextClassCardPressed,
      buttonIcon: p.charcoalAccentLight,
      buttonText: p.nextClassCardForeground,
    },
    /** Esqueletos (decorativos): barras #E3D9C2 (token border), líneas #EFE8D8 (token input), tarjeta blanca con borde #E3D9C2. */
    skeleton: {
      bar: p.border,
      line: p.input,
      cardBackground: p.card,
      cardBorder: p.border,
    },
    /**
     * Pantalla de error y avisos al final de la lista. El presionado es el sólido #E3D9C2 (token border); como #8B5E34 sobre #E3D9C2 da
     * solo 3,99:1, el texto del enlace pasa a #18191A al presionar (12,55:1).
     */
    status: {
      icon: p.navActiveTextSmall,
      title: p.foreground,
      body: p.birthdayListMuted,
      buttonBorder: p.foreground,
      buttonText: p.foreground,
      buttonPressed: p.border,
      spinner: p.navActiveTextSmall,
      link: p.navActiveTextSmall,
      linkPressedText: p.foreground,
      linkPressed: p.border,
    },
    bubble: {
      background: p.nextClassCard,
      /** Emoji presionado o elegido: círculo sólido (el emoji además crece, sin opacidad). */
      highlight: p.nextClassCardPressed,
      /** Nombre bajo cada emoji (#F6F1E8 sobre el grafito). */
      label: p.nextClassCardForeground,
    },
    media: {
      background: p.nextClassCard,
      /** Presionado SÓLIDO de la franja (o del fondo si no hay franja); la imagen no se toca. */
      pressed: p.nextClassCardPressed,
      preview: p.nextClassCardForeground,
      /** Marca "+N" de fotos extra: cápsula grafito #18191A con texto crema #F6F1E8 (15,65:1). Decorativa. */
      badgeBackground: p.nextClassCard,
      badgeText: p.nextClassCardForeground,
      fallbackBackground: p.postMediaFallback,
      fallbackIcon: p.noticeBodyGray,
    },
  };
}
export type ProfilePostsColors = ReturnType<typeof profilePostsColors>;
