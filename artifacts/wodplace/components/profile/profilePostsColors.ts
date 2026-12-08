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
  charcoalAccentLight: string;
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
      /** Presionado SÓLIDO de un botón de acción. */
      actionPressed: p.background,
      /** Cápsula de "Apoyado" (sólida) y su presionado sólido. */
      reactedCapsule: p.background,
      reactedCapsulePressed: p.cream,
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
      fallbackBackground: p.postMediaFallback,
      fallbackIcon: p.noticeBodyGray,
    },
  };
}
export type ProfilePostsColors = ReturnType<typeof profilePostsColors>;
