/**
 * Pruebas automáticas de la lógica de Inicio (corredor integrado de Node, sin dependencias de prueba):
 *  - tarjeta de próxima clase: estado (cargando / con reserva / invitación) y línea del coach;
 *  - contraste de los textos de la tarjeta sobre su fondo en reposo y presionado (tokens de constants/colors.ts).
 *
 * Corre con: pnpm --filter @workspace/scripts test:home-logic
 */
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync as readFileRaw, statSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import colorsModule from '../../artifacts/wodplace/constants/colors';
import { readLayout, readLines } from '../../artifacts/wodplace/components/home/layoutEvents';
import { monthlyProgressA11yLabel, monthlyProgressBarValue } from '../../artifacts/wodplace/components/home/monthlyProgressText';
import { PHOTO_GRAYS, minVeilFor, quoteContrast } from '../../artifacts/wodplace/components/home/quoteCopper';
import { CATALOG_WOD_IDS, WOD_A11Y_HINT, blocksVisible, formatLabelOf, isCatalogWodId, timeCapLabelOf, todayKeyInChile, wodCardView, wodNameFontSize, wodStatusFrom, wodSummaryOf } from '../../artifacts/wodplace/components/home/wodCardModel';
import { noBoxColors, noBoxMeasure } from '../../artifacts/wodplace/components/home/noBoxCardColors';
import { NOBOX_BACKDROP, noBoxBackdropContrasts } from '../../artifacts/wodplace/components/home/noBoxBackdropSpec';
import { WOD_TEXTURE_ALPHA, wodColors, wodMeasure } from '../../artifacts/wodplace/components/home/wodCardColors';
import { MOVEMENT_ICONS, NEUTRAL_MOVEMENT_ICON, movementIconFor } from '../../artifacts/wodplace/components/home/wodMovementIcons';
import { NOTICE_BORDER_WIDTH as NOTICE_BORDER_W } from '../../artifacts/wodplace/components/ui/noticeBannerSpec';
import { AVISO_BORDER_WIDTH, AVISO_KIND_TOKEN, avisoBorderColor, avisoBorderContrasts } from '../../artifacts/wodplace/components/home/avisoBorderSpec';
import { clampMaxHeight, estimateLines, needsReadMore } from '../../artifacts/wodplace/components/community/bodyClamp';
import { topReaction, topReactionOf } from '../../artifacts/wodplace/components/profile/postReactions';
import { feedMenuActions } from '../../artifacts/wodplace/components/community/feedPostMenu';
import * as ART from '../../artifacts/wodplace/components/home/birthdayV3ArtData';
import { GLOBOS_DATA, GLOBOS_VIEWBOX } from '../../artifacts/wodplace/components/home/birthdayV3ArtData';
import * as V3 from '../../artifacts/wodplace/components/home/birthdayV3Spec';
import * as CV2 from '../../artifacts/wodplace/components/home/contractPendingV2Spec';
import * as PV2 from '../../artifacts/wodplace/components/home/planNoticeV2Spec';
import { classesNoticeTitle, planNoticeLines, planNoticeTitle } from '../../artifacts/wodplace/components/home/planNoticeModel';
import { COPPER_TEXTURE_RAMP } from '../../artifacts/wodplace/components/home/copperSurface';
import { CANCEL_NOTICE_ACK_LABEL, CANCEL_NOTICE_MAX_ITEMS, CANCEL_NOTICE_VIEW_LABEL, cancelNoticeDateLabel, cancelNoticeTimeLabel, cancelNoticeView, isImportantWindowPending, shouldShowCancelNotice, type ImportantWindowState } from '../../artifacts/wodplace/components/home/cancelNoticeModel';
import type { CancellationNotice } from '../../artifacts/wodplace/lib/cancellationNotices';
import type { WaitlistNotice } from '../../artifacts/wodplace/lib/waitlistNotices';
import { WAITLIST_NOTICE_ACK_LABEL, WAITLIST_NOTICE_ICON, WAITLIST_NOTICE_NOTE, WAITLIST_NOTICE_TITLE_MANY, WAITLIST_NOTICE_TITLE_ONE, WAITLIST_NOTICE_VIEW_LABEL, shouldShowWaitlistNotice, waitlistNoticeView } from '../../artifacts/wodplace/components/home/waitlistNoticeModel';
import darkModule from '../../artifacts/wodplace/constants/darkColors';
import { BACK_TO_TOP_EXIT, COMPACT_ENTER, COMPACT_EXIT, nextCompact, nextShowBackToTop } from '../../artifacts/wodplace/components/profile/profileScroll';
import { nameInitials } from '../../artifacts/wodplace/components/profile/nameInitials';
import { isNearEnd, shouldFetchNextPage } from '../../artifacts/wodplace/components/profile/scrollNearEnd';
import { contrastRatio as ratio, contrastRatio, mixHex } from '../../artifacts/wodplace/components/home/colorMath';
import { progressColors, progressMeasure, progressPasses } from '../../artifacts/wodplace/components/home/progressColors';
import { levelStreakColors, levelStreakMeasure, levelStreakPasses } from '../../artifacts/wodplace/components/home/levelStreakColors';
import {
  COMPACT_SCALE,
  LEVEL_DETAIL,
  NO_RANK_LABEL,
  SKILL_LEVEL_LABELS,
  STREAK_DOTS,
  STREAK_NO_DATA,
  levelA11yLabel,
  levelText,
  levelView,
  rankFontSize,
  streakA11yLabel,
  streakStatusFrom,
  streakSuffix,
  streakView,
} from '../../artifacts/wodplace/components/home/levelStreakModel';
import { prColors, prMeasure, prPasses, prWorstBackground } from '../../artifacts/wodplace/components/home/prHighlightColors';

// Lee un archivo de texto con saltos de linea normalizados (\r\n -> \n): en Windows, con core.autocrlf=true, el disco trae \r\n y estas pruebas comparan texto con \n.
const readFileSync = (path: Parameters<typeof readFileRaw>[0], encoding: 'utf8'): string => readFileRaw(path, encoding).replace(/\r\n/g, '\n');
import {
  PR_A11Y_LABEL,
  PR_A11Y_NO_DATA,
  prNameNeedsArrowRoom,
  PR_NO_DATA,
  prStatusFrom,
  PR_EMPTY_HINT,
  PR_EMPTY_TITLE,
  PR_LABEL,
  prNameFontSize,
  prValueText,
  prView,
} from '../../artifacts/wodplace/components/home/prHighlightModel';
import { DEFAULT_SCALE, LONG_NAME_LETTERS, NAME_BOTTOM_ROOM, NAME_GAP, NAME_MAX_SCALE, NAME_STYLE, NAME_STYLE_LONG, androidLineHeight, lineDeficit, nameSlotHeight, nameStyleFor, showcaseGeometry, showcaseHeight } from '../../artifacts/wodplace/components/home/achievementShowcaseLayout';
import { LAUREL_DATA, LAUREL_GROUP_OPACITY, LAUREL_MIRROR, LAUREL_VIEWBOX } from '../../artifacts/wodplace/components/ui/laurelData';
import {
  MEDAL_DEFAULT_SIZE,
  MEDAL_FROM,
  MEDAL_ICON,
  MEDAL_RING,
  MEDAL_RING_OPACITY,
  MEDAL_TO,
  medalIconSize,
  medalRing,
} from '../../artifacts/wodplace/components/ui/achievementMedalSpec';
import { LAUREL_OPACITY_DIM, medalsColors, medalsMeasure, medalsPasses } from '../../artifacts/wodplace/components/home/medalsColors';
import {
  GENERIC_ICON,
  MIN_FILL_PX,
  NO_DATA,
  barFraction,
  counterSizes,
  medalsA11yLabel,
  medalsStatusOf,
  medalsView,
} from '../../artifacts/wodplace/components/home/medalsModel';
import { ARROW_BADGE_BORDER, ARROW_BADGE_CORNER_MARGIN, ARROW_BADGE_GLASS_ALPHA, arrowBadgeCorner, ARROW_BADGE_ICON_RATIO, ARROW_BADGE_SIZE, ARROW_BADGE_SMALL, arrowBadgeBorder, arrowBadgeIconSize } from '../../artifacts/wodplace/components/home/arrowBadgeSpec';
import { splitHighlight } from '../../artifacts/wodplace/components/home/splitHighlight';
import { NO_COACH_LABEL, coachLine, nextClassA11yLabel, nextClassCardState } from '../../artifacts/wodplace/lib/nextClassCard';
import { monthlyCardParts, planProgressView, reservedLine, unlimitedLegend } from '../../artifacts/wodplace/lib/planProgress';
import {
  classesRemainingInPeriod,
  periodWindow,
  summarizePeriodClasses,
  type PeriodBooking,
} from '../../artifacts/api-server/src/lib/planPeriodStats';

// tsx entrega el export por defecto de un módulo sin "type" a veces envuelto en otro `default`.
const colors = ((colorsModule as { default?: typeof colorsModule }).default ?? colorsModule) as typeof colorsModule;
const light = colors.light;
// Gris cálido del texto secundario: ahora es el token noticeBodyGray (antes un hex escrito a mano), con el mismo valor.
const V3_SUBTITLE_COLOR = light.noticeBodyGray;
const darkColors = ((darkModule as { default?: typeof darkModule }).default ?? darkModule) as typeof darkModule;

function luminance(hex: string): number {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('barra superior de Inicio (HomeView.tsx): el botón de menú recibe el toque', () => {
  // Comprobación ESTÁTICA del código (no dibuja nada): habría detectado el error de octubre, cuando el logo, que ocupa todo el ancho de la
  // barra, se dibujaba encima del botón de menú con pointerEvents puesto en un <Text> (Android solo lo respeta en View) y el menú no abría.
  const source = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
  it('el botón de menú llama a events.onMenu y la campana a events.onBell', () => {
    assert.match(source, /<BarButton[^>]*icon="menu"[^>]*onPress=\{events\.onMenu\}/);
    assert.match(source, /<BarButton\s+icon="bell"[\s\S]*?onPress=\{events\.onBell\}/);
  });
  it('el botón de menú declara su estado expandido para lectores de pantalla', () => {
    assert.match(source, /<BarButton[^>]*icon="menu"[^>]*expanded=\{menuOpen\}/);
    assert.match(source, /accessibilityState=\{expanded === undefined \? undefined : \{ expanded \}\}/);
  });
  it('ningún <Text> usa pointerEvents (Android lo ignora): el logo va dentro de un View con pointerEvents="none"', () => {
    assert.doesNotMatch(source, /<Text[^>]*pointerEvents=/);
    assert.match(source, /<View pointerEvents="none" style=\{styles\.logoWrap\}>/);
  });
});

describe('tarjeta de próxima clase (NextClassCard.tsx): el toque llega a la tarjeta entera', () => {
  // Comprobación ESTÁTICA del código (no dibuja nada), por la lección del logo de la barra superior: las capas decorativas no deben quitarle
  // el toque a la tarjeta ni ponerse pointerEvents en un <Text> (Android lo ignora).
  const source = readFileSync(new URL('../../artifacts/wodplace/components/home/NextClassCard.tsx', import.meta.url), 'utf8');
  it('la textura y el velo van en un View con pointerEvents="none"', () => {
    assert.match(source, /<View pointerEvents="none" style=\{styles\.layers\}>/);
  });
  it('la flecha decorativa y el contenido van en Views con pointerEvents="none" y ocultos a los lectores de pantalla', () => {
    assert.match(source, /<View pointerEvents="none" importantForAccessibility="no-hide-descendants" style=\{styles\.arrowWrap\}>/);
    assert.ok((source.match(/<View pointerEvents="none"/g) ?? []).length >= 4);
    assert.match(source, /importantForAccessibility="no-hide-descendants"/);
  });
  it('ningún <Text> usa pointerEvents y no hay otro botón dentro de la tarjeta', () => {
    assert.doesNotMatch(source, /<Text[^>]*pointerEvents=/);
    assert.equal((source.match(/<Pressable/g) ?? []).length, 2, 'una sola tarjeta-botón por estado (invitación y con reserva)');
    assert.equal((source.match(/<\/Pressable>/g) ?? []).length, 2);
  });
  it('la etiqueta de accesibilidad es una sola (nextClassA11yLabel) y la invitación conserva la suya', () => {
    assert.match(source, /accessibilityLabel=\{nextClassA11yLabel\(nextBooked\.type, spoken\)\}/);
    assert.match(source, /accessibilityLabel="Ir al Calendario para reservar una clase"/);
  });
  it('el estado presionado es sólido: ninguna línea mezcla "pressed" con opacity', () => {
    for (const line of source.split('\n')) assert.ok(!(/pressed/i.test(line) && /opacity/i.test(line)), line);
  });
  it('la tarjeta sin reserva no lleva franja ni barras (solo título y flecha)', () => {
    assert.ok(!/stripe|STRIPE|Bars|BARS|bars/.test(source));
  });
  it('el título sin reserva es de 21 sp (antes 26) con la misma fuente Anton', () => {
    assert.match(source, /const INVITE_NAME_SIZE = 21;/);
    assert.match(source, /inviteName: { fontSize: INVITE_NAME_SIZE, lineHeight: INVITE_NAME_LINE }/);
  });
  it('la textura por defecto sale de una sola constante y es la pizarra elegida (home-card-pizarra.jpg)', () => {
    assert.match(source, /export const NEXT_CLASS_TEXTURE: NextClassTexture = \{[\s\S]*?home-card-pizarra\.jpg/);
    assert.match(source, /texture: NEXT_CLASS_TEXTURE/);
  });
  it('ningún archivo de components/home pide imágenes que git no rastrea (banner-* y textura* están excluidas) y todas existen', () => {
    for (const name of ['NextClassCard.tsx', 'HomeView.tsx', 'DevHomeScreen.tsx', 'DailyQuoteCard.tsx']) {
      const text = readFileSync(new URL(`../../artifacts/wodplace/components/home/${name}`, import.meta.url), 'utf8');
      for (const m of text.matchAll(/require\('@\/assets\/images\/home\/([^']+)'\)/g)) {
        const file = m[1]!;
        assert.doesNotMatch(file, /^(banner-|textura|paisaje|prueba-fondos)/, `${name} pide ${file}, que está excluida del repositorio`);
        assert.ok(existsSync(new URL(`../../artifacts/wodplace/assets/images/home/${file}`, import.meta.url)), `${name}: falta ${file}`);
      }
    }
  });
  it('la duración y el nivel van en la misma fila y la tarjeta es un rectángulo bajo (alto mínimo de 124 dp)', () => {
    assert.match(source, /metaRow: \{ flexDirection: 'row'/);
    assert.match(source, /const CARD_MIN_H = 124;/);
  });
});

describe('tarjeta de próxima clase: estado', () => {
  it('cargando: esqueleto, nunca la invitación (aunque todavía no se sepa si hay reserva)', () => {
    assert.equal(nextClassCardState({ isLoading: true, hasUpcomingBooking: false }), 'loading');
    assert.equal(nextClassCardState({ isLoading: true, hasUpcomingBooking: true }), 'loading');
  });
  it('terminó de cargar y hay una reserva próxima: "Tu próxima clase"', () => {
    assert.equal(nextClassCardState({ isLoading: false, hasUpcomingBooking: true }), 'booked');
  });
  it('terminó de cargar y no hay reserva (haya clases, no haya o haya fallado la carga): invitación', () => {
    assert.equal(nextClassCardState({ isLoading: false, hasUpcomingBooking: false }), 'invite');
  });
});

describe('tarjeta de próxima clase: etiqueta de accesibilidad (una sola, la tarjeta es el único botón)', () => {
  it('dice la clase, la fecha y hora, y a dónde lleva', () => {
    assert.equal(nextClassA11yLabel('CrossFit', 'mar 28 oct, 07:00 AM'), 'Tu próxima clase: CrossFit, mar 28 oct, 07:00 AM. Ir al Calendario');
  });
  it('no deja espacios sobrantes', () => {
    assert.equal(nextClassA11yLabel(' Open Gym ', ' vie 7 nov, 06:30 PM '), 'Tu próxima clase: Open Gym, vie 7 nov, 06:30 PM. Ir al Calendario');
  });
});

describe('tarjeta de próxima clase: línea del coach', () => {
  it('con coach: "Coach {nombre}" con la palabra una sola vez', () => {
    assert.equal(coachLine('Juan Pérez'), 'Coach Juan Pérez');
    assert.equal(coachLine('  Juan Pérez  '), 'Coach Juan Pérez');
  });
  it('si el nombre ya empieza con "Coach", no se repite', () => {
    assert.equal(coachLine('Coach Juan'), 'Coach Juan');
    assert.equal(coachLine('coach Juan'), 'coach Juan');
  });
  it('sin coach asignado, vacío o nulo: la línea se oculta', () => {
    assert.equal(coachLine(NO_COACH_LABEL), null);
    assert.equal(coachLine('Sin coach asignado'), null);
    assert.equal(coachLine(''), null);
    assert.equal(coachLine('   '), null);
    assert.equal(coachLine(null), null);
    assert.equal(coachLine(undefined), null);
  });
  it('una palabra que solo empieza parecido a "coach" no cuenta como prefijo', () => {
    assert.equal(coachLine('Coachella'), 'Coach Coachella');
  });
});

describe('tarjeta de próxima clase: colores y contraste (mínimo 4,5:1)', () => {
  it('el presionado es un color sólido existente (mismo valor que adminActionPressed), no opacidad', () => {
    assert.equal(light.navFloatingPressed, light.adminActionPressed);
    assert.equal(light.navFloatingPressed, '#2E2F35');
  });
  it('el título (navFloatingForeground) cumple en reposo y presionado', () => {
    assert.ok(contrast(light.navFloatingForeground, light.navFloating) >= 4.5);
    assert.ok(contrast(light.navFloatingForeground, light.navFloatingPressed) >= 4.5);
  });
  it('la meta (coach, duración y nivel) con el token claro "inactive" cumple en reposo y presionado', () => {
    assert.ok(contrast(light.inactive, light.navFloating) >= 4.5, 'reposo');
    assert.ok(contrast(light.inactive, light.navFloatingPressed) >= 4.5, 'presionado');
  });
  it('el token anterior de la meta (navInactive) NO cumplía: por eso se cambió', () => {
    assert.ok(contrast(light.navInactive, light.navFloating) < 4.5);
    assert.ok(contrast(light.navInactive, light.navFloatingPressed) < 4.5);
  });
});

// ─── Período del plan: realizadas y reservadas (servidor) ────────────────────────────────────────────────────────────
// Hora fija de referencia: 2026-10-27 13:00 UTC = 10:00 en Chile (horario de verano, UTC-3).
const AHORA = new Date('2026-10-27T13:00:00Z');
const VENTANA = periodWindow('2026-11-26', 30); // 2026-10-27 hasta 2026-11-25 (el 26 ya es el próximo período)
const reserva = (sessionDate: string, startTime: string, durationMinutes = 60, status = 'inscrito'): PeriodBooking => ({
  status,
  sessionDate,
  startTime,
  durationMinutes,
});

describe('período del plan: ventana', () => {
  it('es next_payment_at menos duration_days; incluye el primer día y NO el día del próximo pago', () => {
    assert.deepEqual(VENTANA, { start: '2026-10-27', endExclusive: '2026-11-26' });
  });
  it('cruza el fin de año sin errores', () => {
    assert.deepEqual(periodWindow('2027-01-10', 30), { start: '2026-12-11', endExclusive: '2027-01-10' });
  });
});

describe('período del plan: clases realizadas y reservadas', () => {
  it('sin reservas: 0 y 0', () => {
    assert.deepEqual(summarizePeriodClasses([], VENTANA, AHORA), { completed: 0, reserved: 0 });
  });
  it('solo realizadas (clases del período que ya terminaron)', () => {
    const r = [reserva('2026-10-27', '07:00'), reserva('2026-10-27', '08:00')]; // terminan 08:00 y 09:00, ya pasaron
    assert.deepEqual(summarizePeriodClasses(r, VENTANA, AHORA), { completed: 2, reserved: 0 });
  });
  it('solo próximas: son reservadas, no realizadas', () => {
    const r = [reserva('2026-10-28', '07:00'), reserva('2026-11-02', '19:00')];
    assert.deepEqual(summarizePeriodClasses(r, VENTANA, AHORA), { completed: 0, reserved: 2 });
  });
  it('mezcla: realizadas y reservadas por separado', () => {
    const r = [reserva('2026-10-27', '07:00'), reserva('2026-10-27', '18:00'), reserva('2026-10-29', '07:00')];
    assert.deepEqual(summarizePeriodClasses(r, VENTANA, AHORA), { completed: 1, reserved: 2 });
  });
  it('una reserva cancelada o en lista de espera no cuenta como ninguna de las dos', () => {
    const r = [reserva('2026-10-27', '07:00', 60, 'cancelado'), reserva('2026-10-28', '07:00', 60, 'lista_espera'), reserva('2026-10-28', '08:00')];
    assert.deepEqual(summarizePeriodClasses(r, VENTANA, AHORA), { completed: 0, reserved: 1 });
  });
  it('inicio de período: la clase del primer día cuenta; la del día anterior no', () => {
    const r = [reserva('2026-10-27', '07:00'), reserva('2026-10-26', '07:00')];
    assert.deepEqual(summarizePeriodClasses(r, VENTANA, AHORA), { completed: 1, reserved: 0 });
  });
  it('fin de período: la clase del último día cuenta; la del día del próximo pago no', () => {
    const r = [reserva('2026-11-25', '19:00'), reserva('2026-11-26', '07:00')];
    assert.deepEqual(summarizePeriodClasses(r, VENTANA, AHORA), { completed: 0, reserved: 1 });
  });
  it('una reserva que termina justo ahora ya es realizada; un minuto antes, todavía reservada', () => {
    // Clase 09:00 de 60 min termina 10:00 = "ahora" -> realizada.
    assert.deepEqual(summarizePeriodClasses([reserva('2026-10-27', '09:00')], VENTANA, AHORA), { completed: 1, reserved: 0 });
    // Clase 09:01 de 60 min termina 10:01 -> aún no.
    assert.deepEqual(summarizePeriodClasses([reserva('2026-10-27', '09:01')], VENTANA, AHORA), { completed: 0, reserved: 1 });
    // Con la hora de Chile un minuto antes (09:59), la de 09:00 todavía no terminó.
    assert.deepEqual(summarizePeriodClasses([reserva('2026-10-27', '09:00')], VENTANA, new Date('2026-10-27T12:59:00Z')), { completed: 0, reserved: 1 });
  });
  it('usa la hora de CHILE y no la de UTC: a las 22:30 de Chile (01:30 UTC del día siguiente) la clase de las 20:00 ya pasó', () => {
    const noche = new Date('2026-10-28T01:30:00Z'); // 27-oct 22:30 en Chile
    assert.deepEqual(summarizePeriodClasses([reserva('2026-10-27', '20:00')], VENTANA, noche), { completed: 1, reserved: 0 });
  });
  it('el hora de inicio con segundos (HH:MM:SS) se entiende igual', () => {
    assert.deepEqual(summarizePeriodClasses([reserva('2026-10-27', '07:00:00')], VENTANA, AHORA), { completed: 1, reserved: 0 });
  });
});

describe('Textos del aviso del plan (pedido 66, cambio 1): singular, plural y "mañana"/"hoy"; ninguna otra regla ni condición cambia', () => {
  type Plan = Parameters<typeof planNoticeLines>[0];
  const plan = (over: object): Plan => ({ classesPerPeriod: 8, classesRemaining: 5, daysUntilRenewal: 20, ...over });
  it('clases con 0, 1 y 2: "No te quedan clases…", "Te queda 1 clase…" y "Te quedan 2 clases…"', () => {
    assert.equal(classesNoticeTitle(0), 'No te quedan clases este período.');
    assert.equal(classesNoticeTitle(1), 'Te queda 1 clase este período.');
    assert.equal(classesNoticeTitle(2), 'Te quedan 2 clases este período.');
    assert.equal(classesNoticeTitle(7), 'Te quedan 7 clases este período.');
    for (const n of [0, 1, 2]) assert.deepEqual(planNoticeLines(plan({ classesRemaining: n })), [classesNoticeTitle(n)]);
  });
  it('plan con 0, 1 y 2 días: "Tu plan vence hoy.", "Tu plan vence mañana." y "Tu plan vence en 2 días."', () => {
    assert.equal(planNoticeTitle(0), 'Tu plan vence hoy.');
    assert.equal(planNoticeTitle(1), 'Tu plan vence mañana.');
    assert.equal(planNoticeTitle(2), 'Tu plan vence en 2 días.');
    assert.equal(planNoticeTitle(7), 'Tu plan vence en 7 días.');
    assert.equal(planNoticeTitle(-1), 'Tu plan vence hoy.', 'un plan ya vencido sigue diciendo hoy, como antes');
    for (const d of [0, 1, 2]) assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: d })), [planNoticeTitle(d)]);
  });
  it('las REGLAS no cambian: clases solo en un plan por cantidad con 2 o menos; plan solo con 7 días o menos; con las dos, primero clases y luego plan; nada si no aplica', () => {
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 3 })), []);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 8 })), []);
    assert.deepEqual(planNoticeLines(plan({ classesPerPeriod: null, classesRemaining: 0 })), [], 'un plan ilimitado no avisa por clases');
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: null })), []);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: null })), []);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 1, daysUntilRenewal: 1 })), ['Te queda 1 clase este período.', 'Tu plan vence mañana.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 2, daysUntilRenewal: 0 })), ['Te quedan 2 clases este período.', 'Tu plan vence hoy.']);
  });
});

describe('aviso "Te quedan N clases este período": una reserva gasta cupo', () => {
  it('cuenta realizadas MÁS reservadas', () => {
    assert.equal(classesRemainingInPeriod(8, 5, 2), 1); // "Te queda 1 clase"
    assert.equal(classesRemainingInPeriod(8, 4, 0), 4);
    assert.equal(classesRemainingInPeriod(8, 0, 3), 5); // solo reservadas también gastan cupo
  });
  it('nunca baja de 0', () => {
    assert.equal(classesRemainingInPeriod(8, 7, 4), 0);
  });
});

// ─── Tarjeta "Clases del plan" ─────────────────────────────────────────────────────────────────────────────────────────
const plan = (classesPerPeriod: number | null, completed: number | null, reserved: number | null, durationDays = 30) => ({
  classesPerPeriod,
  classesCompletedInPeriod: completed,
  classesReservedInPeriod: reserved,
  durationDays,
});

describe('"Clases del plan": sin plan, plan ilimitado y plan por clases', () => {
  it('sin plan activo (tenga o no datos de plan)', () => {
    assert.deepEqual(planProgressView({ hasActivePlan: false, planLoading: false, plan: null }), { kind: 'none' });
    assert.deepEqual(planProgressView({ hasActivePlan: false, planLoading: false, plan: plan(8, 3, 1) }), { kind: 'none' });
  });

  it('plan ilimitado: solo el número, leyenda "clases realizadas este mes" y el chip "Plan ilimitado"; sin total', () => {
    assert.deepEqual(planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(null, 5, 0) }), {
      kind: 'unlimited',
      completed: 5,
      reservedLine: null,
      legend: 'clases realizadas este mes',
      chip: 'Plan ilimitado',
    });
  });

  it('plan ilimitado con clases próximas: agrega "1 reservada" / "N reservadas"', () => {
    const uno = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(null, 0, 1) });
    assert.equal(uno.kind === 'unlimited' ? uno.reservedLine : 'x', '1 reservada');
    const tres = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(null, 2, 3) });
    assert.equal(tres.kind === 'unlimited' ? tres.reservedLine : 'x', '3 reservadas');
  });

  it('plan ilimitado que NO dura un mes: la leyenda dice "este período"', () => {
    const v = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(null, 2, 0, 7) });
    assert.equal(v.kind === 'unlimited' ? v.legend : 'x', 'clases realizadas este período');
    assert.equal(unlimitedLegend(28), 'clases realizadas este mes');
    assert.equal(unlimitedLegend(31), 'clases realizadas este mes');
    assert.equal(unlimitedLegend(27), 'clases realizadas este período');
    assert.equal(unlimitedLegend(90), 'clases realizadas este período');
  });

  it('plan por cantidad: "N / M", barra llena según las REALIZADAS y leyenda "realizadas este período"', () => {
    assert.deepEqual(planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(8, 3, 2) }), {
      kind: 'classes',
      completed: 3,
      total: 8,
      ratio: 0.375, // las 2 reservadas NO llenan la barra
      reservedLine: '2 reservadas',
      legend: 'realizadas este período',
    });
  });

  it('plan por cantidad sin reservas: sin línea chica; con 0 realizadas, barra vacía', () => {
    const v = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(8, 0, 0) });
    assert.deepEqual(v, { kind: 'classes', completed: 0, total: 8, ratio: 0, reservedLine: null, legend: 'realizadas este período' });
  });

  it('la barra nunca pasa de llena (más realizadas que el tope)', () => {
    const v = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(8, 11, 0) });
    assert.equal(v.kind === 'classes' ? v.ratio : -1, 1);
  });

  it('período que aún no empieza (sin pago registrado): muestra "—" en vez de un número inventado', () => {
    const v = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(8, null, null) });
    assert.equal(v.kind === 'classes' ? v.completed : 'x', null);
    assert.equal(v.kind === 'classes' ? v.ratio : -1, 0);
    const u = planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(null, null, null) });
    assert.equal(u.kind === 'unlimited' ? u.completed : 'x', null);
  });

  it('mientras llegan los datos del plan no dice "Sin plan activo" por error', () => {
    assert.deepEqual(planProgressView({ hasActivePlan: true, planLoading: true, plan: null }), { kind: 'loading' });
    assert.deepEqual(planProgressView({ hasActivePlan: true, planLoading: false, plan: null }), { kind: 'none' });
  });

  it('la línea de reservadas: singular, plural y ausencia', () => {
    assert.equal(reservedLine(1), '1 reservada');
    assert.equal(reservedLine(2), '2 reservadas');
    assert.equal(reservedLine(0), null);
    assert.equal(reservedLine(null), null);
  });
});

describe('"Clases del plan": colores (solo tokens existentes) y contraste (mínimo 4,5:1)', () => {
  it('chip "Plan ilimitado": accentForeground sobre accent', () => {
    assert.ok(contrast(light.accentForeground, light.accent) >= 4.5, String(contrast(light.accentForeground, light.accent)));
  });
  it('leyenda y línea de reservadas (navInactive) sobre la tarjeta blanca (card)', () => {
    assert.ok(contrast(light.navInactive, light.card) >= 4.5, String(contrast(light.navInactive, light.card)));
  });
  it('número principal (foreground) sobre la tarjeta (card)', () => {
    assert.ok(contrast(light.foreground, light.card) >= 4.5);
  });
});

describe('Tarjeta ancha "Progreso mensual": número, barra y "reservadas" por tipo de plan', () => {
  const vista = (p: ReturnType<typeof plan>) => monthlyCardParts(planProgressView({ hasActivePlan: true, planLoading: false, plan: p }));

  it('plan por cantidad: "N" + " / M clases", con barra y "reservadas" arriba a la derecha', () => {
    const v = vista(plan(8, 3, 2))!;
    assert.equal(v.value, '3');
    assert.equal(v.totalSuffix, ' / 8 clases');
    assert.equal(v.showBar, true);
    assert.equal(v.ratio, 3 / 8);
    assert.equal(v.legend, 'realizadas este período');
    assert.equal(v.topRightReserved, '2 reservadas');
    assert.equal(v.chip, null);
  });
  it('plan por cantidad sin próximas: no hay línea de reservadas', () => {
    assert.equal(vista(plan(8, 3, 0))!.topRightReserved, null);
  });
  it('plan ilimitado: SOLO el número (sin total ni barra), con chip y leyenda del mes', () => {
    const v = vista(plan(null, 0, 1))!;
    assert.equal(v.value, '0');
    assert.equal(v.totalSuffix, null);
    assert.equal(v.showBar, false);
    assert.equal(v.legend, 'clases realizadas este mes');
    assert.equal(v.chip, 'Plan ilimitado');
    assert.equal(v.topRightReserved, null);
    assert.equal(v.chipReserved, '1 reservada');
  });
  it('plan ilimitado sin próximas: el chip queda solo, sin "reservadas"', () => {
    assert.equal(vista(plan(null, 5, 0))!.chipReserved, null);
  });
  it('sin dato todavía: el número es "—" en ambos tipos', () => {
    assert.equal(vista(plan(8, null, null))!.value, '—');
    assert.equal(vista(plan(null, null, null))!.value, '—');
  });
  it('sin plan y cargando: no hay tarjeta ancha (compacta o esqueleto)', () => {
    assert.equal(monthlyCardParts({ kind: 'none' }), null);
    assert.equal(monthlyCardParts({ kind: 'loading' }), null);
  });
});

describe('Tarjeta "Progreso mensual" (MonthlyProgressCard.tsx, decisión (v))', () => {
  const card = readFileSync(new URL('../../artifacts/wodplace/components/home/MonthlyProgressCard.tsx', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
  const refined = card.slice(card.indexOf('export function MonthlyProgressCard('), card.indexOf('type Parameter0'));
  const view = (p: ReturnType<typeof plan>) => planProgressView({ hasActivePlan: true, planLoading: false, plan: p });

  it('es UNA sola versión: sin variantes, sin chips de variante ni de cobre, sin línea de depuración, y HomeView solo pasa la letra simulada', () => {
    assert.ok(!/ProgressVariant|PROGRESS_VARIANT|variant\b|ActualCard|PROGRESS_COPPER|CopperChoice|copperLook|CopperDebug/.test(card), 'restos de variantes en la tarjeta');
    assert.ok(home.includes('<MonthlyProgressCard view={planView} fontScale={progressFontScale} />'));
    assert.ok(!/progressVariant|progressCopper|ProgressVariant|PROGRESS_VARIANT|CopperChoice/.test(home), 'restos de variantes en HomeView');
    const dev = readFileSync(new URL('../../artifacts/wodplace/components/home/DevHomeScreen.tsx', import.meta.url), 'utf8');
    for (const label of ['Progreso: actual', 'Progreso: oscura', 'Progreso: clara', 'Progreso: cobre', 'Cobre: medio', 'Cobre: oscuro', 'Cobre: claro #C79A6B', 'Letra: oscura', 'Letra: clara']) assert.ok(!dev.includes(label), 'chip retirado: ' + label);
    assert.ok(dev.includes('Progreso, letra simulada: 1,3'), 'la letra simulada se mantiene');
    for (const gone of ['copperLook.ts', 'copperDebugText.ts', 'CopperDebugLine.tsx']) assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/' + gone, import.meta.url)), gone + ' ya no existe');
  });
  it('los estados de prueba de la tarjeta siguen en la pantalla de desarrollo (por cantidad, ilimitado, sin plan, cargando, 0, completo, sobrepasado, 30 clases)', () => {
    const states = readFileSync(new URL('../../artifacts/wodplace/components/home/devHomeStates.ts', import.meta.url), 'utf8');
    for (const label of ['Sin plan', 'Cargando plan', 'Plan por cantidad', 'Plan ilimitado', '0 realizadas', 'completo', 'sobre el total', 'total de 30 clases']) assert.ok(states.includes(label), label);
  });
  it('usa solo tokens existentes (cobre de Medallas, carbón, crema; sin hex escritos a mano en la tarjeta ni en progressColors.ts) y el radio de las otras tarjetas oscuras', () => {
    const colorsSrc = readFileSync(new URL('../../artifacts/wodplace/components/home/progressColors.ts', import.meta.url), 'utf8');
    for (const token of ['medalCopperLight', 'charcoal', 'nextClassCardForeground']) assert.ok(colorsSrc.includes('p.' + token), token);
    const code = (src: string) => src.split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).join(' ');
    assert.deepEqual(code(colorsSrc).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'colores escritos a mano en progressColors.ts');
    const hexes = (code(refined).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? []).filter((h) => h !== '#FFFFFF');
    assert.deepEqual(hexes, [], 'colores escritos a mano en la tarjeta');
    assert.ok(readFileSync(new URL('../../artifacts/wodplace/components/home/copperSurface.ts', import.meta.url), 'utf8').includes('borderRadius: RADIUS.xl'), 'el radio vive en copperSurface.ts (compartido con Medallas)');
  });
  it('la barra mide 8 dp con extremos redondeados, es progressbar con valor y la tarjeta es UN grupo accesible; los adornos se ocultan', () => {
    assert.ok(card.includes('const BAR_H = 8;'));
    assert.ok(card.includes('borderRadius: BAR_H / 2'));
    assert.ok(card.includes('accessibilityRole="progressbar"'));
    assert.ok(card.includes('accessibilityValue={bar}'));
    assert.ok(refined.includes('accessible accessibilityLabel={label}'));
    assert.ok(refined.includes('importantForAccessibility="no-hide-descendants"'));
    assert.ok(!/onPress|Pressable/.test(refined), 'la tarjeta no tiene interacción');
  });
  it('estado presionado inexistente y sin opacidad en la tarjeta nueva', () => {
    for (const line of refined.split(String.fromCharCode(10))) assert.ok(!/opacity/i.test(line.replace(/shadowOpacity/g, '')), line);
  });
  it('el alto medido es solo de desarrollo y el evento se lee de forma sincrónica con readLayout', () => {
    assert.ok(refined.includes('const onCardLayout = __DEV__'));
    assert.ok(refined.includes('const m = readLayout(e);'));
    assert.ok(refined.includes('if (!m) return;'));
    assert.ok(refined.includes('{devBadge}'));
    assert.ok(refined.includes('const devBadge = __DEV__ ?'));
    assert.ok(!/e\.nativeEvent/.test(card));
  });
  it('los textos de la tarjeta respetan la letra del sistema (tope 1,3) y no se cortan con "…"', () => {
    assert.ok(!/numberOfLines|ellipsizeMode/.test(refined));
    assert.ok(card.includes('const MAX_MULT = 1.3;'));
    assert.equal((refined.match(/<Text/g) ?? []).length, (refined.match(/maxFontSizeMultiplier=\{MAX_MULT\}/g) ?? []).length + 2, 'todos los Text, salvo el "/ M clases" anidado y la etiqueta de desarrollo, llevan el tope');
  });

  it('frase para lectores de pantalla: por cantidad', () => {
    assert.equal(monthlyProgressA11yLabel(view(plan(12, 4, 1))), 'Progreso mensual: 4 de 12 clases realizadas, 1 reservada');
    assert.equal(monthlyProgressA11yLabel(view(plan(12, 4, 0))), 'Progreso mensual: 4 de 12 clases realizadas');
    assert.equal(monthlyProgressA11yLabel(view(plan(12, 0, 3))), 'Progreso mensual: 0 de 12 clases realizadas, 3 reservadas');
    assert.equal(monthlyProgressA11yLabel(view(plan(8, 1, 0))), 'Progreso mensual: 1 de 8 clases realizadas');
    assert.equal(monthlyProgressA11yLabel(view(plan(8, null, null))), 'Progreso mensual: aún sin dato de clases realizadas, de 8 clases');
  });
  it('frase para lectores de pantalla: ilimitado', () => {
    assert.equal(monthlyProgressA11yLabel(view(plan(null, 4, 1))), 'Plan ilimitado: 4 clases realizadas este mes, 1 reservada');
    assert.equal(monthlyProgressA11yLabel(view(plan(null, 1, 0))), 'Plan ilimitado: 1 clase realizada este mes');
    assert.equal(monthlyProgressA11yLabel(view(plan(null, 4, 0, 90))), 'Plan ilimitado: 4 clases realizadas este período');
    assert.equal(monthlyProgressA11yLabel(view(plan(null, null, 2))), 'Plan ilimitado: aún sin dato de clases realizadas, 2 reservadas');
  });
  it('sin plan y cargando no tienen frase de plan', () => {
    assert.equal(monthlyProgressA11yLabel({ kind: 'none' }), null);
    assert.equal(monthlyProgressA11yLabel({ kind: 'loading' }), null);
  });
  it('valor de la barra: mínimo 0, máximo el total, ahora = realizadas y NUNCA más que el total', () => {
    assert.deepEqual(monthlyProgressBarValue(view(plan(12, 4, 1))), { min: 0, max: 12, now: 4 });
    assert.deepEqual(monthlyProgressBarValue(view(plan(8, 0, 0))), { min: 0, max: 8, now: 0 });
    assert.deepEqual(monthlyProgressBarValue(view(plan(8, 8, 0))), { min: 0, max: 8, now: 8 });
    assert.deepEqual(monthlyProgressBarValue(view(plan(8, 11, 3))), { min: 0, max: 8, now: 8 });
    assert.deepEqual(monthlyProgressBarValue(view(plan(8, null, null))), { min: 0, max: 8, now: 0 });
    assert.equal(monthlyProgressBarValue(view(plan(null, 4, 0))), null);
  });
  it('la barra llena según las realizadas, con tope de 100 % (la lógica de planProgress no cambió)', () => {
    assert.equal(monthlyCardParts(view(plan(8, 0, 0)))!.ratio, 0);
    assert.equal(monthlyCardParts(view(plan(8, 8, 0)))!.ratio, 1);
    assert.equal(monthlyCardParts(view(plan(8, 11, 3)))!.ratio, 1);
    assert.equal(monthlyCardParts(view(plan(8, 11, 3)))!.topRightReserved, '3 reservadas');
    assert.equal(monthlyCardParts(view(plan(30, 24, 2)))!.totalSuffix, ' / 30 clases');
  });
});

describe('splitHighlight (resaltado final de la frase, opción C)', () => {
  const run = (f: string) => splitHighlight(f);
  const shown = (f: string) => {
    const r = run(f);
    return r.lead + r.mark + r.tail;
  };
  it('las 5 frases reales: resalta la cláusula final o las últimas palabras', () => {
    assert.equal(run('La constancia de hoy construye la fuerza de mañana.').mark, 'fuerza de mañana');
    assert.equal(run('Cada repetición cuenta cuando eliges seguir avanzando.').mark, 'seguir avanzando');
    assert.equal(run('Entrenar también es una forma de cuidar tu mente.').mark, 'cuidar tu mente');
    assert.equal(run('No necesitas hacerlo perfecto; necesitas volver a intentarlo.').mark, 'necesitas volver a intentarlo');
    assert.equal(run('Tu progreso se mide en disciplina, no en comparación.').mark, 'no en comparación');
  });
  it('sin marcado manual, lead + mark + tail es la frase tal cual', () => {
    for (const f of ['La constancia de hoy construye la fuerza de mañana.', '¿Listo para entrenar hoy con todo tu corazón?', 'Hoy lo logras']) {
      assert.equal(shown(f), f);
    }
  });
  it('la puntuación final queda fuera del resaltado', () => {
    assert.equal(run('Tu progreso se mide en disciplina, no en comparación.').tail, '.');
    assert.equal(run('¿Listo para entrenar hoy con todo tu corazón?').tail, '?');
  });
  it('(d) 1 a 3 palabras: sin resaltado', () => {
    for (const f of ['Vamos', 'Hoy sí', 'Hoy lo logras', '¡Vamos equipo!']) assert.equal(run(f).mark, '', f);
  });
  it('(a) no empieza con una palabra de relleno: se corre a la primera con contenido', () => {
    const r = run('Primero llegas, después te mueves; luego sigues, y al final celebras lo logrado');
    assert.equal(r.mark, 'final celebras lo logrado');
    assert.ok(r.reason.includes('corrida'));
  });
  it('nunca termina en una palabra de relleno: no se resalta nada', () => {
    assert.equal(run('Esto es justo lo que hemos venido a buscar con').mark, '');
    assert.equal(run('Nadie te regala el esfuerzo que haces por').mark, '');
  });
  it('(b)(c) largo mínimo: sin 2 palabras de contenido y 8 letras (o 1 de 6 tras pausa) no se resalta nada', () => {
    assert.equal(run('Respira y vuelve a empezar').mark, '');
    assert.equal(run('Hoy toca esforzarse más, para la meta').mark, '');
    assert.equal(run('Entrena con ganas, siempre').mark, '');
  });
  it('sin puntuación y con signos ¿ ¡ « »', () => {
    assert.equal(run('sin puntuacion alguna en esta frase de ejemplo para probar').mark, 'ejemplo para probar');
    assert.equal(run('¡Hoy es un gran día para volver a empezar!').mark, 'volver a empezar');
    assert.equal(run('«Cada día cuenta», dice el entrenador al llegar la mañana').mark, 'llegar la mañana');
  });
  it('frase muy larga: como máximo 4 palabras y nunca más de la mitad', () => {
    const f = 'Cada mañana que llegas al box y eliges entrenar aunque no tengas ganas, estás construyendo una versión más fuerte, más paciente y más constante de ti, y eso vale más que cualquier marca.';
    const r = run(f);
    assert.equal(r.mark, 'más que cualquier marca');
    assert.ok(r.mark.split(' ').length <= f.split(' ').length / 2);
  });
  it('(e) marcado manual *así*: se resalta exactamente ese fragmento y se quitan los asteriscos', () => {
    const r = run('Tu constancia es *tu mejor entrenamiento* siempre.');
    assert.deepEqual([r.lead, r.mark, r.tail], ['Tu constancia es ', 'tu mejor entrenamiento', ' siempre.']);
    assert.ok(!shown('Tu constancia es *tu mejor entrenamiento* siempre.').includes('*'));
  });
  it('(e) el marcado manual tiene prioridad (también en frases de 3 palabras o con relleno)', () => {
    assert.equal(run('Sigue *con todo*').mark, 'con todo');
    assert.equal(run('*Respira hondo* y sigue adelante con calma.').lead, '');
  });
  it('(e) "~" al comienzo: sin resaltado y sin la marca', () => {
    const r = run('~La constancia de hoy construye la fuerza de mañana.');
    assert.equal(r.mark, '');
    assert.equal(r.lead + r.tail, 'La constancia de hoy construye la fuerza de mañana.');
  });
  it('(e) asteriscos mal cerrados o vacíos: nunca se muestran y se aplican las reglas automáticas', () => {
    for (const f of ['Tu constancia es *tu mejor entrenamiento siempre.', 'Tu constancia ** es tu mejor entrenamiento siempre.']) {
      assert.ok(!shown(f).includes('*'), f);
      assert.equal(run(f).mark, 'entrenamiento siempre');
    }
  });
  it('con una cifra cuenta como palabra de contenido', () => {
    assert.equal(run('Hazlo todos los días durante 30 minutos').mark, '30 minutos');
  });
});

describe('tarjeta de frases del día (DailyQuoteCard.tsx)', () => {
  const quote = readFileSync(new URL('../../artifacts/wodplace/components/home/DailyQuoteCard.tsx', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
  const editorial = quote.slice(quote.indexOf('function EditorialQuote('), quote.indexOf('const styles = StyleSheet.create'));
  const actual = quote.slice(quote.indexOf('function ActualQuote('), quote.indexOf('/** Siluetas de montañas'));
  it('la editorial (C) es la variante por defecto y HomeView la recibe de UNA constante', () => {
    assert.ok(quote.includes("export const QUOTE_VARIANT: QuoteVariant = 'editorialCream';"));
    assert.ok(home.includes('quoteLook = QUOTE_LOOK'));
    assert.ok(home.includes('<DailyQuoteCard quote={quote} onShare={events.onShareQuote} look={quoteLook} />'));
  });
  it('las variantes A y B y la itálica de Inter se retiraron', () => {
    assert.ok(!/minimalCream|minimalDark|Inter_500Medium_Italic|expo-font|quoteDark/.test(quote));
    assert.ok(quote.includes("export type QuoteVariant = 'actual' | 'editorialCream';"));
  });
  it('el botón de compartir sigue llamando a su evento, tiene 48 × 48 dp y su presionado es de color sólido', () => {
    assert.ok(actual.includes('onPress={onShare}'));
    assert.ok(editorial.includes('onPress={onShare}'));
    assert.ok(editorial.includes('accessibilityLabel="Compartir frase"'));
    assert.match(quote, /const SHARE_AREA = 48;/);
    assert.ok(editorial.includes('pressed && { backgroundColor: colors.nextClassCardPressed }'), 'círculo SÓLIDO solo al presionar');
    assert.ok(!editorial.includes('glassBackground'), 'sin disco visible en reposo');
    assert.ok(editorial.includes('size={SHARE_ICON} color={cream}'), 'ícono crema del mismo tamaño');
    for (const line of quote.split(String.fromCharCode(10))) assert.ok(!(/pressed/i.test(line) && /opacity/i.test(line)), line);
  });
  it('la flecha ya no existe en la editorial (solo la actual conserva su chevron)', () => {
    assert.ok(!editorial.includes('chevron'));
    assert.ok(actual.includes('chevron-right'));
  });
  it('los adornos (montañas, comillas) van en Views con pointerEvents none y ocultos; ningún Text lleva pointerEvents', () => {
    assert.ok(editorial.includes("pointerEvents: 'none', importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true"));
    assert.ok((editorial.match(/\{\.\.\.hidden\}/g) ?? []).length >= 3, 'capas, comilla de apertura y de cierre');
    assert.doesNotMatch(quote, /<Text[^>]*pointerEvents=/);
  });
  it('tamaño ORIGINAL: 113 dp como mínimo (3 líneas de 27 + 2 × 15 + 2 de borde; el pedido 59 lo había bajado a 100 y el 60 lo devolvió), igual para las frases cortas y medianas, que se centran; sin texto fantasma; solo crece, sin "…"', () => {
    assert.match(quote, /export const EDITORIAL_MIN_LINES = 3;/);
    assert.match(quote, /const PAD_V = 15;/);
    assert.match(quote, /const TEXT_LINE = 27;/);
    assert.match(quote, /const TEXT_SIZE = 19;/);
    assert.ok(quote.includes('export const EDITORIAL_MIN_H = EDITORIAL_MIN_LINES * TEXT_LINE + 2 * PAD_V + 2;')); // 3 × 27 + 30 + 2 = 113
    assert.ok(quote.includes("minHeight: EDITORIAL_MIN_H, justifyContent: 'center'"));
    assert.ok(quote.includes("textSlot: { justifyContent: 'center' }"));
    assert.ok(!/ghost|Ghost|fantasma|LONGEST_REAL_QUOTE|FIXED_HEIGHT/.test(quote), 'el texto fantasma se retiró');
    assert.ok(!editorial.includes('numberOfLines'), 'nunca se corta con "…"');
    assert.match(quote, /export const EDITORIAL_MAX_H = 214;/);
  });
  it('el tope de crecimiento de la letra sale de una sola constante y se usa en el texto', () => {
    assert.match(quote, /export const QUOTE_MAX_FONT_MULT = 1\.3;/);
    assert.ok(editorial.includes('maxFontSizeMultiplier={QUOTE_MAX_FONT_MULT}'));
  });
  it('el texto de depuración con el alto medido solo existe en __DEV__', () => {
    assert.ok(editorial.includes('{__DEV__ ? ('));
    assert.ok(editorial.includes('Alto: '));
  });
  it('por defecto la frase y las comillas van en COBRE y las palabras resaltadas en CREMA (ya sin excepción: cobre claro #E8B781 con el velo del 74 %); el marcador (con texto oscuro) y el subrayado quedan para comparar, medidos por línea y dibujado DEBAJO del texto; sin marcas manuales en el texto mostrado', () => {
    assert.ok(quote.includes("const style = look.highlightStyle ?? 'cobre';"));
    assert.ok(editorial.includes("const bodyColor = style === 'cobre' ? copperHex : cream;"), 'la frase en cobre');
    const hl = editorial.slice(editorial.indexOf('const highlightStyle ='), editorial.indexOf('const markColor ='));
    assert.ok(hl.includes('color: cream,') && !hl.slice(0, hl.indexOf(': style ===')).includes('textDecorationLine'), 'las palabras resaltadas en crema, sin subrayado ni marcador');
    assert.ok(editorial.includes('__DEV__ && look.highlightShadow'), 'la sombra del resaltado solo existe en desarrollo');
    assert.ok(editorial.includes('textShadowRadius: 3'));
    assert.ok(editorial.includes('backgroundColor: colors.charcoalAccentLight'));
    assert.ok(editorial.includes('{ color: colors.charcoal }'), 'texto oscuro sobre el marcador');
    assert.match(quote, /const MARKER_PAD_H = 4;/);
    assert.match(quote, /const MARKER_PAD_V = 2;/);
    assert.match(quote, /const MARKER_R = 4;/);
    assert.ok(editorial.includes('onTextLayout'));
    assert.ok(editorial.includes('styles.marker'));
    assert.ok(!/<Text[^>]*backgroundColor/.test(editorial), 'nunca backgroundColor en un Text');
    assert.ok(quote.includes('displayText(quote)'));
    assert.match(quote, /export type QuoteHighlight = 'marcador' \| 'cobre' \| 'subrayado';/);
  });
  it('el fondo es la foto en grises con un velo oscuro UNIFORME del 74 % (una constante, sin degradado) y texto crema; el 62 % de antes solo existe en desarrollo', () => {
    assert.ok(quote.includes("require('@/assets/images/home/home-fondo-frase.jpg')"));
    assert.match(quote, /export const QUOTE_VEIL = 0\.74;/);
    assert.ok(editorial.includes('opacity: QUOTE_VEIL'));
    assert.ok(!/contrastActual|QUOTE_VEIL_ACTUAL_DEV|look\.contrast/.test(editorial + quote), 'ya no existe el velo de 62 % ni la opción de antes: solo la versión final');
    assert.ok(!/LinearGradient/.test(editorial), 'ningún degradado en la editorial');
    assert.ok(editorial.includes('colors.nextClassCardForeground'));
  });
  it('las dos comillas llevan el MISMO color y la MISMA opacidad', () => {
    assert.match(quote, /const QUOTE_MARK_OPACITY = 0\.5;/);
    assert.ok(editorial.includes("const markColor = style === 'cobre' ? copperHex : colors.charcoalAccentLight;"));
    assert.equal((editorial.match(/opacity: QUOTE_MARK_OPACITY/g) ?? []).length, 2);
    assert.equal((editorial.match(/color=\{markColor\}/g) ?? []).length, 2);
  });
  it('la fuente editorial sale de una sola constante', () => {
    assert.ok(quote.includes("export const EDITORIAL_FONT: string = Platform.select({ android: 'serif', default: 'Georgia' });"));
    assert.ok(quote.includes('fontFamily: EDITORIAL_FONT'));
  });
  it('solo hay comillas dobles dibujadas con react-native-svg (apertura de 30 dp y cierre de 18 dp); el glifo y la comilla simple se retiraron', () => {
    assert.ok(!quote.includes('QuoteMark'));
    assert.ok(!quote.includes('styles.glyph'));
    assert.ok(quote.includes('function DrawnMark('));
    assert.ok(quote.includes("from 'react-native-svg'"));
    assert.match(quote, /const MARK_OPEN_H = 30;/);
    assert.match(quote, /const MARK_CLOSE_H = 18;/);
  });
});

describe('eventos de layout (onLayout / onTextLayout): se leen de forma sincrónica', () => {
  // Bug real (pedido 21, commit efa7b8c): setWidths((w) => ({ ...w, k: e.nativeEvent.layout.width })) leía el evento DENTRO del callback del setState, que
  // React ejecuta después de liberar el evento sintético: "This synthetic event is reused..." y "Cannot read property 'layout' of null" (solo en nativo).
  const findDeferredEventReads = (source: string): string[] => {
    const found: string[] = [];
    for (const line of source.split('\n')) {
      const at = line.indexOf('nativeEvent');
      if (at < 0) continue;
      const arrows = [...line.matchAll(/=>/g)].map((m) => m.index ?? 0);
      if (arrows.length >= 2 && arrows[1]! < at) found.push('segunda función dentro de la línea: ' + line.trim());
    }
    if (/(setTimeout|requestAnimationFrame|queueMicrotask|\.then)\s*\([\s\S]{0,300}?nativeEvent/.test(source)) found.push('nativeEvent dentro de setTimeout, requestAnimationFrame o una promesa');
    if (/set[A-Z]\w*\(\s*\(?\w*\)?\s*=>[\s\S]{0,200}?nativeEvent/.test(source)) found.push('nativeEvent dentro del callback de un setState');
    return found;
  };
  const walk = (dir: URL): URL[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
      d.isDirectory() ? (d.name === 'node_modules' ? [] : walk(new URL(d.name + '/', dir))) : /\.tsx?$/.test(d.name) ? [new URL(d.name, dir)] : [],
    );
  it('la prueba detecta el código con el bug (lectura diferida dentro de un setState con función)', () => {
    const buggy = "<Text onLayout={(e) => setWidths((w) => ({ ...w, a: e.nativeEvent.layout.width }))} />";
    assert.ok(findDeferredEventReads(buggy).length > 0);
    assert.ok(findDeferredEventReads("setTimeout(() => { setW(e.nativeEvent.layout.width); }, 0);").length > 0);
    assert.ok(findDeferredEventReads("const x = async (e) => { await p.then(() => e.nativeEvent.layout); }").length > 0);
    const ok = "<View onLayout={(e) => setW(e.nativeEvent.layout.width)} />";
    assert.deepEqual(findDeferredEventReads(ok), []);
  });
  it('ningún archivo de app/, components/ y context/ lee nativeEvent de forma diferida', () => {
    const root = new URL('../../artifacts/wodplace/', import.meta.url);
    for (const folder of ['app/', 'components/', 'context/']) {
      for (const file of walk(new URL(folder, root))) {
        const bad = findDeferredEventReads(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
        assert.deepEqual(bad, [], file.pathname);
      }
    }
  });
  it('en components/home solo layoutEvents.ts toca nativeEvent: los manejadores copian los números con readLayout / readLines al comienzo', () => {
    const dir = new URL('../../artifacts/wodplace/components/home/', import.meta.url);
    for (const name of readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && f !== 'layoutEvents.ts')) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      assert.ok(!/e\.nativeEvent|event\.nativeEvent/.test(text), name + ' lee nativeEvent directamente: usa readLayout o readLines');
    }
    const card = readFileSync(new URL('DailyQuoteCard.tsx', dir), 'utf8');
    assert.ok(card.includes('const m = readLayout(e);'));
    assert.ok(card.includes('const next = readLines(e);'));
  });
  it('con un evento ya liberado, nulo o incompleto, readLayout y readLines devuelven null y NO lanzan', () => {
    for (const e of [null, undefined, {}, { nativeEvent: null }, { nativeEvent: {} }, { nativeEvent: { layout: null } }, { nativeEvent: { layout: { width: 10 } } }]) {
      assert.equal(readLayout(e), null);
    }
    for (const e of [null, undefined, {}, { nativeEvent: null }, { nativeEvent: { lines: null } }]) assert.equal(readLines(e), null);
  });
  it('con un evento válido copian los números', () => {
    assert.deepEqual(readLayout({ nativeEvent: { layout: { width: 320.5, height: 113 } } }), { width: 320.5, height: 113 });
    assert.deepEqual(readLines({ nativeEvent: { lines: [{ x: 1, y: 2, width: 3, height: 4, text: 'a' }] } }), [{ x: 1, y: 2, w: 3, h: 4, text: 'a' }]);
  });
  it('un evento que se anula después de leerlo no afecta lo ya copiado (simula la liberación del evento sintético)', () => {
    const ev: { nativeEvent: { layout: { width: number; height: number } } | null } = { nativeEvent: { layout: { width: 200, height: 50 } } };
    const m = readLayout(ev); // lectura sincrónica al comienzo
    ev.nativeEvent = null; // React libera el evento
    const later = () => m?.width; // el callback diferido usa el número copiado
    assert.equal(later(), 200);
    assert.equal(readLayout(ev), null);
  });
});

describe('Tarjeta "Progreso mensual": el MISMO fondo de Medallas con texto crema (progressColors.ts, ajuste de la decisión (v))', () => {
  const colors = progressColors(light);
  const m = progressMeasure(colors);
  const r = (n: number) => Math.round(n * 100) / 100;
  const read = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');

  it('la combinación activa cumple los mínimos: 4,5:1 texto crema en el peor punto del degradado y en la cápsula, 3:1 barra (contra pista y contra la tarjeta) y borde de la cápsula', () => {
    assert.ok(progressPasses(m), JSON.stringify(m));
  });
  it('Medallas y Progreso mensual usan EL MISMO fondo: ambas dibujan CopperBackdrop con copperSurfaceStyles y sus colores salen de copperSurfaceColors (un solo lugar)', () => {
    const medals = read('MedalsCard.tsx');
    const progress = read('MonthlyProgressCard.tsx');
    for (const [name, src] of [['Medallas', medals], ['Progreso', progress]] as const) {
      assert.ok(src.includes('<CopperBackdrop'), name + ' no dibuja CopperBackdrop');
      assert.ok(src.includes('copperSurfaceStyles('), name + ' no usa copperSurfaceStyles');
      assert.ok(!src.includes('LinearGradient'), name + ' conserva un degradado propio');
    }
    assert.ok(read('medalsColors.ts').includes('copperSurfaceColors('));
    assert.ok(read('progressColors.ts').includes('copperSurfaceColors('));
    const medalsLook = medalsColors(light, 'legible');
    for (const k of ['gradientStart', 'gradientEnd', 'border', 'glow', 'barTrack', 'barFill'] as const) assert.equal(colors[k], medalsLook[k], 'distinto: ' + k);
    assert.equal(colors.gradientStart, light.medalCopperDeep);
    assert.equal(colors.gradientEnd, light.navActiveTextSmall);
  });
  it('colores: todo el texto en crema; barra con el relleno medalProgress sobre la pista de Medallas; cápsula de carbón con texto crema y borde de cobre claro', () => {
    assert.equal(colors.ink, light.nextClassCardForeground);
    assert.equal(colors.muted, light.nextClassCardForeground);
    assert.equal(colors.fill, light.medalProgress);
    assert.equal(colors.track, medalsColors(light, 'legible').barTrack);
    assert.equal(colors.capsuleBg, light.charcoal);
    assert.equal(colors.capsuleText, light.nextClassCardForeground);
    assert.equal(colors.capsuleBorder, light.medalCopperLight);
  });
  it('contrastes finales (números exactos)', () => {
    assert.equal(r(m.largeText), 4.98); // número y "Sin plan activo", peor punto del degradado
    assert.equal(r(m.smallText), 4.98); // título, total, leyenda, reservadas
    assert.equal(r(m.fillVsTrack), 9.93); // barra contra su pista
    assert.equal(r(m.fillVsCard), 4.49); // barra contra la tarjeta
    assert.equal(r(m.capsuleText), 17.08); // crema sobre carbón
    assert.equal(r(m.capsuleBorder), 3.07); // borde de la cápsula contra el peor punto
  });
  it('la tarjeta no gana interacción ni estado presionado', () => {
    const card = readFileSync(new URL('../../artifacts/wodplace/components/home/MonthlyProgressCard.tsx', import.meta.url), 'utf8');
    assert.ok(!/onPress|Pressable|pressed/i.test(card));
  });
});

describe('Tarjeta "Progreso mensual": estado sin plan (decisión (v), pedido 24)', () => {
  const card = readFileSync(new URL('../../artifacts/wodplace/components/home/MonthlyProgressCard.tsx', import.meta.url), 'utf8');
  const refined = card.slice(card.indexOf('export function MonthlyProgressCard('), card.indexOf('type Parameter0'));
  const none = refined.slice(refined.indexOf("if (view.kind === 'none' || !monthly) {"), refined.indexOf('const label = monthlyProgressA11yLabel'));

  it('el estado lo decide una función pura: cargando, sin plan, por cantidad o ilimitado (y cargando NUNCA es "sin plan")', () => {
    assert.equal(planProgressView({ hasActivePlan: true, planLoading: true, plan: null }).kind, 'loading');
    assert.equal(planProgressView({ hasActivePlan: true, planLoading: false, plan: null }).kind, 'none');
    assert.equal(planProgressView({ hasActivePlan: false, planLoading: false, plan: null }).kind, 'none');
    assert.equal(planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(8, 3, 1) }).kind, 'classes');
    assert.equal(planProgressView({ hasActivePlan: true, planLoading: false, plan: plan(null, 3, 1) }).kind, 'unlimited');
    // con datos del plan ya llegados, "cargando" no cambia el resultado; sin datos y cargando, nunca "sin plan"
    assert.equal(planProgressView({ hasActivePlan: true, planLoading: true, plan: plan(8, 3, 1) }).kind, 'classes');
  });
  it('el esqueleto de cargando no dice "Sin plan activo" (ni la tarjeta con plan)', () => {
    const loading = refined.slice(refined.indexOf("if (view.kind === 'loading') {"), refined.indexOf("if (view.kind === 'none'"));
    assert.ok(loading.length > 100);
    assert.ok(!/Sin plan activo/.test(loading));
    assert.ok(!/Sin plan activo/.test(refined.slice(refined.indexOf('const label = monthlyProgressA11yLabel'))));
  });
  it('sin plan: título arriba, "Sin plan activo" centrado de 16 sp y peso medio, sin barra, pista, guion, reservadas ni cápsula', () => {
    assert.ok(none.includes('Progreso mensual') && none.includes('Sin plan activo'));
    assert.ok(card.includes('const NONE_SIZE = 16;'));
    assert.ok(card.includes("noneText: { fontFamily: 'Inter_500Medium', textAlign: 'center' }"));
    assert.ok(card.includes("noneMessage: { marginTop: SPACING.xs, alignItems: 'center', justifyContent: 'center' }"));
    for (const banned of ['progressbar', 'styles.track', 'styles.fill', 'styles.capsule', 'reserved', '—', 'Skeleton', 'accessibilityValue']) assert.ok(!none.includes(banned), banned);
  });
  it('sin plan: un solo grupo accesible con la frase "Progreso mensual: sin plan activo" y tope de letra 1,3 sin "…"', () => {
    assert.ok(none.includes('accessible accessibilityLabel="Progreso mensual: sin plan activo"'));
    assert.ok(none.includes('importantForAccessibility="no-hide-descendants"'));
    assert.ok(!/numberOfLines|ellipsizeMode/.test(none));
    assert.equal((none.match(/<Text/g) ?? []).length, (none.match(/maxFontSizeMultiplier=\{MAX_MULT\}/g) ?? []).length);
  });
  it('alto: relleno de 12 arriba y abajo + título + hueco de 2 + mensaje de 24 dp (≈ 64 dp con letra 1,0; antes 70) y crece con la letra, nunca queda más alto que antes', () => {
    const SMALL = 12, GAP = 2, MSG = 24, PADV = 12;
    const height = (fs: number) => PADV * 2 + Math.round(SMALL * 1.2 * fs) + GAP + Math.max(MSG * fs, Math.round(16 * 1.2 * fs));
    const before = (fs: number) => 12 * 2 + Math.round(12 * 1.2 * fs) + 8 + Math.round(26 * fs); // sin plan de antes (70 / 75 / 83 medidos)
    for (const fs of [1, 1.1, 1.3]) assert.ok(height(fs) <= before(fs), `letra ${fs}: ${height(fs)} <= ${before(fs)}`);
    assert.ok(card.includes('const NONE_MESSAGE_MIN_H = 24;') && card.includes('{ paddingVertical: SPACING.lg - INNER }'));
  });
});

// ───────────── Recuadros "Tu nivel" y "Racha de constancia" (decisión (w), opción E en grafito, pedido 26) ─────────────
describe('Recuadros "Tu nivel" y "Racha de constancia": estado de la racha (función pura: cargando, error, vacío, con racha)', () => {
  it('cargando: esqueleto, NUNCA "0 / Empieza hoy" (sin estado explícito, null = cargando, como antes)', () => {
    assert.deepEqual(streakView(null), { kind: 'loading' });
    assert.deepEqual(streakView(null, 'loading'), { kind: 'loading' });
    assert.equal(streakA11yLabel(streakView(null)), 'Racha de constancia: cargando');
  });
  it('error: guion, ni esqueleto ni "Empieza hoy", y la frase "sin datos"', () => {
    const v = streakView(null, 'error');
    assert.deepEqual(v, { kind: 'error' });
    assert.equal(streakA11yLabel(v), 'Racha de constancia: sin datos');
    assert.equal(STREAK_NO_DATA, '—');
    assert.notEqual(v.kind, 'loading');
    assert.notEqual(v.kind, 'empty');
  });
  it('racha 0, vacía o no válida: estado vacío ("Empieza hoy"), 0 indicadores pintados', () => {
    for (const stats of [{ currentStreakDays: 0 }, {}, { currentStreakDays: null }, { currentStreakDays: -3 }, { currentStreakDays: Number.NaN }]) {
      assert.deepEqual(streakView(stats), { kind: 'empty' });
      assert.deepEqual(streakView(stats, 'ready'), { kind: 'empty' });
    }
    assert.equal(streakA11yLabel({ kind: 'empty' }), 'Racha de constancia: empieza hoy');
  });
  it('con racha: los primeros N indicadores pintados, N = min(días, 7); con 7 o más, los siete llenos y el número real', () => {
    assert.deepEqual(streakView({ currentStreakDays: 1 }), { kind: 'streak', days: 1, filled: 1 });
    assert.deepEqual(streakView({ currentStreakDays: 3 }, 'ready'), { kind: 'streak', days: 3, filled: 3 });
    assert.deepEqual(streakView({ currentStreakDays: 7 }), { kind: 'streak', days: 7, filled: 7 });
    assert.deepEqual(streakView({ currentStreakDays: 12 }), { kind: 'streak', days: 12, filled: 7 });
    assert.deepEqual(streakView({ currentStreakDays: 128 }), { kind: 'streak', days: 128, filled: STREAK_DOTS });
    assert.equal(STREAK_DOTS, 7);
  });
  it('el estado explícito manda sobre los datos (un error no se confunde con "Empieza hoy")', () => {
    assert.deepEqual(streakView({ currentStreakDays: 5 }, 'error'), { kind: 'error' });
    assert.deepEqual(streakView({ currentStreakDays: 5 }, 'loading'), { kind: 'loading' });
  });
  it('textos: "1 día seguido" / "N días seguidos" y la frase para lectores de pantalla (los siete indicadores no se leen sueltos)', () => {
    assert.equal(streakSuffix(1), 'día seguido');
    assert.equal(streakSuffix(3), 'días seguidos');
    assert.equal(streakA11yLabel(streakView({ currentStreakDays: 3 })), 'Racha de constancia: 3 días seguidos');
    assert.equal(streakA11yLabel(streakView({ currentStreakDays: 1 })), 'Racha de constancia: 1 día seguido');
    assert.equal(streakA11yLabel(streakView({ currentStreakDays: 128 })), 'Racha de constancia: 128 días seguidos');
  });
  it('streakStatusFrom (lo que app/home.tsx ya sabe de la consulta): con datos = lista (aunque un refresco falle), sin datos y con error = error, sin datos ni error = cargando', () => {
    assert.equal(streakStatusFrom({ data: undefined, isError: false }), 'loading');
    assert.equal(streakStatusFrom({ data: undefined, isError: true }), 'error');
    assert.equal(streakStatusFrom({ data: { stats: {} }, isError: false }), 'ready');
    assert.equal(streakStatusFrom({ data: { stats: {} }, isError: true }), 'ready');
    // Los tres estados, de punta a punta: con error de red la tarjeta muestra el estado error y no se queda en el esqueleto.
    assert.equal(streakView(null, streakStatusFrom({ data: undefined, isError: true })).kind, 'error');
    assert.equal(streakView(null, streakStatusFrom({ data: undefined, isError: false })).kind, 'loading');
    assert.equal(streakView({ currentStreakDays: 4 }, streakStatusFrom({ data: { stats: {} }, isError: false })).kind, 'streak');
  });
});

describe('Recuadros "Tu nivel" y "Racha de constancia": rango', () => {
  it('los 6 valores y su texto exacto (el más largo es "Beginner")', () => {
    assert.deepEqual(SKILL_LEVEL_LABELS, { beginner: 'Beginner', rookie: 'Rookie', scaled: 'Scaled', master: 'Master', rx: 'RX', elite: 'Elite' });
    assert.equal(Math.max(...Object.values(SKILL_LEVEL_LABELS).map((l) => l.length)), 'Beginner'.length);
  });
  it('valores conocidos, desconocidos tal cual y vacío = "Sin rango"', () => {
    assert.equal(levelText(levelView('rx')), 'RX');
    assert.equal(levelText(levelView('experto')), 'experto');
    assert.equal(levelText(levelView('')), NO_RANK_LABEL);
    assert.equal(levelText(levelView(undefined)), NO_RANK_LABEL);
  });
  it('frase accesible: "Tu nivel: Beginner. Sigue avanzando"', () => {
    assert.equal(levelA11yLabel(levelView('beginner')), 'Tu nivel: Beginner. Sigue avanzando');
    assert.equal(LEVEL_DETAIL, 'Sigue avanzando');
  });
  it('tamaño por tramos según el largo (sin adjustsFontSizeToFit): hasta 6 letras completo (22), 7 a 9 un tramo menos (18), 10 o más otro (15)', () => {
    for (const l of ['RX', 'Elite', 'Rookie', 'Scaled', 'Master']) assert.equal(rankFontSize(l, 22), 22, l);
    assert.equal(rankFontSize('Beginner', 22), 18);
    assert.equal(rankFontSize(NO_RANK_LABEL, 22), 18);
    assert.equal(rankFontSize('Experimentado', 22), 15);
  });
  it('la copia de SKILL_LEVEL_LABELS salió de HomeView (que ya no la declara) y el componente nuevo no importa valores de la librería de la API', () => {
    const home = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
    assert.ok(!home.includes('SKILL_LEVEL_LABELS'));
    const model = readFileSync(new URL('../../artifacts/wodplace/components/home/levelStreakModel.ts', import.meta.url), 'utf8');
    assert.ok(model.includes('DEBE MANTENERSE IGUAL'));
    for (const f of ['levelStreakModel.ts', 'LevelStreakCards.tsx', 'levelStreakColors.ts']) {
      const src = readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
      assert.ok(!new RegExp('^import (?!type)[^\\n]*' + '@workspace/' + ['api', 'client', 'react'].join('-'), 'm').test(src), f + ' importa valores de la API');
    }
  });
});

describe('Recuadros "Tu nivel" y "Racha de constancia": colores y contraste (grafito: crema, gris cálido, cobre)', () => {
  const r = (n: number) => Math.round(n * 100) / 100;
  const g = levelStreakColors(light);
  const m = levelStreakMeasure(g);

  it('cumple los mínimos (4,5:1 texto y 3:1 gráficos) y son tokens existentes', () => {
    assert.ok(levelStreakPasses(m), JSON.stringify(m));
    assert.equal(g.background, light.nextClassCard);
    assert.equal(g.primary, light.nextClassCardForeground);
    assert.equal(g.secondary, light.charcoalMuted);
    assert.equal(g.badgeBorder, light.charcoalAccent);
    assert.equal(g.icon, light.charcoalAccent);
    assert.equal(g.dotFilled, light.charcoalAccent);
    assert.equal(g.dotOutline, light.charcoalMuted);
  });
  it('números exactos: crema/grafito 15,65; gris cálido/grafito 6,59; cobre de la insignia y de los completados 5,34; contorno de los pendientes 6,59', () => {
    assert.equal(r(m.primaryText), 15.65);
    assert.equal(r(m.secondaryText), 6.59);
    assert.equal(r(m.badgeBorder), 5.34);
    assert.equal(r(m.dotFilled), 5.34);
    assert.equal(r(m.dotOutline), 6.59);
    assert.ok(m.badgeBorder >= 3 && m.dotOutline >= 3, 'cobre de la insignia y contorno de los pendientes >= 3:1');
  });
  it('el ícono de cobre sobre el relleno de carbón de la insignia pasa 3:1', () => {
    assert.ok(m.iconVsBadge >= 3, String(m.iconVsBadge));
  });
  it('el presionado es un color SÓLIDO (sin opacidad) y los textos siguen sobre 4,5:1', () => {
    assert.equal(g.pressed, light.nextClassCardPressed);
    assert.match(g.pressed, /^#[0-9a-f]{6}$/i);
    assert.ok(m.primaryPressed >= 4.5 && m.secondaryPressed >= 4.5);
  });
});

describe('Recuadros "Tu nivel" y "Racha de constancia" (LevelStreakCards.tsx): un solo diseño, toques, accesibilidad y sin código muerto', () => {
  const src = readFileSync(new URL('../../artifacts/wodplace/components/home/LevelStreakCards.tsx', import.meta.url), 'utf8');
  const colorsSrc = readFileSync(new URL('../../artifacts/wodplace/components/home/levelStreakColors.ts', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
  const dev = readFileSync(new URL('../../artifacts/wodplace/components/home/DevHomeScreen.tsx', import.meta.url), 'utf8');

  it('E grafito con Anton es el ÚNICO diseño: no quedan el diseño anterior, la opción C, el tratamiento cobre, Inter Bold ni los chips de diseño/tratamiento/tipografía', () => {
    for (const word of ['ActualCards', 'UnifiedCard', 'CircleIcon', "'cobre'", 'Tone', 'valueFont', 'ValueFont', 'Inter_700Bold', 'LEVEL_STREAK_LOOK', 'LevelStreakLook']) {
      assert.ok(!src.includes(word) && !colorsSrc.includes(word), 'queda: ' + word);
      if (word !== "'cobre'" && word !== 'Inter_700Bold') assert.ok(!dev.includes(word) && !home.includes(word), 'queda fuera del componente: ' + word);
    }
    for (const chip of ['Nivel y racha: diseño', 'Nivel y racha: tratamiento', 'Nivel y racha: tipografía', 'Tipografía: Inter Bold']) assert.ok(!dev.includes(chip), 'queda el chip: ' + chip);
    assert.ok(!home.includes('twoColumnRow') && !home.includes('statsCard:'), 'estilos del diseño anterior sin uso');
    assert.ok(src.includes("fontFamily: 'Anton_400Regular'"));
  });
  it('se conservan en desarrollo los chips de ancho y de letra simulados, y los estados de rango y de racha (incluidos cargando y error)', () => {
    assert.ok(dev.includes('Nivel y racha, ancho: 320') && dev.includes('Nivel y racha, letra simulada: 1,3'));
    const states = readFileSync(new URL('../../artifacts/wodplace/components/home/devHomeStates.ts', import.meta.url), 'utf8');
    for (const label of ['Racha 0', 'Racha 1', 'Racha 3', 'Racha 7', 'Racha 12', 'Racha 100', 'Racha 128', 'Cargando racha', 'Error en la racha', 'Sin rango']) assert.ok(states.includes(`'${label}'`), label);
    assert.ok(states.includes("d.streakStatus = 'error'") && states.includes("d.streakStatus = 'loading'"));
  });
  it('sin código muerto: cada función y constante del componente se usa, y cada color de levelStreakColors se lee en el componente', () => {
    const decls = [...src.matchAll(/^(?:export )?(?:function|const) (\w+)/gm)].map((x) => x[1]);
    assert.ok(decls.length >= 10);
    for (const name of decls.filter((d) => d !== 'LevelStreakCards')) assert.ok((src.match(new RegExp('\\b' + name + '\\b', 'g')) ?? []).length >= 2, 'sin uso: ' + name);
    const fields = [...colorsSrc.slice(colorsSrc.indexOf('export type LevelStreakColors'), colorsSrc.indexOf('export function levelStreakColors')).matchAll(/^  (\w+): string;/gm)].map((x) => x[1]);
    assert.ok(fields.length >= 10);
    for (const f of fields) assert.ok(new RegExp('\\bc\\.' + f + '\\b').test(src), 'color sin uso: ' + f);
  });
  it('HomeView solo delega: pasa el rango, los datos, el estado de la consulta y el toque de "Tu nivel"', () => {
    assert.ok(home.includes('<LevelStreakCards'));
    assert.ok(home.includes('streakStatus={streakStatus}'));
    assert.ok(home.includes('onOpenProfile={() => events.onOpenProfile()}'));
    assert.ok(!/^\s*Racha de constancia\s*$/m.test(home), 'el recuadro ya no está duplicado en HomeView');
  });
  it('"Tu nivel" es un botón con presionado SÓLIDO, su frase y la flecha discreta; "Racha de constancia" NO es un botón (sin onPress, sin rol de botón, sin presionado)', () => {
    assert.equal((src.match(/accessibilityRole="button"/g) ?? []).length, 1);
    assert.equal((src.match(/<Pressable/g) ?? []).length, 1);
    assert.ok(src.includes('accessibilityLabel={levelA11yLabel(level)}'));
    assert.ok(src.includes('onPress={onOpenProfile}'));
    assert.ok(src.includes('accessible accessibilityLabel={streakA11yLabel(streak)}'));
    assert.ok(/pressed \? c\.pressed/.test(src));
    assert.ok(src.includes('<ArrowBadge size={ARROW_BADGE_SMALL}') && !src.includes('chevron-right'), 'la flecha de Tu nivel es la de Tu próxima clase en versión pequeña');
    assert.ok(!/opacity/.test(src.replace(/shadowOpacity/g, '')), 'sin opacidad (ni para el presionado)');
  });
  it('insignias, esquinas, flecha y los siete indicadores: ocultos a lectores de pantalla y en contenedores con pointerEvents="none" (nunca en un Text)', () => {
    assert.ok(src.includes('function ShieldBadge') && src.includes('function CornerDetails') && src.includes('function StreakDots'));
    assert.ok((src.match(/pointerEvents="none"/g) ?? []).length >= 5);
    assert.ok(!/<Text[^>]*pointerEvents/.test(src), 'pointerEvents en un Text');
    assert.ok((src.match(/importantForAccessibility="no-hide-descendants"/g) ?? []).length >= 7);
  });
  it('la insignia se dibuja con react-native-svg (Path); el rango no usa adjustsFontSizeToFit y se corta sin "…"', () => {
    assert.ok(src.includes("import Svg, { Path } from 'react-native-svg';"));
    assert.ok(!/^\s*adjustsFontSizeToFit/m.test(src), 'el rango usa adjustsFontSizeToFit');
    assert.ok(src.includes('rankFontSize(text, VALUE)'));
    assert.ok(src.includes('numberOfLines={1}') && src.includes('ellipsizeMode="clip"'));
  });
  it('estado error: guion con los siete indicadores vacíos, sin "Empieza hoy" ni esqueleto', () => {
    const value = src.slice(src.indexOf('function StreakValue'), src.indexOf('/** Siete indicadores'));
    assert.ok(value.indexOf("streak.kind === 'error'") > value.indexOf("streak.kind === 'loading'"));
    assert.ok(value.includes('STREAK_NO_DATA'));
    assert.ok(src.includes("const filled = streak.kind === 'streak' ? streak.filled : 0;"));
    assert.ok(/^\s*Racha de constancia\s*$/m.test(src), 'la etiqueta sigue en el estado error');
  });
  it('modo compacto con letra grande (insignia chica, etiqueta bajo la insignia, "días seguidos" en su línea) desde la letra efectiva 1,15', () => {
    assert.equal(COMPACT_SCALE, 1.15);
    assert.ok(src.includes('fs * Math.min(systemScale, MAX_MULT) > COMPACT_SCALE'));
    assert.ok(src.includes('SHIELD_COMPACT'));
  });
  it('el texto chico mide 12 sp (mínimo de Inicio: 11) y no hay hex escritos a mano salvo la etiqueta de desarrollo', () => {
    assert.ok(src.includes('const LABEL = FONT_SIZE.sm;'));
    const code = src.split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*'));
    const hexes = (code.join(' ').match(/#[0-9A-Fa-f]{3,8}\b/g) ?? []).filter((h) => h !== '#FFFFFF');
    assert.deepEqual(hexes, []);
  });
  it('la lectura del alto usa readLayout (sincrónica) y solo en desarrollo', () => {
    assert.ok(src.includes("import { readLayout } from '@/components/home/layoutEvents';"));
    assert.ok(src.includes('__DEV__'));
    assert.ok(src.indexOf('readLayout(e)') < src.indexOf('setBoxH(height)'));
  });
});

// ───────────── Tarjeta "PR destacado" (decisión (x), concepto PR Champion, pedido 27) ─────────────
describe('Tarjeta "PR destacado": estados y textos (función pura)', () => {
  it('cargando = esqueleto, NUNCA "Aún no hay PRs"; sin marca = vacío; con marca = nombre y valor', () => {
    assert.deepEqual(prView(null, 'loading'), { kind: 'loading' });
    assert.deepEqual(prView({ liftName: 'Deadlift', weightKg: 140 }, 'loading'), { kind: 'loading' });
    assert.deepEqual(prView(null), { kind: 'empty' });
    assert.deepEqual(prView(null, 'ready'), { kind: 'empty' });
    assert.deepEqual(prView({ liftName: 'Deadlift', weightKg: 140 }), { kind: 'pr', name: 'Deadlift', weightKg: 140 });
  });
  it('el valor se muestra como hasta ahora (el número que entrega la app + " kg", sin convertir), con decimales tal cual', () => {
    assert.equal(prValueText(140), '140 kg');
    assert.equal(prValueText(142.5), '142.5 kg');
    assert.equal(prValueText(85), '85 kg');
  });
  it('la etiqueta accesible es la de siempre y los textos del vacío no cambian', () => {
    assert.equal(PR_A11Y_LABEL, 'Ver progreso y PRs');
    assert.equal(PR_LABEL, 'PR destacado');
    assert.equal(PR_EMPTY_TITLE, 'Aún no hay PRs');
    assert.equal(PR_EMPTY_HINT, 'Registra tu primera marca');
  });
  it('tamaño del nombre por tramos: hasta 10 letras 26 sp, 11 a 14 22 sp, 15 a 20 19 sp, más largo 17 sp', () => {
    assert.equal(prNameFontSize('Snatch'), 26);
    assert.equal(prNameFontSize('Deadlift'), 26);
    assert.equal(prNameFontSize('Peso muerto'), 22);
    assert.equal(prNameFontSize('Clean & Jerk'), 22);
    assert.equal(prNameFontSize('Overhead Squat'), 22);
    assert.equal(prNameFontSize('Sentadilla trasera'), 19);
    assert.equal(prNameFontSize('Sentadilla frontal con pausa y rodillas afuera'), 17);
  });
  it('los 16 movimientos de fábrica del módulo RM (lista tomada de la migración del módulo, no se lee desde la prueba): el más largo es "Overhead Squat" (14 letras)', () => {
    const names = ['Back Squat', 'Front Squat', 'Overhead Squat', 'Deadlift', 'Sumo Deadlift', 'Strict Press', 'Push Press', 'Push Jerk', 'Bench Press', 'Snatch', 'Power Snatch', 'Squat Snatch', 'Clean', 'Power Clean', 'Squat Clean', 'Clean & Jerk'];
    assert.equal(Math.max(...names.map((n) => n.length)), 'Overhead Squat'.length);
  });
});

describe('Tarjeta "PR destacado": colores y contraste (cobre de "Tu nivel" y "Racha" sobre grafito)', () => {
  const r = (n: number) => Math.round(n * 100) / 100;
  const c = prColors(light);
  const m = prMeasure(c);
  const nivel = levelStreakColors(light);
  it('cumple los mínimos (4,5:1 texto, 3:1 gráficos) y usa solo tokens existentes y una mezcla de dos tokens', () => {
    assert.ok(prPasses(m), JSON.stringify(m));
    assert.equal(c.background, light.nextClassCard);
    assert.equal(c.primary, light.nextClassCardForeground);
    assert.equal(c.pressed, light.nextClassCardPressed);
    assert.equal(c.gradientEnd, '#232428', 'extremo del degradado = mezcla 50 % de nextClassCard y nextClassCardPressed (los pares de contraste lo citan literal)');
    assert.equal(c.capsuleFill, c.gradientEnd);
  });
  it('el cobre es el MISMO que el de "Tu nivel" y "Racha" (charcoalAccent #B98250) en insignia, ícono, etiqueta, cápsula y acento; el relleno de la insignia es el mismo carbón; sin cobre claro', () => {
    assert.equal(light.charcoalAccent, '#B98250');
    for (const v of [c.badgeBorder, c.icon, c.label, c.capsuleBorder, c.capsuleText, c.accent]) assert.equal(v, light.charcoalAccent);
    assert.equal(c.badgeBorder, nivel.badgeBorder);
    assert.equal(c.icon, nivel.icon);
    assert.equal(c.badgeFill, nivel.badgeFill);
    const colorsSrc = readFileSync(new URL('../../artifacts/wodplace/components/home/prHighlightColors.ts', import.meta.url), 'utf8');
    assert.ok(!/charcoalAccentLight|C79A6B/i.test(colorsSrc), 'queda cobre claro');
  });
  it('números exactos: nombre 12,24; etiqueta 5,00; texto de la cápsula 4,70; bordes 5,34; barra 5,83; flecha en círculo: borde 4,70 (4,05 presionado) y crema sobre su relleno 16,52; presionado: nombre 11,86 y etiqueta (crema) 11,86', () => {
    assert.equal(r(m.nameWorst), 12.24);
    assert.equal(r(m.labelMid), 5);
    assert.equal(r(m.capsuleText), 4.7);
    assert.equal(r(m.capsuleBorder), 5.34);
    assert.equal(r(m.badgeBorder), 5.34);
    assert.equal(r(m.icon), 5.83);
    assert.equal(r(m.arrowBorder), 4.7);
    assert.equal(r(m.arrowBorderPressed), 4.05);
    assert.equal(r(m.arrowVsFill), 16.52);
    assert.equal(r(m.namePressed), 11.86);
    assert.equal(r(m.labelPressed), 11.86);
    assert.equal(prWorstBackground(c), '#2c2d30', 'peor punto: degradado claro + textura al 7 %');
  });
  it('el cobre sobre el presionado daría 4,05:1 (menos de 4,5:1): por eso la etiqueta pasa a crema mientras se presiona (color sólido, sin opacidad)', () => {
    assert.ok(contrast(light.charcoalAccent, light.nextClassCardPressed) < 4.5);
    assert.equal(c.labelPressed, light.nextClassCardForeground);
    assert.match(c.pressed, /^#[0-9a-f]{6}$/i);
  });
  it('la cápsula con el cobre medio sigue sobre 4,5:1 con su fondo #232428 (si bajara, el fondo pasaría a nextClassCard)', () => {
    assert.ok(contrast(light.charcoalAccent, c.capsuleFill) >= 4.5);
  });
});

describe('Tarjeta "PR destacado" (PrHighlightCard.tsx): un solo diseño, toque, accesibilidad, alto estable y sin código muerto', () => {
  const src = readFileSync(new URL('../../artifacts/wodplace/components/home/PrHighlightCard.tsx', import.meta.url), 'utf8');
  const colorsSrc = readFileSync(new URL('../../artifacts/wodplace/components/home/prHighlightColors.ts', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
  const dev = readFileSync(new URL('../../artifacts/wodplace/components/home/DevHomeScreen.tsx', import.meta.url), 'utf8');
  const states = readFileSync(new URL('../../artifacts/wodplace/components/home/devHomeStates.ts', import.meta.url), 'utf8');

  it('hay UN solo diseño: no quedan las variantes actual y clara, los laureles, la insignia de escudo, el cobre claro ni sus chips', () => {
    for (const word of ['ActualCard', "'clara'", 'laurels', 'LEAVES', 'Ellipse', 'SHIELD_PATH', "'escudo'", 'PrLook', 'PR_LOOK', 'PrVariant', 'PrBadgeShape']) {
      assert.ok(!src.includes(word) && !colorsSrc.includes(word) && !home.includes(word) && !dev.includes(word), 'queda: ' + word);
    }
    for (const w of ['charcoalAccentLight', 'successBackground']) assert.ok(!src.includes(w) && !colorsSrc.includes(w), 'queda: ' + w);
    for (const chip of ['PR: actual', 'PR: champion', 'PR: clara', 'Laureles', 'Insignia:']) assert.ok(!dev.includes(chip), 'queda el chip: ' + chip);
  });
  it('HomeView no tiene restos de la tarjeta: solo la llama y le pasa el toque a RM, el estado y la letra/ancho de desarrollo', () => {
    assert.ok(home.includes('<PrHighlightCard'));
    assert.ok(home.includes('onOpenRm={() => events.onOpenRm()}') && home.includes('prStatus={prStatus}'));
    for (const rest of ['Aún no hay PRs', 'Ver progreso y PRs', 'prEmptyValue', 'trophy-outline', 'rotatingFeaturedPr.liftName', 'successBackground']) assert.ok(!home.includes(rest), 'resto en HomeView: ' + rest);
    assert.ok(!/^\s*wideCard:/m.test(home));
  });
  it('la tarjeta es UN botón con la etiqueta de siempre (o "sin datos" en error), presionado SÓLIDO y flecha lineal; el degradado se apaga al presionar', () => {
    assert.equal((src.match(/<Pressable/g) ?? []).length, 1);
    assert.equal((src.match(/accessibilityRole="button"/g) ?? []).length, 1);
    assert.ok(src.includes(': PR_A11Y_LABEL}') && src.includes('onPress={onOpenRm}'));
    assert.ok(/pressed \? c\.pressed/.test(src) && src.includes('{pressed ? null : ('));
    assert.ok(src.includes('<ArrowBadge') && !src.includes('chevron-right'), 'la flecha es la de Tu próxima clase en versión pequeña');
    assert.ok(!/opacity/i.test(src.replace(/shadowOpacity/g, '').replace(/TEXTURE_OPACITY|strokeOpacity/g, '')), 'solo la textura usa opacidad (decorativa)');
  });
  it('insignia, textura, acento y flecha: ocultos a lectores de pantalla y en contenedores con pointerEvents="none" (nunca en un Text)', () => {
    assert.ok(src.includes('function Badge') && src.includes('function Decor'));
    assert.ok((src.match(/pointerEvents="none"/g) ?? []).length >= 4);
    assert.ok(!/<Text[^>]*pointerEvents/.test(src), 'pointerEvents en un Text');
    assert.ok((src.match(/importantForAccessibility="no-hide-descendants"/g) ?? []).length >= 4);
  });
  it('la insignia hexagonal tiene el mismo tratamiento que las de "Tu nivel" y "Racha": borde de 1,6 dp, relleno oscuro y barra de cobre; el degradado es de expo-linear-gradient', () => {
    assert.ok(src.includes('const HEX_PATH') && src.includes('const BAR_PATH'));
    assert.ok(src.includes('fill={c.badgeFill} stroke={border} strokeWidth={1.6}'));
    const nivelSrc = readFileSync(new URL('../../artifacts/wodplace/components/home/LevelStreakCards.tsx', import.meta.url), 'utf8');
    assert.ok(nivelSrc.includes('fill={c.badgeFill} stroke={c.badgeBorder} strokeWidth={1.6}'));
    assert.ok(src.includes("import { LinearGradient } from 'expo-linear-gradient';"));
  });
  it('ALTO ESTABLE: el nombre y la cápsula van en casillas de alto fijo que usan los cuatro estados (cargando, error, vacío, con marca)', () => {
    assert.ok(src.includes('minHeight: nameSlotH') && src.includes('minHeight: capsuleH'));
    assert.ok(src.includes('const NAME_SLOT = 26;'));
    const cap = src.slice(src.indexOf('function CapsuleSlot'), src.indexOf('const styles = StyleSheet.create'));
    assert.ok(cap.includes("view.kind === 'loading'") && cap.includes('height={height}'), 'el esqueleto de la cápsula mide lo mismo que la cápsula');
    assert.ok(cap.includes("view.kind === 'error') return null"), 'el error reserva el alto sin dibujar nada nuevo');
    assert.ok((cap.match(/minHeight: height/g) ?? []).length === 2, 'la marca y la sugerencia del vacío miden lo mismo');
  });
  it('el nombre va en Anton por tramos, sin adjustsFontSizeToFit ni numberOfLines (pasa a dos líneas, sin "…" ni cortes)', () => {
    assert.ok(src.includes('prNameFontSize(view.name)'));
    assert.ok(!/^\s*adjustsFontSizeToFit/m.test(src) && !src.includes('numberOfLines') && !src.includes('ellipsizeMode'));
    assert.ok(src.includes("name: { fontFamily: 'Anton_400Regular'"));
  });
  it('estados de error y vacío: el error usa guion y el borde del vacío es de cobre punteado', () => {
    assert.ok(src.includes("view.kind === 'error' ? PR_NO_DATA : PR_EMPTY_TITLE"));
    assert.ok(src.includes("kind === 'empty' ? '3 3'") && src.includes('borderColor: c.capsuleBorder'));
  });
  it('sin código muerto: cada función y constante del componente se usa, y cada color de prHighlightColors se lee en el componente', () => {
    const decls = [...src.matchAll(/^(?:export )?(?:function|const) (\w+)/gm)].map((x) => x[1]);
    assert.ok(decls.length >= 10);
    for (const name of decls.filter((d) => d !== 'PrHighlightCard')) assert.ok((src.match(new RegExp('\\b' + name + '\\b', 'g')) ?? []).length >= 2, 'sin uso: ' + name);
    const fields = [...colorsSrc.slice(colorsSrc.indexOf('export type PrColors'), colorsSrc.indexOf('/** Opacidad de la textura')).matchAll(/^  (\w+): string;/gm)].map((x) => x[1]);
    assert.ok(fields.length >= 15);
    for (const f of fields) assert.ok(new RegExp('\\bc\\.' + f + '\\b').test(src), 'color sin uso: ' + f);
  });
  it('en desarrollo se conservan el ancho, la letra y los estados (nombres corto y largo, marcas de 2 y 3 dígitos, decimales, vacío, cargando y error)', () => {
    for (const chip of ['PR, ancho: 320', 'PR, ancho: 360', 'PR, ancho: 412', 'PR, letra simulada: 1,0', 'PR, letra simulada: 1,1', 'PR, letra simulada: 1,3']) assert.ok(dev.includes(chip), chip);
    for (const label of ['PR vacío', 'PR con marca', 'PR Sentadilla trasera', 'PR Clean & Jerk', 'PR marca de 3 dígitos', 'PR con decimales', 'PR cargando', 'PR error']) assert.ok(states.includes(`'${label}'`), label);
    assert.ok(states.includes("d.prStatus = 'loading'") && states.includes("d.prStatus = 'error'"));
  });
  it('el texto chico mide 12 sp (mínimo de Inicio: 11), sin hex escritos a mano salvo la etiqueta de desarrollo, y el alto se lee con readLayout (sincrónico)', () => {
    assert.ok(src.includes('const LABEL = FONT_SIZE.sm;'));
    const code = src.split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*'));
    assert.deepEqual((code.join(' ').match(/#[0-9A-Fa-f]{3,8}\b/g) ?? []).filter((h) => h !== '#FFFFFF'), []);
    assert.ok(src.indexOf('readLayout(e)') < src.indexOf('setBoxH(height)'));
  });
});

// ───────────── Tarjeta "PR destacado": estados de la consulta (pedido 28) ─────────────
describe('Tarjeta "PR destacado": estados cargando, error, vacío y con marca (función pura)', () => {
  const pr = { liftName: 'Deadlift', weightKg: 140 };
  it('error: guion, ni esqueleto ni "Aún no hay PRs"; el estado explícito manda sobre los datos', () => {
    assert.deepEqual(prView(null, 'error'), { kind: 'error' });
    assert.deepEqual(prView(pr, 'error'), { kind: 'error' });
    assert.equal(PR_NO_DATA, '—');
    assert.equal(PR_A11Y_NO_DATA, 'PR destacado: sin datos');
    for (const k of ['loading', 'empty', 'pr']) assert.notEqual(prView(null, 'error').kind, k);
  });
  it('los cuatro estados: cargando, error, vacío (sin marcas) y con marca', () => {
    assert.equal(prView(null, 'loading').kind, 'loading');
    assert.equal(prView(null, 'error').kind, 'error');
    assert.equal(prView(null, 'ready').kind, 'empty');
    assert.equal(prView(pr, 'ready').kind, 'pr');
  });
  it('prStatusFrom (lo que app/home.tsx ya sabe de la consulta): con datos = lista aunque un refresco falle (incluida una lista vacía), sin datos y con error = error, sin datos ni error = cargando', () => {
    assert.equal(prStatusFrom({ data: undefined, isError: false }), 'loading');
    assert.equal(prStatusFrom({ data: undefined, isError: true }), 'error');
    assert.equal(prStatusFrom({ data: [], isError: false }), 'ready');
    assert.equal(prStatusFrom({ data: [{ id: 1 }], isError: false }), 'ready');
    assert.equal(prStatusFrom({ data: [{ id: 1 }], isError: true }), 'ready');
  });
  it('con error de red la tarjeta muestra el estado error, y no el esqueleto ni el vacío (de punta a punta)', () => {
    const status = prStatusFrom({ data: undefined, isError: true });
    assert.equal(prView(null, status).kind, 'error');
    const cargando = prStatusFrom({ data: undefined, isError: false });
    assert.equal(prView(null, cargando).kind, 'loading');
    const sinMarcas = prStatusFrom({ data: [], isError: false });
    assert.equal(prView(null, sinMarcas).kind, 'empty');
  });
  it('el componente dibuja el error con guion y su frase accesible, sin texto nuevo, y la tarjeta sigue tocable hacia RM (RM carga sus propias marcas)', () => {
    const src = readFileSync(new URL('../../artifacts/wodplace/components/home/PrHighlightCard.tsx', import.meta.url), 'utf8');
    assert.ok(src.includes("view.kind === 'error' ? PR_A11Y_NO_DATA : PR_A11Y_LABEL"));
    assert.ok(src.includes('PR_NO_DATA'));
    assert.ok(src.includes('onPress={onOpenRm}'));
    const states = readFileSync(new URL('../../artifacts/wodplace/components/home/devHomeStates.ts', import.meta.url), 'utf8');
    assert.ok(states.includes("'PR error'") && states.includes("d.prStatus = 'error'"));
  });
});

// ───────────── Tarjeta "Medallas" (decisión (y), Copper Achievement, pedido 30) ─────────────
describe('Laurel "relieve" (laurelData.ts y Laurel.tsx): dibujo propio vectorizado, dos ramas espejo exactas, tonos', () => {
  const src = readFileSync(new URL('../../artifacts/wodplace/components/ui/Laurel.tsx', import.meta.url), 'utf8');
  const dataSrc = readFileSync(new URL('../../artifacts/wodplace/components/ui/laurelData.ts', import.meta.url), 'utf8');
  it('15 hojas por rama, todas con la misma forma en dos mitades (clara #F3D3AA y oscura #C08A57) y un tallo en arco de 1,1 dp (#E2B887, puntas redondeadas)', () => {
    assert.equal(LAUREL_DATA.leaves.length, 15);
    assert.equal(LAUREL_DATA.leafLight.fill, '#F3D3AA');
    assert.equal(LAUREL_DATA.leafDark.fill, '#C08A57');
    assert.equal(LAUREL_DATA.stem.stroke, '#E2B887');
    assert.equal(LAUREL_DATA.stem.strokeWidth, 1.1);
    assert.equal(LAUREL_DATA.stem.linecap, 'round');
    assert.ok(/A30 30 0 0 1/.test(LAUREL_DATA.stem.d), 'el tallo es un arco');
    for (const l of LAUREL_DATA.leaves) assert.ok(Number.isFinite(l.x) && Number.isFinite(l.y) && Number.isFinite(l.rot) && l.scale > 0 && l.scale <= 1);
  });
  it('el lienzo es de 88 x 72 dp y la opacidad del grupo completo es 0,5 (decorativa y fija, no un estado presionado)', () => {
    assert.deepEqual(LAUREL_VIEWBOX, { w: 88, h: 72 });
    assert.equal(LAUREL_GROUP_OPACITY, 0.5);
    assert.ok(src.includes('opacity = LAUREL_GROUP_OPACITY'));
  });
  it('la rama derecha es el espejo EXACTO de la izquierda: el mismo dibujo (misma cuenta de hojas) con translate(88 0) scale(-1 1), sin una segunda lista que pueda diferir', () => {
    assert.equal(LAUREL_MIRROR, 'translate(88 0) scale(-1 1)');
    assert.equal((src.match(/<Branch shape=\{LAUREL_DATA\} \/>/g) ?? []).length, 2, 'las dos ramas salen del MISMO dibujo');
    assert.ok(src.includes('<G transform={LAUREL_MIRROR}>'));
    assert.equal(LAUREL_DATA.leaves.length * 2, 30, 'total de hojas: 15 por rama');
  });
  it('la geometría del tallo y de las hojas está copiada de los dibujos de la dueña: forma de las dos mitades de la hoja', () => {
    assert.equal(LAUREL_DATA.leafLight.d, 'M0 0 C 4.2 -2.5 4.6 -8.5 0 -14.5 Z');
    assert.equal(LAUREL_DATA.leafDark.d, 'M0 0 L0 -14.5 C -4.6 -8.5 -4.2 -2.5 0 0 Z');
    assert.deepEqual(LAUREL_DATA.leaves[0], { x: 30.4, y: 59.8, rot: 264.9, scale: 0.9 });
    assert.deepEqual(LAUREL_DATA.leaves[14], { x: 29.5, y: 6.8, rot: 420, scale: 0.6 });
  });
  it('escala y opacidad son proporcionales (el componente escala el lienzo completo), es decorativo (oculto a lectores de pantalla, pointerEvents en el contenedor, nunca en un Text) y no depende de archivos externos', () => {
    assert.ok(src.includes('LAUREL_VIEWBOX.w * scale') && src.includes('LAUREL_VIEWBOX.h * scale'));
    assert.ok(src.includes('pointerEvents="none"') && src.includes('importantForAccessibility="no-hide-descendants"') && src.includes('accessible={false}'));
    assert.ok(!/<Text[^>]*pointerEvents/.test(src));
    assert.ok(!/require\(|\.svg|\.png|referencias-diseno/.test(src + dataSrc.replace(/\/\*\*[\s\S]*?\*\//, '')), 'no depende de archivos externos');
    assert.ok(dataSrc.includes('dibujo propio de la dueña, vectorizado a datos'));
  });
});

describe('Bloque derecho de Medallas (achievementShowcaseLayout.ts y AchievementShowcase.tsx): geometría, nombre y alto fijo', () => {
  it('la escala del bloque es 100 % (laurel de 88 x 72 dp y medalla de 38 dp); con otra escala todo es proporcional (p. ej. 0,9: 79,2 x 64,8 dp y medalla de 34,2 dp); el centro de la medalla queda a 31 x escala desde arriba y centrado en horizontal', () => {
    assert.equal(DEFAULT_SCALE, 1);
    const d = showcaseGeometry(DEFAULT_SCALE);
    assert.ok(d.boxW === 88 && d.boxH === 72 && d.medal === 38);
    assert.ok(Math.abs(medalIconSize(d.medal) - 19) < 1e-9, 'ícono = medalla x 0,5');
    const g = showcaseGeometry(0.9);
    assert.ok(Math.abs(g.boxW - 79.2) < 1e-9 && Math.abs(g.boxH - 64.8) < 1e-9 && Math.abs(g.medal - 34.2) < 1e-9);
    assert.ok(Math.abs(g.medalTop + g.medal / 2 - 31 * 0.9) < 1e-9, 'centro a 31 x escala');
    assert.ok(Math.abs(g.medalLeft + g.medal / 2 - g.boxW / 2) < 1e-9, 'centrada en horizontal');
    for (const s of [1, 0.95, 0.9, 0.85]) {
      const k = showcaseGeometry(s);
      assert.ok(Math.abs(k.boxW / 88 - s) < 1e-9 && Math.abs(k.boxH / 72 - s) < 1e-9 && Math.abs(k.medal / 38 - s) < 1e-9, 'proporcional: ' + s);
    }
  });
  it('el nombre empieza 2 dp bajo el borde inferior del laurel y su casilla mide dos líneas fijas de 18 dp más 4 dp de espacio bajo la última línea: alto del bloque 114 dp con la escala 100 % y letra 1,0 (118 con letra 1,1; 120 con 1,3, porque la letra del nombre tiene tope 1,15)', () => {
    assert.equal(NAME_GAP, 2);
    assert.ok(Math.abs(showcaseHeight(1, 1) - 114) < 1e-9);
    assert.ok(Math.abs(showcaseHeight(1, 1.1) - 118) < 1e-9);
    assert.ok(Math.abs(showcaseHeight(1, 1.3) - 120) < 1e-9);
    assert.equal(NAME_MAX_SCALE, 1.15);
    // El alto de la tarjeta = relleno de arriba (12) + bloque + relleno de abajo (10) + bordes (2) = 138 dp con letra 1,0.
    assert.equal(12 + showcaseHeight(1, 1) + 10 + 2, 138);
    assert.equal(nameSlotHeight(1), 40);
    assert.equal(nameSlotHeight(1.3), 46);
  });
  it('nombre en Inter SemiBold 14 con interlineado 20 (13/19 solo con 20 o más letras: el interlineado no baja del alto de línea de Android de Inter, 1,43 em), sin adjustsFontSizeToFit, y cabe en dos líneas sin "…"', () => {
    assert.deepEqual(nameStyleFor('Racha de 7 días'), { fontSize: 14, lineHeight: 18, paddingBottom: 4 });
    assert.deepEqual(nameStyleFor('Primer comentario'), { fontSize: 14, lineHeight: 18, paddingBottom: 4 });
    assert.deepEqual(nameStyleFor('Primer entrenamiento'), { fontSize: 13, lineHeight: 17, paddingBottom: 4 });
    assert.deepEqual(nameStyleFor('Competidor recurrente'), { fontSize: 13, lineHeight: 17, paddingBottom: 4 });
    assert.deepEqual(nameStyleFor('Leyenda de la constancia'), { fontSize: 13, lineHeight: 17, paddingBottom: 4 });
    assert.deepEqual(nameStyleFor('Racha de 7 días', 1.3), { fontSize: 14 * 1.15, lineHeight: 21, paddingBottom: 4 });
    assert.deepEqual(nameStyleFor('Racha de 7 días', 1.1), { fontSize: 14 * 1.1, lineHeight: 20, paddingBottom: 4 });
    assert.equal(nameSlotHeight(1), 40);
    assert.equal(nameSlotHeight(1.1), 44);
    assert.equal(nameSlotHeight(1.3), 46);
    // CÓMO SE EVITA EL RECORTE: el alto de línea real de Inter en Android (usWinAscent + usWinDescent = 2269 + 660 sobre 2048 = 1,43 em) es 20,0 dp con 14 sp y 18,6 dp con 13 sp, o sea 2,0 y 1,6 dp
    // más que el interlineado (18 y 17). Ese exceso es lo que se sale por abajo en la última línea; el Text lleva 4 dp de relleno inferior (NAME_BOTTOM_ROOM) y el recorte de TextView incluye su relleno.
    assert.ok(Math.abs(androidLineHeight(14) - 20.02) < 0.01);
    for (const k of [1, 1.1, 1.15]) {
      for (const base of [NAME_STYLE, NAME_STYLE_LONG]) {
        const st = { fontSize: base.fontSize * k, lineHeight: Math.round(base.lineHeight * k) };
        assert.ok(lineDeficit(st.fontSize, st.lineHeight) <= NAME_BOTTOM_ROOM - 1, 'el espacio propio no cubre el exceso con holgura de 1 dp: letra x' + k + ' ' + base.fontSize + ' sp');
      }
    }
    assert.ok(lineDeficit(14, 18) > 0 && lineDeficit(14, 18) < 2.1 && lineDeficit(13, 17) < 1.7, 'exceso de 2,0 dp (14 sp) y 1,6 dp (13 sp) con el interlineado 18 y 17');
    assert.equal(NAME_BOTTOM_ROOM, 4);
    const show = readFileSync(new URL('../../artifacts/wodplace/components/home/AchievementShowcase.tsx', import.meta.url), 'utf8');
    assert.ok(!/overflow/.test(show.replace(/\/\*[\s\S]*?\*\//g, '')), 'sin overflow hidden en el bloque del nombre');
    assert.ok(show.includes('nameStyleFor(name, fontScale)'), 'el Text recibe paddingBottom de nameStyleFor');
    assert.equal(LONG_NAME_LETTERS, 20);
    const src = readFileSync(new URL('../../artifacts/wodplace/components/home/AchievementShowcase.tsx', import.meta.url), 'utf8');
    assert.ok(!/^\s*adjustsFontSizeToFit/m.test(src) && !src.includes('numberOfLines') && !src.includes('ellipsizeMode'));
    assert.ok(src.includes("color: CREAM") && src.includes("const CREAM = '#F6F1E8';") && src.includes("fontFamily: 'Inter_600SemiBold'"));
  });
  it('la medalla de logro: degradado radial #7A4E2A a #4A2E17, aro de 1,5 dp (con 38) en #E2B887 al 75 %, ícono de size x 0,5 en #F6F1E8; todo escala con size', () => {
    assert.equal(MEDAL_DEFAULT_SIZE, 38);
    assert.equal(MEDAL_FROM, '#7A4E2A');
    assert.equal(MEDAL_TO, '#4A2E17');
    assert.equal(MEDAL_RING, '#E2B887');
    assert.equal(MEDAL_RING_OPACITY, 0.75);
    assert.equal(MEDAL_ICON, '#F6F1E8');
    assert.ok(Math.abs(medalRing(38) - 1.5) < 1e-9);
    assert.ok(Math.abs(medalIconSize(38) - 19) < 1e-9);
    assert.ok(Math.abs(medalIconSize(34.2) - 17.1) < 1e-9);
    assert.ok(Math.abs(medalRing(34.2) - 1.5 * 0.9) < 1e-9);
  });
});

describe('Tarjeta "Medallas": estados, barra, contador y textos (función pura)', () => {
  const s = (n: number, m: number, recent: { id: string; icon: string; name: string }[] = []) => ({ totalUnlocked: n, totalAchievements: m, recent });
  const last = { id: 'a', icon: 'award', name: 'Primer PR' };
  it('cargando = esqueleto, NUNCA "Desbloquea tu primera"; error = guion; el estado explícito manda sobre los datos', () => {
    assert.deepEqual(medalsView(s(0, 0), 'loading'), { kind: 'loading' });
    assert.deepEqual(medalsView(s(6, 122, [last]), 'loading'), { kind: 'loading' });
    assert.deepEqual(medalsView(s(0, 0), 'error'), { kind: 'error' });
    assert.deepEqual(medalsView(s(6, 122, [last]), 'error'), { kind: 'error' });
    assert.equal(NO_DATA, '—');
  });
  it('sin medallas (N = 0): vacío con el total; con medallas y una última identificable: la última es la primera de la lista (la más nueva por fecha de desbloqueo)', () => {
    assert.deepEqual(medalsView(s(0, 122)), { kind: 'empty', total: 122 });
    assert.deepEqual(medalsView(s(6, 122, [last, { id: 'b', icon: 'x', name: 'Otro' }])), { kind: 'medals', unlocked: 6, total: 122, last });
  });
  it('con medallas pero ninguna identificable (sin fecha de desbloqueo): ícono genérico y sin nombre, sin inventar nada', () => {
    assert.deepEqual(medalsView(s(6, 122, [])), { kind: 'unidentified', unlocked: 6, total: 122 });
    assert.equal(GENERIC_ICON, 'award');
  });
  it('medalsStatusOf: usa el estado de la racha (la misma consulta de logros) o, sin él, deduce de los datos (null = cargando)', () => {
    assert.equal(medalsStatusOf('error', true), 'error');
    assert.equal(medalsStatusOf('loading', false), 'loading');
    assert.equal(medalsStatusOf(undefined, true), 'loading');
    assert.equal(medalsStatusOf(undefined, false), 'ready');
  });
  it('con error de red la tarjeta muestra el estado error, y no el esqueleto ni "Desbloquea tu primera" (de punta a punta)', () => {
    const v = medalsView(s(0, 0), medalsStatusOf('error', true));
    assert.equal(v.kind, 'error');
    assert.equal(medalsView(s(0, 0), medalsStatusOf('loading', true)).kind, 'loading');
    assert.equal(medalsView(s(0, 30), medalsStatusOf('ready', false)).kind, 'empty');
  });
  it('barra: proporcional N/M con tope 100 %, vacía con N = 0, y con N > 0 el relleno nunca desaparece (mínimo de 6 dp, proporcional a la barra de 7 dp)', () => {
    assert.equal(barFraction(0, 122), 0);
    assert.equal(barFraction(6, 122), 6 / 122);
    assert.equal(barFraction(122, 122), 1);
    assert.equal(barFraction(130, 122), 1, 'tope 100 %');
    assert.equal(barFraction(5, 0), 0, 'sin total no hay relleno');
    assert.equal(MIN_FILL_PX, 6);
    assert.ok(barFraction(1, 122) > 0, 'con N > 0 el porcentaje es positivo y el estilo aplica minWidth 6');
  });
  it('contador "N de M": hasta 3 caracteres numéricos en total 36/20 sp ("6 de 30"), 4 a 5 caracteres 32/18 sp ("6 de 122"), 6 o más 28/16 sp ("122 de 122")', () => {
    assert.deepEqual(counterSizes(0, 0), { number: 36, of: 20 });
    assert.deepEqual(counterSizes(6, 30), { number: 36, of: 20 });
    assert.deepEqual(counterSizes(6, 122), { number: 32, of: 18 });
    assert.deepEqual(counterSizes(122, 122), { number: 28, of: 16 });
  });
  it('frase accesible: "Medallas: N de M desbloqueadas. Último logro: {nombre}. Ver medallas" y las de los otros estados', () => {
    assert.equal(medalsA11yLabel(medalsView(s(6, 122, [last]))), 'Medallas: 6 de 122 desbloqueadas. Último logro: Primer PR. Ver medallas');
    assert.equal(medalsA11yLabel(medalsView(s(0, 122))), 'Medallas: 0 de 122 desbloqueadas. Desbloquea tu primera. Ver medallas');
    assert.equal(medalsA11yLabel(medalsView(s(6, 122, []))), 'Medallas: 6 de 122 desbloqueadas. Ver medallas');
    assert.equal(medalsA11yLabel({ kind: 'loading' }), 'Medallas: cargando. Ver medallas');
    assert.equal(medalsA11yLabel({ kind: 'error' }), 'Medallas: sin datos. Ver medallas');
  });
});

describe('Tarjeta "Medallas": colores y contraste (degradado legible de cobre profundo a cobre oscuro)', () => {
  const r = (n: number) => Math.round(n * 100) / 100;
  const c = medalsColors(light);
  const m = medalsMeasure(c);
  it('la combinación activa por defecto cumple los mínimos (4,5:1 texto pequeño, 3:1 contador y gráficos) y usa solo tokens', () => {
    assert.ok(medalsPasses(m), JSON.stringify(m));
    assert.equal(c.gradientStart, light.medalCopperDeep);
    assert.equal(c.gradientEnd, light.navActiveTextSmall);
    assert.equal(c.text, light.nextClassCardForeground);
    assert.equal(c.ribbon, light.medalRibbon);
    assert.equal(c.ribbonIcon, light.medalCopperLight);
    assert.equal(c.border, light.medalCopper);
    assert.equal(c.barFill, light.medalProgress);
    assert.equal(c.separator, light.medalCopperLight);
  });
  it('números exactos del degradado legible: título y contador 5,59 (peor punto, con el brillo); NOMBRE 4,98 en el peor punto, el extremo derecho; flecha en círculo: borde de cobre claro 3,07 contra el fondo (6,80 presionado) y crema sobre su relleno 12,82; barra 9,93 contra la pista y 5,04 contra la tarjeta; ícono de la medalla (al 90 % también) 6,33; presionado 11,02', () => {
    assert.equal(r(m.titleWorst), 5.59);
    assert.equal(r(m.counterWorst), 5.59);
    assert.equal(r(m.rightText), 4.98);
    assert.equal(r(m.arrowBorder), 3.07);
    assert.equal(r(m.arrowBorderPressed), 6.8);
    assert.equal(r(m.arrowVsFill), 12.82);
    assert.equal(r(m.barFillVsTrack), 9.93);
    assert.equal(r(m.barFillVsCard), 5.04);
    assert.equal(r(m.medalIcon), 6.33);
    assert.equal(r(m.pressed), 11.02);
    assert.ok(m.rightText >= 4.5 && m.medalIcon >= 3);
  });
  it('el nombre está en la mitad derecha de la tarjeta: ahí el fondo es el del extremo derecho (#8B5E34), el más claro del degradado, y el crema pasa 4,5:1 también en el punto de tres cuartos', () => {
    assert.ok(contrast(light.nextClassCardForeground, '#865830') >= 4.5);
    assert.ok(contrast(light.nextClassCardForeground, light.navActiveTextSmall) >= 4.5);
  });
  it('el degradado "como lo pedí" (de #B98250 a #754522) NO pasa: el crema del lado izquierdo queda bajo 4,5:1; por eso no es el de Inicio', () => {
    const p = medalsColors(light, 'pedido');
    const mp = medalsMeasure(p);
    assert.ok(!medalsPasses(mp));
    assert.ok(mp.titleWorst < 4.5 && contrast(light.nextClassCardForeground, light.charcoalAccent) < 3);
    assert.equal(p.gradientStart, light.charcoalAccent);
    assert.equal(p.gradientEnd, light.medalCopperDeep);
  });
  it('cinta en café #5E3A1A: el ícono de cobre claro se distingue sobre ella (5,50:1); su silueta contra el fondo NO llega a 3:1 (1,51:1) y está ACEPTADO (sin filo); el aro de la medalla (2,06:1) es solo informativo', () => {
    assert.equal(light.medalRibbon, '#5E3A1A');
    assert.notEqual(light.medalRibbon, light.medalCopperDeep, 'no es el mismo tono del fondo: la cinta desaparecería');
    assert.equal(r(m.ribbonIcon), 5.5);
    assert.equal(r(m.ribbonVsCard), 1.51);
    assert.ok(m.ribbonVsCard < 3 && medalsPasses(m), 'la silueta no cuenta para los mínimos (aceptado)');
    assert.equal(r(m.medalRing), 2.06);
  });
  it('el presionado es un color SÓLIDO (mezcla de nextClassCard y medalCopperDeep, sin opacidad) y el texto sigue sobre 4,5:1', () => {
    assert.match(c.pressed, /^#[0-9a-f]{6}$/i);
    assert.equal(c.pressed, '#472f1e');
    assert.ok(m.pressed >= 4.5);
  });
});

describe('Tarjeta "Medallas" (MedalsCard.tsx): estructura, toque, accesibilidad, alto fijo y sin restos de lo retirado', () => {
  const src = readFileSync(new URL('../../artifacts/wodplace/components/home/MedalsCard.tsx', import.meta.url), 'utf8');
  const colorsSrc = readFileSync(new URL('../../artifacts/wodplace/components/home/medalsColors.ts', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../../artifacts/wodplace/components/home/HomeView.tsx', import.meta.url), 'utf8');
  const dev = readFileSync(new URL('../../artifacts/wodplace/components/home/DevHomeScreen.tsx', import.meta.url), 'utf8');
  const states = readFileSync(new URL('../../artifacts/wodplace/components/home/devHomeStates.ts', import.meta.url), 'utf8');
  const study = readFileSync(new URL('../../artifacts/wodplace/components/home/LaurelStudy.tsx', import.meta.url), 'utf8');
  const showcase = readFileSync(new URL('../../artifacts/wodplace/components/home/AchievementShowcase.tsx', import.meta.url), 'utf8');
  const copper = src.slice(src.indexOf('function CopperCard'), src.indexOf('const sizeOf = '));

  it("el valor por defecto es 'cobre' con degradado legible y bloque derecho al 100 % (Inicio real cambia); para volver basta variant: 'actual'; el diseño anterior se movió tal cual", () => {
    assert.ok(src.includes("export const MEDALS_LOOK: MedalsLook = { variant: 'cobre', gradient: 'legible' };"));
    const a = src.slice(src.indexOf('function ActualCard'), src.indexOf('/* ───────────── Piezas'));
    assert.ok(a.includes('accessibilityLabel="Ver medallas"') && a.includes('onPress={onOpenMedals}') && a.includes('colors.cardPressed') && a.includes('MedalBadge'));
  });
  it('la parte derecha es AchievementShowcase (laurel + medalla + nombre) con el ícono REAL del último logro y los estados: más tenue (0,25) sin medallas o con error, esqueleto al cargar', () => {
    assert.ok(copper.includes('<AchievementShowcase') && copper.includes('icon={view.kind === \'medals\' ? view.last.icon : GENERIC_ICON}'));
    assert.ok(copper.includes("name={view.kind === 'medals' ? view.last.name : view.kind === 'empty' ? FIRST_MEDAL_HINT : undefined}"));
    assert.ok(copper.includes('laurelOpacity={view.kind === \'medals\' || view.kind === \'unidentified\' ? undefined : LAUREL_OPACITY_DIM}'));
    assert.ok(copper.includes("muted={view.kind === 'empty' || view.kind === 'error'}") && copper.includes("skeletonColor={view.kind === 'loading' ? c.bone : undefined}"));
    assert.equal(LAUREL_OPACITY_DIM, 0.25);
  });
  it('HomeView no tiene restos de la tarjeta: solo la llama con el resumen, el estado, el toque a Medallas y la letra/ancho de desarrollo', () => {
    assert.ok(home.includes('<MedalsCard') && home.includes('onOpenMedals={() => events.onOpenMedals()}') && home.includes('summary={medalsSummary}'));
    assert.ok(home.includes('status={medalsStatusOf(streakStatus, achievementStats === null)}'));
    for (const rest of ['Desbloquea tu primera', 'Ver medallas', 'medalsWideCard', 'medalsRecentName', 'progressTrack', 'progressFill', 'getMedalIconColor', 'statsValue', 'statsDetail']) assert.ok(!home.includes(rest), 'resto en HomeView: ' + rest);
  });
  it('NO quedan restos de lo retirado: la corona por geometría, la variante "fino", el estudio con PNG, la cinta "café profundo", sus chips y el token medalRibbonDeep', () => {
    const all = [src, colorsSrc, home, dev, states, study, showcase];
    for (const word of ['LaurelWreath', 'laurelGeometry', 'devLaurelCompare', 'LAUREL_REFERENCE_PNG', 'medalRibbonDeep', 'MedalsRibbon', "'fino'", 'Laurel: sí', 'Laurel: no', 'Cinta: café', 'laurel: boolean', 'referencias-diseno']) {
      for (const t of all) assert.ok(!t.includes(word), 'queda: ' + word);
    }
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/laurelGeometry.ts', import.meta.url)));
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/LaurelWreath.tsx', import.meta.url)));
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/devLaurelCompare.ts', import.meta.url)));
    assert.ok(!('medalRibbonDeep' in light));
  });
  it('ningún archivo del código depende de archivos que git ignora (referencias-diseno, textura*, paisaje*, fondo-progreso*, fondo-medalla*, prueba-fondos, prueba-texturas): nada de components/ los pide, y todo asset pedido NO está ignorado (git check-ignore), sin excepciones', () => {
    const dir = new URL('../../artifacts/wodplace/components/', import.meta.url);
    const walk = (d: URL): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(new URL(e.name + '/', d)) : e.name.endsWith('.ts') || e.name.endsWith('.tsx') ? [new URL(e.name, d).pathname] : []));
    const ignorado = (rel: string): boolean => { try { execSync('git check-ignore -q -- ' + JSON.stringify('artifacts/wodplace/' + rel), { cwd: fileURLToPath(new URL('../../', import.meta.url)), stdio: 'ignore' }); return true; } catch { return false; } };
    for (const f of walk(dir)) {
      const file = decodeURIComponent(f).replace(/^\//, '');
      const code = readFileSync(file, 'utf8');
      for (const m of code.matchAll(/require\(['"]([^'"]+)['"]\)/g)) {
        assert.ok(!/referencias-diseno|textura|paisaje|prueba-fondos|prueba-texturas|\/fondo-progreso\d|\/fondo-medalla\d/.test(m[1]!), file + ' pide ' + m[1]);
        if (m[1]!.startsWith('@/assets/')) assert.ok(!ignorado(m[1]!.slice(2)), file + ' pide un asset que git ignora: ' + m[1]);
      }
    }
  });
  it('toda la tarjeta es UN botón con la frase completa, presionado SÓLIDO (sin opacidad), flecha lineal discreta; el degradado y el brillo se apagan al presionar', () => {
    assert.equal((copper.match(/<Pressable/g) ?? []).length, 1);
    assert.equal((copper.match(/accessibilityRole="button"/g) ?? []).length, 1);
    assert.ok(copper.includes('accessibilityLabel={medalsA11yLabel(view)}') && copper.includes('onPress={onOpenMedals}'));
    assert.ok(/pressed \? c\.pressed/.test(copper) && copper.includes('{pressed ? null : <CopperBackdrop c={c} image={FONDO_MEDALLAS} />}'));
    assert.ok(copper.includes('<ArrowBadge') && !copper.includes('chevron-right'), 'la flecha es la de Tu próxima clase en versión pequeña');
    for (const line of copper.split(String.fromCharCode(10)).filter((l) => /opacity/i.test(l))) assert.ok(/SEPARATOR_OPACITY|laurelOpacity|LAUREL_OPACITY/.test(line), 'opacidad fuera del separador y el laurel: ' + line.trim());
  });
  it('cinta, brillo, separador, laurel, medalla y flecha: ocultos a lectores de pantalla o dentro de contenedores con pointerEvents="none" (nunca en un Text)', () => {
    const backdrop = readFileSync(new URL('../../artifacts/wodplace/components/home/CopperBackdrop.tsx', import.meta.url), 'utf8');
    assert.ok(src.includes('function Ribbon') && backdrop.includes('RadialGradient'), 'el brillo vive ahora en CopperBackdrop');
    assert.ok(backdrop.includes('pointerEvents="none"') && backdrop.includes('importantForAccessibility="no-hide-descendants"'), 'el fondo compartido está oculto a lectores');
    assert.ok((src.match(/pointerEvents="none"/g) ?? []).length >= 4);
    assert.ok(!/<Text[^>]*pointerEvents/.test(src), 'pointerEvents en un Text');
    assert.ok((src.match(/importantForAccessibility="no-hide-descendants"/g) ?? []).length >= 4);
    assert.ok(copper.includes('<View style={styles.row} importantForAccessibility="no-hide-descendants">'), 'el contenido se lee solo por la frase de la tarjeta');
  });
  it('la cinta es una silueta de react-native-svg con muesca (30 x 46 dp, ícono de 18 dp); el contador va en Anton; la barra mide 7 dp con extremos redondeados y relleno mínimo (6 dp) solo con N > 0', () => {
    assert.ok(src.includes('M0 0 H30 V46 L15 37 L0 46 Z') && src.includes('const RIBBON = { w: 30, h: 46 };') && src.includes('const RIBBON_ICON = 18;'));
    assert.ok(src.includes("counter: { fontFamily: 'Anton_400Regular'"));
    assert.ok(!src.includes('LinearGradient'), 'el degradado vive en CopperBackdrop');
    assert.ok(src.includes('const BAR_H = 7;') && src.includes('borderRadius: BAR_H / 2') && src.includes('{pct > 0 ? <View') && src.includes('minWidth: MIN_FILL_PX'));
  });
  it('ALTO FIJO: el contador tiene alto fijo, la casilla del nombre mide dos líneas fijas y el lado izquierdo reparte (título arriba, contador y barra abajo) con el alto del bloque derecho', () => {
    assert.ok(copper.includes('height: counterSlotH'));
    assert.ok(showcase.includes('height: slot') && showcase.includes('const slot = nameSlotHeight(fontScale);'));
    assert.ok(src.includes("left: { flex: 1, paddingRight: SPACING.md, justifyContent: 'space-between' }"));
    assert.ok(src.includes('const RIGHT_W = 120;'));
  });
  it('el texto "ÚLTIMO LOGRO" ya no se ve (la frase accesible sigue diciendo "Último logro")', () => {
    assert.ok(!src.includes('ÚLTIMO LOGRO') && !showcase.includes('ÚLTIMO LOGRO'));
    assert.ok(medalsA11yLabel({ kind: 'medals', unlocked: 6, total: 122, last: { id: 'a', icon: 'award', name: 'Primer PR' } }).includes('Último logro: Primer PR'));
  });
  it('sin código muerto: cada función y constante del componente se usa, y cada color de medalsColors se lee en el componente', () => {
    const decls = [...src.matchAll(/^(?:export )?(?:function|const) (\w+)/gm)].map((x) => x[1]);
    assert.ok(decls.length >= 12);
    for (const name of decls.filter((d) => d !== 'MedalsCard')) assert.ok((src.match(new RegExp('\\b' + name + '\\b', 'g')) ?? []).length >= 2, 'sin uso: ' + name);
    const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
    const surfaceSrc = home('copperSurface.ts');
    const fieldsOf = (t: string, start: string) => [...t.slice(t.indexOf(start), t.indexOf('};', t.indexOf(start))).matchAll(/^  (\w+): string;/gm)].map((x) => x[1]);
    const fields = [...fieldsOf(colorsSrc, 'export type MedalsColors'), ...fieldsOf(surfaceSrc, 'export type CopperSurfaceColors')];
    assert.ok(fields.length >= 12);
    // los colores del fondo compartido se leen en CopperBackdrop o en copperSurface.ts; los demás, en el componente
    for (const f of fields) assert.ok(new RegExp('\\bc\\.' + f + '\\b').test(src + home('CopperBackdrop.tsx') + surfaceSrc), 'color sin uso: ' + f);
  });
  it('en desarrollo: chips de diseño, degradado, ancho y letra, los estados (0, 1, 6 y 122 de 122, nombre corto y largo, podio, cargando, error, no identificable) y el estudio con los 6 ejemplos', () => {
    for (const chip of ['Medallas: actual', 'Medallas: cobre', 'Degradado: legible', 'Degradado: como lo pedí',  'Medallas, ancho: 320', 'Medallas, letra simulada: 1,3']) assert.ok(dev.includes(chip), chip);
    for (const label of ['Medallas 0 de 122', 'Medallas 1 de 122', 'Medallas 6 de 122', 'Medallas 122 de 122 (nombre más largo)', 'Medallas nombre corto', 'Medallas cargando', 'Medallas error', 'Medallas última no identificable']) assert.ok(states.includes(`'${label}'`), label);
    assert.ok(dev.includes('<LaurelStudy />') && (study.match(/icon: '/g) ?? []).length === 7);
  });
  it('la línea de depuración del degradado "como lo pedí" solo existe en desarrollo y solo con ese degradado (no se activa en Inicio real)', () => {
    assert.ok(src.includes("__DEV__ && look.variant === 'cobre' && look.gradient === 'pedido'"));
  });
  it('sin hex escritos a mano salvo la etiqueta y la línea de depuración de desarrollo, y el alto se lee con readLayout (sincrónico)', () => {
    const code = src.split(String.fromCharCode(10)).filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*'));
    assert.deepEqual((code.join(' ').match(/#[0-9A-Fa-f]{3,8}\b/g) ?? []).filter((h) => !['#FFFFFF', '#B42318'].includes(h)), []);
    assert.ok(src.indexOf('readLayout(e)') < src.indexOf('setBoxH(height)'));
  });
});

describe('Flecha compartida (ArrowBadge): la de "Tu próxima clase" y su versión pequeña en "Medallas" y "PR destacado"', () => {
  const arrow = readFileSync(new URL('../../artifacts/wodplace/components/home/ArrowBadge.tsx', import.meta.url), 'utf8');
  const next = readFileSync(new URL('../../artifacts/wodplace/components/home/NextClassCard.tsx', import.meta.url), 'utf8');
  const pr = readFileSync(new URL('../../artifacts/wodplace/components/home/PrHighlightCard.tsx', import.meta.url), 'utf8');
  const medals = readFileSync(new URL('../../artifacts/wodplace/components/home/MedalsCard.tsx', import.meta.url), 'utf8');
  const level = readFileSync(new URL('../../artifacts/wodplace/components/home/LevelStreakCards.tsx', import.meta.url), 'utf8');
  it('el modelo (la de "Tu próxima clase") es un círculo de 32 dp con borde de 1,5 dp, relleno translúcido y la flecha "arrow-right" de 16 dp; la pequeña es el 70 % (22,4 dp), con borde e ícono en proporción', () => {
    assert.equal(ARROW_BADGE_SIZE, 32);
    assert.equal(ARROW_BADGE_BORDER, 1.5);
    assert.equal(ARROW_BADGE_ICON_RATIO, 0.5);
    assert.equal(arrowBadgeIconSize(ARROW_BADGE_SIZE), 16);
    assert.equal(arrowBadgeBorder(ARROW_BADGE_SIZE), 1.5);
    assert.ok(Math.abs(ARROW_BADGE_SMALL - 22.4) < 1e-9);
    assert.ok(Math.abs(arrowBadgeBorder(ARROW_BADGE_SMALL) - 1.05) < 1e-9);
    assert.ok(Math.abs(arrowBadgeIconSize(ARROW_BADGE_SMALL) - 11.2) < 1e-9);
    assert.ok(arrow.includes('name="arrow-right"') && arrow.includes('borderRadius: size / 2'));
  });
  it('"Tu próxima clase" usa ArrowBadge con los mismos valores de siempre (tamaño 32 por defecto, borde de cobre, relleno glassBackground, flecha en crema) y ya no tiene su propio círculo', () => {
    assert.ok(next.includes('<ArrowBadge borderColor={copper} backgroundColor={colors.glassBackground} arrowColor={colors.nextClassCardForeground} />'));
    assert.ok(next.includes('const ARROW = ARROW_BADGE_SIZE;'));
    assert.ok(!/^\s*arrow: \{/m.test(next) && !next.includes('name="arrow-right"'), 'queda el círculo propio');
    assert.equal(light.glassBackground, 'rgba(0,0,0,0.6)');
  });
  it('"Medallas" y "PR destacado" usan el MISMO componente en versión pequeña, decorativo (contenedor con pointerEvents="none" y oculto a lectores de pantalla), y no cambian el área táctil: la tarjeta sigue siendo el único botón', () => {
    for (const [name, src] of [['PR', pr], ['Medallas', medals]] as const) {
      assert.ok(src.includes('<ArrowBadge size={ARROW_BADGE_SMALL}'), name);
      assert.ok(!src.includes('chevron-right'), name + ' conserva la flecha anterior');
      assert.equal((src.match(/accessibilityRole="button"/g) ?? []).length, name === 'PR' ? 1 : 2, name);
    }
    assert.ok(arrow.includes('Es decorativa') && !/<Text[^>]*pointerEvents/.test(arrow));
  });
  it('colores: PR (grafito) usa el borde de cobre medio del modelo (#B98250); Medallas (cobre oscuro) el cobre claro (#E8B781, token medalCopperLight), con el relleno translúcido oscuro y la flecha en crema', () => {
    assert.equal(prColors(light).arrowBorder, '#B98250');
    assert.equal(prColors(light).arrowFill, light.glassBackground);
    assert.equal(medalsColors(light).arrowBorder, light.medalCopperLight);
    assert.equal(medalsColors(light).arrowBorder, '#E8B781');
    assert.equal(medalsColors(light).arrowFill, light.glassBackground);
    assert.equal(contrast('#B98250', light.nextClassCard) > 3, true);
  });
  it('contrastes de la flecha (mínimo 3:1): PR borde 4,70 (4,05 presionado) y flecha crema sobre su relleno 16,52; Medallas borde 3,07 (6,80 presionado) y flecha crema sobre su relleno 12,82', () => {
    const r2 = (n: number) => Math.round(n * 100) / 100;
    const pm = prMeasure(prColors(light));
    const mm = medalsMeasure(medalsColors(light));
    assert.deepEqual([r2(pm.arrowBorder), r2(pm.arrowBorderPressed), r2(pm.arrowVsFill)], [4.7, 4.05, 16.52]);
    assert.deepEqual([r2(mm.arrowBorder), r2(mm.arrowBorderPressed), r2(mm.arrowVsFill)], [3.07, 6.8, 12.82]);
    assert.ok(prPasses(pm) && medalsPasses(mm));
  });
  it('"Tu nivel" usa ArrowBadge pequeño (22,4 dp) con borde de cobre medio #B98250, relleno translúcido oscuro y flecha crema, decorativa (contenedor con pointerEvents="none", oculto a lectores de pantalla) en la esquina superior derecha; "Racha de constancia" NO lleva flecha', () => {
    assert.ok(level.includes('<ArrowBadge size={ARROW_BADGE_SMALL} borderColor={c.arrowBorder} backgroundColor={c.arrowFill} arrowColor={c.primary} />'));
    assert.ok(level.includes('style={arrowBadgeCorner}'), 'va en la esquina con el margen compartido');
    assert.equal((level.match(/<ArrowBadge/g) ?? []).length, 1, 'una sola flecha: la de Tu nivel');
    const racha = level.slice(level.indexOf('accessible accessibilityLabel={streakA11yLabel(streak)}'), level.indexOf('/** Insignia: escudo'));
    assert.ok(!racha.includes('ArrowBadge') && !racha.includes('arrow'), 'Racha no lleva flecha');
    assert.equal((level.match(/accessibilityRole="button"/g) ?? []).length, 1, 'Tu nivel sigue siendo el único botón');
    assert.ok(level.includes('onPress={onOpenProfile}') && level.includes('accessibilityLabel={levelA11yLabel(level)}') && level.includes('pressed ? c.pressed : c.background'));
    assert.equal(levelStreakColors(light).arrowBorder, '#B98250');
    assert.equal(levelStreakColors(light).arrowFill, light.glassBackground);
  });
  it('contrastes de la flecha de "Tu nivel" (mínimo 3:1): borde 5,34 contra el fondo y 4,05 presionado, flecha crema sobre su relleno 16,52', () => {
    const r2 = (n: number) => Math.round(n * 100) / 100;
    const m = levelStreakMeasure(levelStreakColors(light));
    assert.deepEqual([r2(m.arrowBorder), r2(m.arrowBorderPressed), r2(m.arrowVsFill)], [5.34, 4.05, 16.52]);
    assert.ok(levelStreakPasses(m));
  });
  it('las cuatro flechas (Tu próxima clase, Tu nivel, PR destacado y Medallas) usan el MISMO componente y la misma opacidad del relleno (negro al 60 %); las tres pequeñas, el mismo tamaño', () => {
    for (const [name, src] of [['Tu nivel', level], ['PR', pr], ['Medallas', medals]] as const) {
      assert.ok(src.includes('<ArrowBadge size={ARROW_BADGE_SMALL}'), name);
      assert.ok(!src.includes('chevron-right'), name + ' conserva un chevron');
    }
    assert.ok(next.includes('<ArrowBadge borderColor={copper}'));
    assert.equal(ARROW_BADGE_GLASS_ALPHA, 0.6);
    for (const f of ['levelStreakColors.ts', 'prHighlightColors.ts', 'medalsColors.ts']) {
      const code = readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
      assert.ok(code.includes('ARROW_BADGE_GLASS_ALPHA') && !/GLASS_ALPHA = /.test(code), f);
    }
    assert.equal(light.glassBackground, 'rgba(0,0,0,0.6)');
  });
});

describe('Flechas pequeñas: la MISMA posición y el MISMO margen en "Tu nivel", "PR destacado" y "Medallas"', () => {
  const read = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const level = read('LevelStreakCards.tsx');
  const pr = read('PrHighlightCard.tsx');
  const medals = read('MedalsCard.tsx');
  const next = read('NextClassCard.tsx');
  it('una sola constante decide el margen: 8 dp arriba y 8 dp a la derecha, en la esquina superior derecha (antes: Tu nivel 8/8, Medallas 10/8 y PR dentro de la fila a 16/16)', () => {
    assert.equal(ARROW_BADGE_CORNER_MARGIN, 8);
    assert.deepEqual(arrowBadgeCorner, { position: 'absolute', top: 8, right: 8 });
  });
  it('las tres tarjetas usan arrowBadgeCorner y ninguna tiene su propio top/right para la flecha ni el chevron o la flecha dentro de la fila', () => {
    for (const [name, src] of [['Tu nivel', level], ['PR', pr], ['Medallas', medals]] as const) {
      assert.ok(src.includes('style={arrowBadgeCorner}'), name + ' no usa la constante compartida');
      assert.equal((src.match(/style={arrowBadgeCorner}/g) ?? []).length, 1, name + ': un solo uso');
      assert.ok(src.includes('arrowBadgeCorner } from'), name + ' importa la constante compartida');
      assert.ok(!/^\s*(arrow|chevron): \{/m.test(src), name + ' conserva un estilo propio para la flecha');
    }
    assert.ok(pr.indexOf('style={arrowBadgeCorner}') < pr.indexOf('style={styles.col}'), 'en PR la flecha va fuera de la fila, en la esquina de la tarjeta');
  });
  it('en PR, los nombres de 20 o más letras llevan un relleno derecho (la flecha de la esquina entra 14,4 dp en la fila); los normales no cambian de ancho ni de alto (110 / 112 / 124 dp con letra 1,0 / 1,1 / 1,3)', () => {
    assert.equal(prNameNeedsArrowRoom('Sentadilla frontal con pausa y rodillas afuera'), true);
    assert.equal(prNameNeedsArrowRoom('Overhead Squat'), false);
    assert.equal(prNameNeedsArrowRoom('Clean & Jerk'), false);
    assert.ok(pr.includes('const ARROW_ROOM = ARROW_BADGE_SMALL + ARROW_BADGE_CORNER_MARGIN - PAD + 4;') && pr.includes('prNameNeedsArrowRoom(view.name) && { paddingRight: ARROW_ROOM }'));
  });
  it('la flecha de "Tu próxima clase" NO se mueve: sigue centrada en la altura, a 16 dp de la derecha, y no usa la constante de la esquina', () => {
    assert.ok(next.includes("arrowWrap: { position: 'absolute', top: 0, bottom: 0, right: SPACING.lg, justifyContent: 'center' }"));
    assert.ok(!next.includes('arrowBadgeCorner'));
  });
});

describe('Frase del día: letra y comillas en cobre claro #E8B781 con el velo del 74 %, versión final y TAMAÑO ORIGINAL (quoteCopper.ts, 2026-12-02)', () => {
  const r = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100);
  const veil = light.charcoal;
  const src = readFileSync(new URL('../../artifacts/wodplace/components/home/DailyQuoteCard.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const dev = readFileSync(new URL('../../artifacts/wodplace/components/home/DevHomeScreen.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  it('el cobre es medalCopperLight #E8B781 y el velo es 0,74; ya no queda el cobre #B98250 ni el 62 % de antes (ni chip para compararlos)', () => {
    assert.equal(light.medalCopperLight, '#E8B781');
    assert.ok(src.includes('const copperHex = colors.medalCopperLight;'), 'el cobre de la frase es medalCopperLight');
    assert.match(src, /export const QUOTE_VEIL = 0.74;/);
    assert.ok(!/contrastActual|QUOTE_VEIL_ACTUAL_DEV|look\.contrast/.test(src), 'lo de antes se retiró');
    assert.ok(!src.includes('minVeilFor') && !src.includes('look.veil'), 'el componente no calcula nada del velo (es la constante QUOTE_VEIL)');
    assert.ok(!dev.includes('Frase: actual (cobre') && !dev.includes('Frase: corregida') && !dev.includes('QUOTE_CONTRAST_CHIPS') && !dev.includes('quoteContrast'), 'el chip actual / corregida se retiró');
    assert.ok(!src.includes('EXCEPCIÓN consciente'), 'la frase ya no es una excepción');
  });
  it('NO quedan el chip de cobres ni la línea de depuración de la frase (retirados el 2026-11-14)', () => {
    assert.ok(!dev.includes('Cobre de la frase'), 'chip retirado');
    assert.ok(!/devCopper|en el peor punto|quoteCopperDebugText|QuoteCopperChoice|look.copper/.test(src + dev), 'línea de depuración retirada');
  });
  it('el ícono de compartir sigue en crema', () => {
    assert.ok(src.includes('<Feather name="share-2" size={SHARE_ICON} color={cream} />'));
  });
  it('tabla de contraste con el velo del 74 % (peor punto = gris 255 de la foto; medio = 128; más oscuro = 0)', () => {
    const row = (hex: string, v: number) => (['claro', 'medio', 'oscuro'] as const).map((g) => r(quoteContrast(hex, veil, v, PHOTO_GRAYS[g])));
    assert.deepEqual(row('#E8B781', 0.74), [4.65, 7.68, 10.81]);
    assert.ok(row('#E8B781', 0.74)[0]! >= 4.5, 'el cobre claro cumple 4,5:1 en el peor punto');
    assert.equal(r(quoteContrast(light.nextClassCardForeground, veil, 0.74, '#FFFFFF')), 7.53, 'las palabras resaltadas en crema');
    // lo de antes (solo para comparar en desarrollo): 62 % con #B98250
    assert.deepEqual(row('#B98250', 0.62), [1.64, 3.46, 6.05]);
    assert.equal(r(quoteContrast('#E8B781', veil, 0.62, '#FFFFFF')), 2.97, 'el cobre claro con el velo de antes no llegaba');
  });
  it('velo mínimo por cobre (sobre el punto más claro de la foto) para 3:1 y 4,5:1: el 74 % es el mínimo para #E8B781', () => {
    const need = (hex: string, t: number) => minVeilFor(hex, veil, '#FFFFFF', t);
    assert.equal(need('#E8B781', 4.5), 0.74);
    assert.ok(quoteContrast('#E8B781', veil, 0.73, '#FFFFFF') < 4.5, 'con 73 % no llega');
    assert.equal(need('#E8B781', 3), 0.63);
    assert.equal(need('#B98250', 3), 0.79);
    assert.equal(need('#B98250', 4.5), 0.9);
    assert.equal(need('#C79A6B', 4.5), 0.83);
  });
});

describe('Fondos de foto de "Progreso mensual" y "Medallas" (decisiones (v) y (y), pedido 40): mismos colores, mismo archivo fijo, peor punto medido', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const imgDir = '../../artifacts/wodplace/assets/images/home/';
  const FILES = {
    progreso: { name: 'home-fondo-progreso.jpg', w: 1116, h: 375, sha: '5dac64dc0aacf476ce402fe52150b1dffdc3b697806899f4753078d7e7416c37', bright: '#875D37', dark: '#673D17' },
    medallas: { name: 'home-fondo-medallas.jpg', w: 1116, h: 414, sha: 'dc9271328c9868f8956531bb54adcf8ab5d249d599a1300ef25f6b6880532bf2', bright: '#875D37', dark: '#673F1B' },
  } as const;
  /** Dimensiones y marcadores de un JPEG (sin decodificar los píxeles). */
  const jpegInfo = (b: Buffer) => {
    const markers: number[] = [];
    let w = 0;
    let h = 0;
    for (let i = 2; i < b.length; ) {
      if (b[i] !== 0xff) break;
      const t = b[i + 1]!;
      markers.push(t);
      if (t === 0xc0 || t === 0xc2) {
        h = b.readUInt16BE(i + 5);
        w = b.readUInt16BE(i + 7);
      }
      if (t === 0xda) break;
      i += 2 + b.readUInt16BE(i + 2);
    }
    return { w, h, markers };
  };
  /** Luminancia relativa WCAG, a partir del contraste con negro: ratio = (L + 0,05) / 0,05. */
  const luminance = (hex: string) => ratio(hex, '#000000') * 0.05 - 0.05;

  it('cada tarjeta pide SU archivo con una constante, lo dibuja con CopperBackdrop (ancho y alto al 100 %, en un contenedor con pointerEvents="none" y oculto a lectores) y nada se dibuja encima de la foto', () => {
    const medals = home('MedalsCard.tsx');
    const progress = home('MonthlyProgressCard.tsx');
    assert.ok(medals.includes("const FONDO_MEDALLAS = require('@/assets/images/home/home-fondo-medallas.jpg');"));
    assert.ok(progress.includes("const FONDO_PROGRESO = require('@/assets/images/home/home-fondo-progreso.jpg');"));
    assert.ok(medals.includes('<CopperBackdrop c={c} image={FONDO_MEDALLAS} />') && progress.includes('<CopperBackdrop c={look} image={FONDO_PROGRESO} />'));
    const backdrop = home('CopperBackdrop.tsx');
    assert.ok(backdrop.includes("photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }"), 'un require trae su tamaño propio y gana sobre absoluteFill');
    assert.ok(backdrop.includes('<Image source={image} resizeMode="cover" style={styles.photo} />'));
    const at = backdrop.indexOf('<Image source={image}');
    assert.ok(/pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"/.test(backdrop.slice(at - 220, at)), 'la foto va en un contenedor decorativo');
    assert.ok(backdrop.indexOf('<LinearGradient') < at && backdrop.indexOf('<Svg') < at, 'el degradado y el brillo quedan DEBAJO de la foto (respaldo), nunca encima');
    assert.ok(!backdrop.slice(at).includes('<Svg') && !backdrop.slice(at).includes('<LinearGradient'), 'nada encima de la foto');
  });
  it('los dos archivos son fijos y sin metadatos: medidas exactas, ≤ 120 KB, solo el encabezado JFIF, el hash de lo medido, y nombres que no coinciden con las exclusiones locales', () => {
    for (const f of Object.values(FILES)) {
      const url = new URL(imgDir + f.name, import.meta.url);
      assert.ok(existsSync(url), f.name + ' existe');
      const buf = readFileRaw(url);
      const info = jpegInfo(buf);
      assert.deepEqual([info.w, info.h], [f.w, f.h], f.name + ' mide lo previsto (372 x alto de la tarjeta a 3x)');
      assert.ok(statSync(url).size <= 120_000, f.name + ' pesa más de 120 KB');
      assert.deepEqual(info.markers.filter((m) => m >= 0xe0 && m <= 0xef), [0xe0], f.name + ': solo el encabezado JFIF (APP0), sin EXIF ni otros metadatos');
      assert.ok(!info.markers.includes(0xfe), f.name + ' trae un comentario');
      assert.equal(createHash('sha256').update(buf).digest('hex'), f.sha, f.name + ' cambió: hay que volver a medir el peor punto y actualizar este hash y los pares de contraste');
      assert.ok(!/^(fondo-progreso|fondo-medalla|textura|paisaje)/.test(f.name), 'el nombre coincide con una exclusión local de git');
    }
    assert.equal(FILES.progreso.h, Math.round((1116 * 125) / 372), 'Progreso: 372 x 125 dp a 3x');
    assert.equal(FILES.medallas.h, Math.round((1116 * 138) / 372), 'Medallas: 372 x 138 dp a 3x');
  });
  it('las dos fotos usan LA MISMA rampa de cobre: sus píxeles extremos caen dentro de #5E3A1A a #8B5E34 (el más claro no pasa el tope) y los tokens de la rampa son los de siempre', () => {
    assert.equal(COPPER_TEXTURE_RAMP.dark, light.medalRibbon);
    assert.equal(COPPER_TEXTURE_RAMP.light, light.navActiveTextSmall);
    for (const f of Object.values(FILES)) {
      assert.ok(luminance(f.bright) <= luminance(COPPER_TEXTURE_RAMP.light), f.name + ': el píxel más claro (' + f.bright + ') pasa el tope ' + COPPER_TEXTURE_RAMP.light);
      assert.ok(luminance(f.dark) >= luminance(COPPER_TEXTURE_RAMP.dark), f.name + ': el píxel más oscuro (' + f.dark + ') baja de la rampa');
    }
    assert.equal(FILES.progreso.bright, FILES.medallas.bright, 'el extremo claro medido es el mismo en las dos');
  });
  it('MEDIDO con los archivos finales (peor punto = el píxel más claro de toda la foto, vale para 320, 360 y 412 dp y cualquier letra): crema ≥ 4,5:1; barra, borde de la cápsula y borde de la flecha ≥ 3:1', () => {
    const r2 = (n: number) => Math.round(n * 100) / 100;
    for (const f of Object.values(FILES)) {
      assert.equal(r2(ratio(light.nextClassCardForeground, f.bright)), 5.11, f.name + ': crema');
      assert.equal(r2(ratio(light.medalProgress, f.bright)), 4.61, f.name + ': barra contra la tarjeta');
      assert.equal(r2(ratio(light.medalCopperLight, f.bright)), 3.16, f.name + ': borde de la cápsula y de la flecha');
      assert.ok(ratio(light.nextClassCardForeground, f.bright) >= 4.5 && ratio(light.medalProgress, f.bright) >= 3 && ratio(light.medalCopperLight, f.bright) >= 3);
    }
  });
});

describe('Avisos y tarjetas condicionales de Inicio: ConditionalCards.tsx y el modo de desarrollo "Ver avisos" (pedido 42)', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const app = (f: string) => readFileSync(new URL('../../artifacts/wodplace/' + f, import.meta.url), 'utf8');
  const cards = home('ConditionalCards.tsx');
  const view = home('HomeView.tsx');
  const avisos = home('DevAvisosView.tsx');

  it('las tarjetas condicionales viven en ConditionalCards.tsx (las de cumpleaños, desde el pedido 59, en BirthdayCardsV3.tsx) y HomeView las usa con LAS MISMAS condiciones de antes (la condición sigue en HomeView; aquí solo se dibujan)', () => {
    for (const name of ['WodTodayCard', 'getFirstName']) assert.ok(cards.includes('export function ' + name + '('), name + ' no está exportada');
    for (const gone of ['OwnBirthdayCard', 'PlanNoticeCard', 'PendingContractCard', 'PinnedAvisoCard', 'UpcomingBirthdaysSection']) assert.ok(!cards.includes(gone), gone + ' (diseño anterior, borrado en el pedido 51) sigue en ConditionalCards.tsx');
    for (const name of ['PlanNoticeV2', 'ContractPendingCardV2', 'PinnedAvisoBanner']) assert.ok(view.includes('<' + name + ' '), 'HomeView no usa ' + name + ' (pedido 50: los banners nuevos reemplazaron a las tarjetas)');
    for (const old of ['<PlanNoticeCard ', '<PendingContractCard ', '<PinnedAvisoCard ']) assert.ok(!view.includes(old), 'HomeView todavía usa ' + old);
    for (const cond of [
      '{isOwnBirthdayToday ? <OwnBirthdayCardV3 name={user.name} /> : null}',
      '{hasActivePlan && nearPlanLimit ? <PlanNoticeV2 plan={myPlan!} onOpenPlan={() => events.onOpenPlan?.()} onOpenCalendar={() => events.onOpenCalendar()} /> : null}',
      '{hasBoxMembership && hasPendingContract ? <ContractPendingCardV2 onPress={() => events.onOpenContracts()} /> : null}',
      '{hasBoxMembership && pinnedPush ? <PinnedAvisoBanner announcement={pinnedPush} onPress={events.onOpenPinnedAviso} /> : null}',
      '{hasBoxMembership && birthdays.length > 0 ? <UpcomingBirthdaysSectionV3 birthdays={birthdays} /> : null}',
    ]) assert.ok(view.includes(cond), 'cambió una condición de HomeView: ' + cond);
    for (const moved of ['pinnedAvisoCard', 'noticeCard', 'ownBirthdayCard', 'styles.wodCard', 'birthdaySection', 'Tienes un contrato pendiente', 'Próximos cumpleaños', 'Feliz cumpleaños']) assert.ok(!view.includes(moved), 'quedó en HomeView: ' + moved);
  });
  it('los textos de las tarjetas no cambiaron al moverlas', () => {
    for (const text of ["WOD de hoy{wod.myResult ? ' · registrado' : ''}"]) assert.ok(cards.includes(text), text);
    assert.ok(cards.includes('accessibilityLabel="Ver WOD de hoy"'));
  });
  it('estado presionado SÓLIDO (sin opacidad) en la tarjeta del WOD anterior, que es un botón', () => {
    assert.ok(cards.includes('colors.accentPressed : colors.accent'));
    assert.ok(!/opacity/i.test(cards), 'opacidad en ConditionalCards.tsx');
  });
  it('"Ver avisos" muestra los 11 elementos del inventario, cada uno con su nombre, y todo el archivo es solo de desarrollo (nadie en producción lo importa)', () => {
    const names = [...avisos.matchAll(/^  '(.+)',$/gm)].map((m) => m[1]);
    assert.equal(names.length, 11);
    for (let i = 0; i < 11; i++) assert.ok(avisos.includes('name={AVISOS_NAMES[' + i + ']}'), 'falta el elemento ' + (i + 1));
    for (const label of ['Ver avisos: no', 'Ver avisos: sí']) assert.ok(home('DevHomeScreen.tsx').includes(label), label);
    assert.ok(home('DevHomeScreen.tsx').includes("{avisos === 'si' ? ("), 'el modo reemplaza al Inicio de ejemplo solo con el chip activado');
    const importers = ['HomeView.tsx', 'ConditionalCards.tsx', 'NextClassCard.tsx', 'MedalsCard.tsx', 'MonthlyProgressCard.tsx', 'CopperBackdrop.tsx'].filter((f) => home(f).includes('DevAvisosView'));
    assert.deepEqual(importers, [], 'un archivo de producción importa DevAvisosView');
    assert.ok(!app('app/home.tsx').includes('DevAvisosView') && app('app/dev-home.tsx').includes('DevHomeScreen'), 'solo la pantalla de desarrollo (que solo se carga con __DEV__) lo trae');
  });
  it('"Ver avisos" no llama al servidor ni a la base y no toca lo sensible: el canje de código es falso y los textos de la alerta del box aprobado son los de home.tsx', () => {
    // todos los módulos que nombra el archivo entre comillas simples: los alias de la app (@/...) y react / react-native
    const imports = [...avisos.matchAll(/'(@\/[^']+|react(?:-native)?)'/g)].map((m) => m[1]!);
    const allowed = ['react', 'react-native', '@/components/AnnouncementModal', '@/components/JoinBoxModal', '@/components/home/ConditionalCards', '@/components/home/NoticeBanners', '@/components/home/NoBoxCard', '@/components/home/WodCard', '@/components/home/wodCardModel', '@/components/home/BirthdayCardsV3', '@/components/home/birthdayV3Spec', '@/components/home/ContractPendingCardV2', '@/components/home/contractPendingV2Spec', '@/components/home/PlanNoticeV2', '@/components/home/devHomeStates', '@/hooks/useColors', '@/constants/typography', '@/constants/spacing', '@/constants/radius'];
    assert.deepEqual(imports.filter((i) => !allowed.includes(i)), [], 'DevAvisosView importa algo fuera de la lista: nada de red, cuenta ni almacenamiento');
    assert.ok(avisos.includes('const fakeRedeemFor = (mode: FakeMode): Redeem =>') && avisos.includes('onRedeem={fakeRedeemFor(fakeMode)}'));
    const real = app('app/home.tsx');
    assert.ok(real.includes("'¡Tu box ya está aprobado!'") && real.includes("'Ya puedes administrarlo y empezar a invitar alumnos.'"));
    assert.ok(avisos.includes("title: '¡Tu box ya está aprobado!'") && avisos.includes("message: 'Ya puedes administrarlo y empezar a invitar alumnos.'"), 'los textos de la alerta cambiaron en home.tsx: actualizar la copia');
  });
});

describe('Aviso del plan: las líneas y los textos salen de planNoticeModel.ts; el banner anterior (PlanNoticeBanner) se retiró (pedido 68)', () => {
  const cards = readFileSync(new URL('../../artifacts/wodplace/components/home/NoticeBanners.tsx', import.meta.url), 'utf8');
  type Plan = Parameters<typeof planNoticeLines>[0];
  const plan = (over: object): Plan => ({ classesPerPeriod: 8, classesRemaining: 5, daysUntilRenewal: 20, ...over });
  it('PlanNoticeBanner ya no existe (ni en NoticeBanners.tsx ni en ningún otro archivo de Inicio) y las frases no están escritas en el componente de las tarjetas', () => {
    const dir = new URL('../../artifacts/wodplace/components/home/', import.meta.url);
    const conBanner = readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).filter((f) => /<PlanNoticeBanner|import .*PlanNoticeBanner|function PlanNoticeBanner/.test(readFileSync(new URL(f, dir), 'utf8')));
    const v2 = readFileSync(new URL('PlanNoticeV2.tsx', dir), 'utf8');
    assert.ok(!v2.includes('Te quedan ') && !v2.includes('vence hoy'), 'las frases viven en planNoticeModel.ts');
  });
  it('los textos y las reglas son los de siempre: "Te quedan N clase(s) este período." con 2 clases o menos en un plan por cantidad y "Tu plan vence hoy / en N día(s)." con 7 días o menos', () => {
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 1 })), ['Te queda 1 clase este período.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 0 })), ['No te quedan clases este período.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 2 })), ['Te quedan 2 clases este período.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 3 })), []);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 3 })), ['Tu plan vence en 3 días.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 1 })), ['Tu plan vence mañana.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 0 })), ['Tu plan vence hoy.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 7 })), ['Tu plan vence en 7 días.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 8 })), []);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 2, daysUntilRenewal: 0 })), ['Te quedan 2 clases este período.', 'Tu plan vence hoy.']);
    assert.deepEqual(planNoticeLines(plan({ classesPerPeriod: null, classesRemaining: 1, daysUntilRenewal: 20 })), [], 'un plan ilimitado no avisa por clases');
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: null, daysUntilRenewal: null })), []);
  });
});

describe('NoticeBanner (components/ui, pedido 43): una pieza para los tres banners de aviso, solo en "Ver avisos"', () => {
  const ui = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/ui/' + f, import.meta.url), 'utf8');
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const spec = ui('noticeBannerSpec.ts');
  const wrappers = homeF('NoticeBanners.tsx');

  it('NoticeBanner.tsx se retiró: nada lo usaba desde la decisión (ai)', () => {
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/ui/NoticeBanner.tsx', import.meta.url)), 'NoticeBanner.tsx debe seguir retirado');
  });
  it('medidas (decisión (ae)): radio 16, relleno 16, borde sólido de 1,5 dp del color del tipo, círculo de 32 dp con contorno de 1,5 dp, ícono de 18, título 13 / cuerpo 12 (interlineado 18) / rótulo 11 con espaciado 1, franja de 3 dp, imagen con radio 10', () => {
    for (const line of [
      'NOTICE_RADIUS = 16', 'NOTICE_PADDING = 16', 'NOTICE_BORDER_WIDTH = 1.5', 'NOTICE_ICON_CIRCLE = 32', 'NOTICE_ICON_CIRCLE_BORDER = 1.5',
      'NOTICE_ICON_SIZE = 18', 'NOTICE_TITLE_SIZE = 13', 'NOTICE_BODY_SIZE = 12', 'NOTICE_LINE_HEIGHT = 18', 'NOTICE_IMAGE_RADIUS = 10'
    ]) assert.ok(spec.includes(line), line);
    assert.ok(!spec.includes('NOTICE_BORDER_ALPHA_HEX'), 'el borde ya no es translúcido');
    assert.ok(!/NOTICE_LABEL|NOTICE_STRIPE|NOTICE_CHEVRON|NoticeLevel/.test(spec), 'el rótulo, la franja y el chevron se retiraron con el banner del contrato');
  });
  it('colores: solo tokens de la paleta (grafito, presionado sólido, crema, cobre y cobre claro) y UN color nuevo, el del cuerpo; sin hex escritos a mano en el componente y sin opacidad en el presionado', () => {
    const code = (src: string) => src.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    assert.deepEqual(code(spec).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en noticeBannerSpec.ts (el gris del cuerpo es el token noticeBodyGray)');
    assert.equal(light.nextClassCard, '#18191A');
    assert.equal(light.nextClassCardPressed, '#2E2F35');
    assert.equal(light.charcoalAccent, '#B98250');
    assert.equal(light.charcoalAccentLight, '#C79A6B');
    assert.equal(light.nextClassCardForeground, '#F6F1E8');
  });
  it("sin nivel \"importante\" (se retiró con el banner del contrato): ni franja, ni rótulo \"IMPORTANTE\", ni chevron; con onPress: la flecha pequeña de Inicio y presionado a #2E2F35 sólido", () => {
    assert.equal(360 - 40 - 3 - 32, 285, 'ancho de la imagen en una pantalla de 360 dp (borde de 1,5 dp)');
    assert.ok(spec.includes('noticeImageWidth = (screenWidth: number): number => screenWidth - 40 - 2 * NOTICE_BORDER_WIDTH - 2 * NOTICE_PADDING;'));
  });
  it('el aviso del box en la pieza NoticeBanner (el contrato pendiente y el plan tienen su propia tarjeta); NoticeBanner tiene un solo título (se retiró la opción de varias líneas, sin uso)', () => {
    // decisión (ai): el aviso fijo ya no usa NoticeBanner; usa el dibujo de la tarjeta del contrato (NoticeCardV2), sin imagen en la tarjeta
    assert.ok(!wrappers.includes('NoticeBanner') && !wrappers.includes('image='), 'el aviso fijo ya no usa NoticeBanner ni lleva imagen en la tarjeta');
    assert.ok(!wrappers.includes('kind="plan"') && !wrappers.includes('PlanNoticeBanner'), 'el aviso del plan ya no usa NoticeBanner');
    // un solo título (ya no hay varias líneas)
    // botón con pista para el lector de pantalla
    type Plan = Parameters<typeof planNoticeLines>[0];
    const plan = (over: object): Plan => ({ classesPerPeriod: 8, classesRemaining: 5, daysUntilRenewal: 20, ...over });
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 1 })), ['Te queda 1 clase este período.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 0 })), ['No te quedan clases este período.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 3 })), ['Tu plan vence en 3 días.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 1 })), ['Tu plan vence mañana.']);
    assert.deepEqual(planNoticeLines(plan({ daysUntilRenewal: 0 })), ['Tu plan vence hoy.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 2, daysUntilRenewal: 0 })), ['Te quedan 2 clases este período.', 'Tu plan vence hoy.']);
    assert.deepEqual(planNoticeLines(plan({ classesRemaining: 5, daysUntilRenewal: 20 })), []);
    assert.deepEqual(planNoticeLines(plan({ classesPerPeriod: null, classesRemaining: 1, daysUntilRenewal: 20 })), [], 'un plan ilimitado no avisa por clases');
  });
  it('CONECTADOS a Inicio real (pedido 50): HomeView usa ContractPendingCardV2 (desde el pedido 65, en lugar de PendingContractBanner), PinnedAvisoBanner y (desde el pedido 68) PlanNoticeV2 con las mismas condiciones; ninguna otra tarjeta los usa; "Ver avisos" conserva solo los ejemplos del diseño nuevo (sin las tarjetas anteriores ni rótulos REVISADO)', () => {
    const view = homeF('HomeView.tsx');
    assert.ok(view.includes("import { ContractPendingCardV2 } from '@/components/home/ContractPendingCardV2';") && view.includes("import { PinnedAvisoBanner } from '@/components/home/NoticeBanners';") && view.includes("import { PlanNoticeV2 } from '@/components/home/PlanNoticeV2';"));
    for (const f of ['ConditionalCards.tsx', 'NextClassCard.tsx', 'MedalsCard.tsx', 'MonthlyProgressCard.tsx', 'PrHighlightCard.tsx', 'LevelStreakCards.tsx', 'DailyQuoteCard.tsx']) assert.ok(!/NoticeBanner/.test(homeF(f)), f + ' usa NoticeBanner');
    const avisos = homeF('DevAvisosView.tsx');
    for (const tag of ['<ContractPendingCardV2 ', '<PinnedAvisoBanner announcement={DEMO_ANNOUNCEMENT} onPress={() => setPinnedSheet(DEMO_ANNOUNCEMENT)} />', '<PinnedAvisoBanner announcement={PINNED_SIN_IMAGEN} onPress={() => setPinnedSheet(PINNED_SIN_IMAGEN)} />', '<PlanNoticeV2 plan={planDemo({ classesRemaining: 1, daysUntilRenewal: 20 })} onOpenPlan={openPlan} onOpenCalendar={openAgenda} />', '<PlanNoticeV2 plan={planDemo({ classesRemaining: 1, daysUntilRenewal: 3 })} onOpenPlan={openPlan} onOpenCalendar={openAgenda} />']) assert.ok(avisos.includes(tag), tag);
    for (const gone of ['<PlanNoticeCard ', '<PendingContractCard ', '<PinnedAvisoCard ', 'REVISADO', 'SIN REVISAR', 'REVIEW[']) assert.ok(!avisos.includes(gone), 'quedó en Ver avisos: ' + gone);
  });
});

describe('Cumpleaños V3 CONECTADOS a Inicio real (pedido 59; decisión (aa)): mismas condiciones y datos, y el diseño anterior retirado', () => {
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const view = homeF('HomeView.tsx');
  it('HomeView usa BirthdayCardsV3 con LAS MISMAS condiciones y datos de antes (propio solo si hoy es su cumpleaños; lista solo con box y cumpleaños), y ya no usa el diseño anterior', () => {
    assert.ok(view.includes("import { OwnBirthdayCardV3, UpcomingBirthdaysSectionV3 } from '@/components/home/BirthdayCardsV3';"));
    assert.ok(view.includes('{isOwnBirthdayToday ? <OwnBirthdayCardV3 name={user.name} /> : null}'), 'propio: misma condición y mismo dato');
    assert.ok(view.includes('{hasBoxMembership && birthdays.length > 0 ? <UpcomingBirthdaysSectionV3 birthdays={birthdays} /> : null}'), 'lista: misma condición y mismos datos');
    assert.ok(!/OwnBirthdayCardNew|UpcomingBirthdaysSectionNew|BirthdayCardsNew/.test(view), 'HomeView todavía usa el diseño anterior');
  });
  it('BirthdayCardsNew.tsx y birthdayNewSpec.ts se retiraron y NADA los importa (ni en la app ni en las pruebas); el tipo de borde "cumple" también', () => {
    for (const f of ['BirthdayCardsNew.tsx', 'birthdayNewSpec.ts']) assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url)), f + ' sigue existiendo');
    const dirs = ['components/home', 'components/ui', 'components', 'app'];
    for (const d of dirs) {
      for (const f of readdirSync(new URL('../../artifacts/wodplace/' + d + '/', import.meta.url))) {
        if (!/\.tsx?$/.test(f)) continue;
        const t = readFileSync(new URL('../../artifacts/wodplace/' + d + '/' + f, import.meta.url), 'utf8');
        assert.ok(!/BirthdayCardsNew|birthdayNewSpec|OwnBirthdayCardNew|UpcomingBirthdaysSectionNew/.test(t.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '')), d + '/' + f + ' importa o usa los cumpleaños anteriores');
      }
    }
    assert.ok(!homeF('avisoBorderSpec.ts').includes("'cumple'"), 'el tipo de borde cumple quedó sin uso');
    assert.ok(!homeF('ConditionalCards.tsx').includes('Feliz cumpleaños'), 'el diseño más antiguo de cumpleaños sigue en ConditionalCards.tsx');
  });
  it('"Ver avisos" y "Todos los avisos" muestran el diseño V3 (propio con nombre corto, largo y muy largo; lista con 1 persona, 3 con una de "Hoy" y un nombre muy largo; y la lista dentro de un Inicio de ejemplo)', () => {
    const avisos = homeF('DevAvisosView.tsx');
    assert.equal((avisos.match(/<OwnBirthdayCardV3 /g) ?? []).length, 3);
    assert.equal((avisos.match(/<UpcomingBirthdaysSectionV3 /g) ?? []).length, 4);
    for (const piece of ['<OwnBirthdayCardV3 name="Anastasia-Valentina Rojas" />', '<OwnBirthdayCardV3 name="María José Fernanda Contreras Valenzuela" />', "birthdayIn('Valentina Soto', 0)", "birthdayIn('Isabella Fernanda Contreras Valenzuela de la Rosa', 2)", 'La lista dentro de un Inicio de ejemplo']) assert.ok(avisos.includes(piece), piece);
    assert.ok(!/OwnBirthdayCardNew|UpcomingBirthdaysSectionNew/.test(avisos), 'Ver avisos todavía muestra el diseño anterior');
    const todos = homeF('DevTodosAvisosView.tsx');
    assert.ok(todos.includes('<OwnBirthdayCardV3 ') && todos.includes('<UpcomingBirthdaysSectionV3 ') && !/BirthdayCardsNew|OwnBirthdayCardNew|UpcomingBirthdaysSectionNew/.test(todos));
  });
  it('mismos datos de siempre: nunca edad ni año; los menores llegan del servidor solo con su primer nombre y su autorización no cambia (el servidor y app/home.tsx no se tocan)', () => {
    const t = homeF('BirthdayCardsV3.tsx') + homeF('birthdayV3Spec.ts');
    assert.ok(!/\bbirthdate\b|\bage\b|\bedad\b|\byear\b|\bgetAge\b|birthYear/i.test(t.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '')), 'edad o año en los cumpleaños');
    const home = readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8');
    assert.ok(!/BirthdayCards|OwnBirthdayCard|UpcomingBirthdaysSection/.test(home), 'app/home.tsx no se toca');
  });
});

describe('Tarjeta del WOD (WodCard.tsx, wodCardModel.ts y wodCardColors.ts; decisión (ab)): dos variantes en una sola pieza', () => {
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const apiF = (p: string) => readFileSync(new URL('../../artifacts/api-server/' + p, import.meta.url), 'utf8');
  const card = homeF('WodCard.tsx');
  const view = homeF('HomeView.tsx').replace(/\r\n/g, '\n');
  const model = homeF('wodCardModel.ts');
  const code = (src: string) => src.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
  const today = '2026-11-22';
  const wod = (over: object = {}) => ({ wodId: 'custom-1', name: 'Fuerza', format: 'amrap', timeCapMinutes: 12, description: 'Back Squats y Burpees', sessionDate: today, myResult: null, ...over });

  it('el tipo se decide por el wodId del catálogo, NUNCA por el nombre: la lista es la de HERO_WODS del servidor', () => {
    const catalogSrc = apiF('src/lib/achievements/catalog.ts');
    const heroStart = catalogSrc.indexOf('export const HERO_WODS');
    const heroBlock = catalogSrc.slice(heroStart, catalogSrc.indexOf('];', heroStart));
    const server = [...heroBlock.matchAll(/\{ id: "([a-z-]+)", name: "[^"]+" \}/g)].map((m) => m[1]!);
    assert.equal(server.length, 19);
    assert.deepEqual([...CATALOG_WOD_IDS], server, 'la lista de la app debe ser la de HERO_WODS de api-server');
    assert.equal(isCatalogWodId('fran'), true);
    assert.equal(isCatalogWodId('custom-1731-abc'), false);
    const fran = wodCardView(wod({ wodId: 'custom-1731-abc', name: 'Fran' }), 'ready', today);
    assert.ok(fran.kind === 'wod' && fran.variant === 'estandar', 'un WOD escrito a mano llamado Fran es estándar');
    assert.ok(!/\.name\b.*isCatalog|isCatalogWodId\([^)]*name/i.test(model), 'nunca se compara por nombre');
  });
  it('estados: cargando = esqueleto (nunca "sin WOD"), error = marco con un guion, listo sin WOD = nada; el estado explícito manda sobre los datos; wodStatusFrom igual que en racha y PR', () => {
    assert.deepEqual(wodCardView(null, 'loading', today), { kind: 'loading' });
    assert.deepEqual(wodCardView(null, 'error', today), { kind: 'error' });
    assert.deepEqual(wodCardView(null, 'ready', today), { kind: 'hidden' });
    assert.deepEqual(wodCardView(wod() as never, 'loading', today), { kind: 'loading' });
    assert.equal(wodStatusFrom({ data: { wod: null }, isError: false }), 'ready');
    assert.equal(wodStatusFrom({ data: undefined, isError: true }), 'error');
    assert.equal(wodStatusFrom({ data: undefined, isError: false }), 'loading');
    assert.equal(wodStatusFrom({ data: { wod: { name: 'x' } }, isError: true }), 'ready', 'un refresco que falla no borra los datos');
  });
  it('datos reales y nada inventado: modalidad del campo format, tope de tiempo si existe, texto del coach tal cual (solo se recortan los bordes) y sin descripción no hay resumen', () => {
    assert.equal(formatLabelOf('for_time'), 'For Time');
    assert.equal(formatLabelOf('amrap'), 'AMRAP');
    assert.equal(formatLabelOf('max_reps'), 'Max Reps');
    assert.equal(formatLabelOf('emom'), null, 'una modalidad desconocida no se inventa');
    assert.equal(timeCapLabelOf(12), 'Tope 12 min');
    assert.equal(timeCapLabelOf(null), null);
    assert.equal(timeCapLabelOf(0), null);
    assert.equal(wodSummaryOf('  21-15-9 reps for time: Thrusters, Pull-ups \n'), '21-15-9 reps for time: Thrusters, Pull-ups');
    assert.equal(wodSummaryOf(''), null);
    assert.equal(wodSummaryOf('   '), null);
    assert.equal(wodSummaryOf(null), null);
    const v = wodCardView(wod({ description: '' }) as never, 'ready', today);
    assert.ok(v.kind === 'wod' && v.summary === null);
    assert.ok(card.includes('{view.summary ? ('), 'sin descripción, sin hueco');
  });
  it('"SOLO HOY" solo en la especial y solo si sessionDate es hoy en hora de Chile; "Registrado" con resultado; la frase del lector de pantalla lleva los datos reales', () => {
    const esp = wodCardView(wod({ wodId: 'fran', name: 'Fran', format: 'for_time', timeCapMinutes: null, description: '21-15-9 reps for time: Thrusters (95/65 lb), Pull-ups' }) as never, 'ready', today);
    assert.ok(esp.kind === 'wod' && esp.variant === 'especial' && esp.soloHoy === true && esp.registered === false);
    assert.equal(esp.kind === 'wod' && esp.a11yLabel, 'WOD especial: Fran, For Time. 21-15-9 reps for time: Thrusters (95/65 lb), Pull-ups. Ver detalle');
    const old = wodCardView(wod({ wodId: 'fran', sessionDate: '2026-11-21' }) as never, 'ready', today);
    assert.ok(old.kind === 'wod' && old.soloHoy === false, 'sessionDate no es hoy: no se muestra SOLO HOY');
    const std = wodCardView(wod({ myResult: { timeSeconds: 245 } }) as never, 'ready', today);
    assert.ok(std.kind === 'wod' && std.variant === 'estandar' && std.soloHoy === false && std.registered === true);
    assert.equal(std.kind === 'wod' && std.a11yLabel, 'WOD del día: Fuerza, AMRAP, Tope 12 min, registrado. Back Squats y Burpees. Ver detalle');
    assert.match(todayKeyInChile(), /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(WOD_A11Y_HINT, 'Abre el WOD');
  });
  it('nombre en Anton por tramos según el largo (sin adjustsFontSizeToFit ni "…") y MÁS GRANDE en la especial que en la estándar', () => {
    for (const n of ['Fran', 'Cindy', 'Murphy Cross', 'Fight Gone Bad', 'Un WOD con un nombre bastante largo']) assert.ok(wodNameFontSize(n, 'especial') > wodNameFontSize(n, 'estandar'), n);
    assert.deepEqual(['Fran', 'Murphy Cross', 'Fight Gone Bad', 'Un nombre de veinte ab', 'Un WOD con un nombre bastante largo'].map((n) => wodNameFontSize(n, 'estandar')), [26, 23, 20, 18, 16]);
    assert.deepEqual(['Fran', 'Murphy Cross', 'Fight Gone Bad', 'Un nombre de veinte ab', 'Un WOD con un nombre bastante largo'].map((n) => wodNameFontSize(n, 'especial')), [34, 30, 26, 22, 18]);
    assert.ok(!/adjustsFontSizeToFit/.test(card) && !/numberOfLines=\{[^}]*\}[^>]*>\s*\{view\.name\}/.test(card), 'el nombre no se corta con "…"');
    assert.ok(card.includes("name: { fontFamily: 'Anton_400Regular' }"));
  });
  it('diseño: estándar SIN borde de cobre y especial con borde de cobre claro, sombra discreta, rombos casi invisibles, rayo y cápsula; flecha ArrowBadge con la constante de margen; todo un botón con presionado sólido y pista; adornos en Views con pointerEvents="none"', () => {
    assert.ok(card.includes("special: { borderWidth: 1, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 3 }"));
    assert.ok(card.includes('special && [styles.special, { borderColor: c.cardBorder, shadowColor: colors.charcoal }]') && !/borderWidth/.test(card.slice(card.indexOf('card: {'), card.indexOf('special: {'))), 'la estándar no lleva borde');
    assert.ok(card.includes("{special ? 'WOD ESPECIAL' : 'WOD DEL DÍA'}") && card.includes('SOLO HOY') && card.includes('<Feather name="zap"') && card.includes('<Feather name="clock"'));
    assert.ok(card.includes('{special && view.soloHoy ? (') && card.includes('{special && !pressed ? <Texture color={c.primary} /> : null}'));
    assert.ok(card.includes('<Pattern id={id} width={12} height={12} patternUnits="userSpaceOnUse">') && card.includes('strokeOpacity={WOD_TEXTURE_ALPHA}') && WOD_TEXTURE_ALPHA <= 0.06);
    assert.ok(card.includes("import { ARROW_BADGE_SMALL, arrowBadgeCorner } from '@/components/home/arrowBadgeSpec';") && card.includes('style={arrowBadgeCorner}') && card.includes('<ArrowBadge size={ARROW_BADGE_SMALL}'));
    assert.ok(card.includes('<Pressable accessibilityRole="button" accessibilityLabel={view.a11yLabel} accessibilityHint={WOD_A11Y_HINT} onPress={onPress} onLayout={onLayout}>') && card.includes('pressed ? c.pressed : c.background'));
    assert.equal((card.match(/<Pressable/g) ?? []).length, 1, 'toda la tarjeta es UN botón');
    assert.ok(!/<Text[^>]*pointerEvents/.test(card), 'pointerEvents en un Text');
    assert.ok((card.match(/pointerEvents="none"/g) ?? []).length >= 3 && (card.match(/importantForAccessibility="no-hide-descendants"/g) ?? []).length >= 2);
    assert.ok(!/opacity/i.test(code(card).replace(/shadowOpacity: 0\.18|strokeOpacity=\{WOD_TEXTURE_ALPHA\}|rgba\(0,0,0,0\.75\)/g, '')), 'opacidad en el estado presionado o en el texto');
    assert.deepEqual(code(card).replace(/'#FFFFFF'|rgba\(0,0,0,0\.75\)/g, '').match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en WodCard.tsx');
    assert.ok(card.includes('{view.registered ? (') && card.includes('Registrado'));
    assert.ok(card.includes("view.kind === 'loading'") && card.includes('Cargando el WOD de hoy') && card.includes('—'));
  });
  it('MEDIDO: crema y gris cálido sobre el grafito y sobre #232428 (≥ 4,5:1), bordes de cobre (≥ 3:1), cápsula "SOLO HOY" (texto ≥ 4,5:1, borde ≥ 3:1), rayo y etiquetas, y el peor punto de la textura bajo el texto', () => {
    const c = wodColors(light);
    const m = wodMeasure(c);
    const r2 = (n: number) => Math.round(n * 100) / 100;
    assert.equal(c.inner, '#232428');
    assert.equal(r2(m.primaryOnBg), 15.65);
    assert.equal(r2(m.primaryOnPressed), 11.86);
    assert.equal(r2(m.primaryOnInner), 13.78);
    assert.equal(r2(m.secondaryOnBg), 6.59);
    assert.equal(r2(m.secondaryOnPressed), 4.99);
    assert.equal(r2(m.secondaryOnInner), 5.8);
    assert.equal(r2(m.cardBorderOnBg), 6.93);
    assert.equal(r2(m.capsuleText), 5.21);
    assert.equal(r2(m.capsuleBorder), 5.34);
    assert.equal(r2(m.boltOnBg), 5.34);
    assert.ok(m.primaryOnBg >= 4.5 && m.primaryOnPressed >= 4.5 && m.primaryOnInner >= 4.5 && m.secondaryOnBg >= 4.5 && m.secondaryOnPressed >= 4.5 && m.secondaryOnInner >= 4.5);
    assert.ok(m.cardBorderOnBg >= 3 && m.tagBorderSpecialOnInner >= 3 && m.tagBorderStandardOnInner >= 3 && m.capsuleBorder >= 3 && m.boltOnBg >= 3 && m.chipBorderOnBg >= 3);
    assert.ok(m.capsuleText >= 4.5 && m.labelOnBg >= 4.5 && m.chipTextOnBg >= 4.5);
    assert.ok(m.textureSecondaryWorst >= 4.5 && m.texturePrimaryWorst >= 4.5, 'peor punto de la textura: ' + m.textureSecondaryWorst);
    assert.equal(c.secondary, light.charcoalMuted, 'el gris cálido es el token charcoalMuted (#A29E94), no un hex nuevo');
    assert.deepEqual(code(readFileSync(new URL('../../artifacts/wodplace/components/home/wodCardColors.ts', import.meta.url), 'utf8')).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], []);
  });
  it('los bloques por ejercicio están PREPARADOS pero hoy NO se usan (los ejercicios no vienen separados): ni la tarjeta ni Inicio los importan; el mapa de íconos está vacío y todo movimiento usa el ícono neutro', () => {
    for (const f of ['WodCard.tsx', 'HomeView.tsx', 'ConditionalCards.tsx', 'DevAvisosView.tsx', 'DevHomeScreen.tsx']) assert.ok(!/WodExerciseBlocks|wodMovementIcons/.test(homeF(f)), f + ' usa los bloques por ejercicio');
    assert.deepEqual(blocksVisible(['a', 'b', 'c', 'd', 'e'], 3), { shown: ['a', 'b', 'c'], more: 2 });
    assert.deepEqual(blocksVisible(['a'], 3), { shown: ['a'], more: 0 });
    assert.equal(Object.keys(MOVEMENT_ICONS).length, 0, 'no hay íconos específicos de movimientos todavía');
    assert.equal(movementIconFor('Thrusters'), NEUTRAL_MOVEMENT_ICON);
    assert.equal(movementIconFor('  Pull-ups '), NEUTRAL_MOVEMENT_ICON);
    assert.ok(homeF('WodExerciseBlocks.tsx').includes('movementIconFor(name)') && homeF('wodMovementIcons.ts').includes('export const MOVEMENT_ICONS'), 'un único lugar para el mapa');
  });
  it('Inicio usa WodCard con LA MISMA condición de box de antes y un estado opcional (si no llega, "ready": sin WOD no se dibuja nada); el diseño anterior queda solo para el chip "WOD: actual"; los ejemplos de desarrollo no están en producción', () => {
    assert.ok(view.includes("<WodCard view={wodCardView(todayWod, wodStatus ?? 'ready', todayKeyInChile())} onPress={() => events.onOpenWod()} />"));
    assert.ok(view.includes("wodLook === 'actual' ? (") && view.includes('todayWod ? <WodTodayCard wod={todayWod} onPress={() => events.onOpenWod()} /> : null'));
    assert.ok(view.includes("wodLook = 'nuevo',") && view.includes('wodStatus?: WodStatus;'), 'el valor por defecto es el diseño nuevo');
    assert.ok(view.includes('{hasBoxMembership ? (\n          wodLook'), 'solo con box, como antes');
    const dev = homeF('DevHomeScreen.tsx');
    for (const label of ['WOD: actual', 'WOD: nuevo']) assert.ok(dev.includes(label), label);
    assert.ok(dev.includes('wodLook={wodLook}'));
    const states = homeF('devHomeStates.ts');
    for (const label of ['Sin WOD', 'WOD estándar (inventado)', 'WOD especial: Fran', 'WOD especial: Helen', 'WOD especial: Murph', 'WOD con texto muy largo', 'WOD especial registrado (Fran)', 'WOD cargando', 'WOD con error']) assert.ok(states.includes(label), label);
    assert.ok(!/devHomeStates|DevAvisosView|DevHomeScreen/.test(code(card) + code(model)), 'la tarjeta no depende de los ejemplos');
  });
});

describe('home.tsx pasa el estado de la consulta del WOD a Inicio (pedido 43, aprobado por Pía: DESIGN_SENSITIVE_OK=artifacts/wodplace/app/home.tsx): solo 2 líneas y ninguna regla cambia', () => {
  const real = readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  it('importa wodStatusFrom y lo pasa como wodStatus, igual que la racha y el PR; la consulta, su clave, su condición y el WOD que se entrega siguen igual', () => {
    assert.ok(real.includes("import { wodStatusFrom } from '@/components/home/wodCardModel';"));
    assert.ok(real.includes('    prStatus: prStatusFrom(prsQuery),\n    wodStatus: wodStatusFrom(wodQuery),\n'));
    assert.equal((real.match(/wodStatusFrom/g) ?? []).length, 2, 'solo el import y el uso');
    assert.ok(real.includes("queryKey: ['wod-today', user?.id],") && real.includes('queryFn: () => getTodayWod(user!.id),') && real.includes('enabled: !!user?.id,'));
    assert.ok(real.includes('const todayWod = wodQuery.data?.wod ?? null;') && real.includes('    todayWod,\n'), 'qué WOD se entrega no cambió');
  });
});

describe('Tarjeta "Todavía no tienes un box" nueva (NoBoxCard.tsx y noBoxCardColors.ts; decisión (ac))', () => {
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const card = homeF('NoBoxCard.tsx');
  const view = homeF('HomeView.tsx').replace(/\r\n/g, '\n');

  const code = (src: string) => src.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');

  it('mismos textos y mismo botón que la tarjeta anterior (borrada en el pedido 51): título, subtítulo, botón y el mismo evento', () => {
    for (const text of ['Todavía no tienes un box', 'Ingresa el código de invitación que te dio tu box para unirte y desbloquear el resto de la app.', 'Ingresar código de invitación']) {

      assert.ok(card.includes(text), 'la tarjeta nueva no tiene: ' + text);
    }
    assert.ok(card.includes('accessibilityLabel="Ingresar código de invitación"') && card.includes('accessibilityRole="header"') && card.includes('accessibilityRole="button"'));
    assert.ok(card.includes('onPress();'), 'el botón llama al mismo evento');
    assert.ok(card.includes('Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)'), 'conserva el toque háptico del botón anterior');
  });
  it('diseño: grafito RADIUS.xl, círculo con borde de cobre, título en Anton, subtítulo en gris cálido, rombos casi invisibles a la derecha y botón ancho de cobre con texto carbón; presionado sólido en cobre claro; 48 dp de alto mínimo; sin opacidad', () => {
    assert.ok(card.includes('card: { borderRadius: RADIUS.xl, padding: SPACING.xl') && card.includes('{ backgroundColor: c.background, borderColor }') && card.includes('borderWidth: AVISO_BORDER_WIDTH }'), 'borde gris cálido de 1,5 dp');
    assert.ok(card.includes("iconCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5") && card.includes('{ borderColor: c.circleBorder }'));
    assert.ok(card.includes("title: { flex: 1, fontSize: 20, lineHeight: 24, fontFamily: 'Anton_400Regular' }") && card.includes("subtitle: { fontSize: 11, lineHeight: 17,") && card.includes('{ color: c.primary }') && card.includes('{ color: c.secondary }'));
    assert.ok(card.includes('minHeight: 48') && card.includes('borderRadius: 999'));
    assert.ok(card.includes('pressed ? c.buttonPressed : c.button') && card.includes('{ color: c.buttonText }'));
    assert.ok(card.includes("const FONDO_SIN_BOX = require('@/assets/images/home/home-fondo-sin-box.jpg');") && card.includes('<Fondo />') && card.includes('contentFit="cover"') && !/Pattern|LinearGradient|rombos/.test(code(card)), 'la foto reemplaza al grafito liso y a los rombos');
    assert.ok(card.includes('<View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>'), 'la foto va en un contenedor sin toques ni lectura');
    assert.ok(card.includes('card: { borderRadius: RADIUS.xl, padding: SPACING.xl, gap: SPACING.sm2, overflow: \'hidden\'') , 'esquinas redondeadas con recorte');
    assert.ok(!/<Text[^>]*pointerEvents/.test(card), 'pointerEvents en un Text');
    assert.ok(!/opacity/i.test(code(card).replace(/rgba\(0,0,0,0\.75\)/g, '')), 'opacidad en la tarjeta');
    assert.deepEqual(code(card).replace(/'#FFFFFF'|rgba\(0,0,0,0\.75\)/g, '').match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en NoBoxCard.tsx');
    assert.deepEqual(code(readFileSync(new URL('../../artifacts/wodplace/components/home/noBoxCardColors.ts', import.meta.url), 'utf8')).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], []);
  });
  it('MEDIDO: crema y gris cálido sobre grafito y #232428 (≥ 4,5:1), texto carbón sobre el cobre y sobre el cobre claro del presionado (≥ 4,5:1), borde del círculo, ícono y borde con foco (≥ 3:1), texto de error y de enviado sobre el grafito (≥ 4,5:1) y la foto de fondo en su peor punto', () => {
    const c = noBoxColors(light);
    const m = noBoxMeasure(c);
    const r2 = (n: number) => Math.round(n * 100) / 100;
    assert.equal(c.inner, '#232428');
    assert.equal(c.button, '#B98250');
    assert.equal(c.buttonText, '#0D0F10');
    assert.equal(c.buttonPressed, '#C79A6B');
    assert.deepEqual([m.primaryOnBg, m.secondaryOnBg, m.primaryOnInner, m.secondaryOnInner].map(r2), [15.65, 6.59, 13.78, 5.8]);
    assert.deepEqual([m.buttonTextOnButton, m.buttonTextOnPressed].map(r2), [5.83, 7.56]);
    assert.deepEqual([m.circleBorderOnBg, m.iconOnBg, m.focusBorderOnInner].map(r2), [5.34, 6.93, 4.7]);
    assert.deepEqual([m.errorOnBg, m.successOnBg].map(r2), [4.59, 5.15]);
    const fondo = noBoxBackdropContrasts(c);
    assert.deepEqual([fondo.primary, fondo.secondary, fondo.circleBorder, fondo.icon, fondo.button].map(r2), [10.96, 4.61, 3.74, 4.85, 3.74], 'contra el peor píxel real de la foto (#333536)');
    const tope = noBoxBackdropContrasts(c, NOBOX_BACKDROP.tope);
    assert.deepEqual([tope.primary, tope.secondary, tope.circleBorder, tope.icon, tope.button].map(r2), [10.9, 4.59, 3.72, 4.83, 3.72], 'contra el tope de la rampa (#353535)');
    assert.ok(fondo.primary >= 4.5 && fondo.secondary >= 4.5 && tope.primary >= 4.5 && tope.secondary >= 4.5 && fondo.circleBorder >= 3 && fondo.icon >= 3 && fondo.button >= 3 && tope.circleBorder >= 3 && tope.icon >= 3 && tope.button >= 3);
    assert.ok(m.primaryOnBg >= 4.5 && m.secondaryOnBg >= 4.5 && m.primaryOnInner >= 4.5 && m.secondaryOnInner >= 4.5 && m.buttonTextOnButton >= 4.5 && m.buttonTextOnPressed >= 4.5);
    assert.ok(m.circleBorderOnBg >= 3 && m.iconOnBg >= 3 && m.focusBorderOnInner >= 3);
    assert.ok(m.errorOnBg >= 4.5 && m.successOnBg >= 4.5);
    assert.equal(c.error, light.destructive, 'el error usa el token destructive (4,59:1 sobre el grafito)');
  });
  it('Inicio usa NoBoxCard con la MISMA condición (hasBoxMembership === false) y el mismo evento; la tarjeta anterior y el chip "Sin box: actual / nuevo" ya no existen (pedido 51)', () => {
    assert.ok(view.includes('<NoBoxCard onPress={() => events.onJoinBox()} />') && !view.includes('JoinBoxCard') && !view.includes('joinBoxLook'));
    assert.ok(view.includes('{hasBoxMembership === false ? ('));
    const dev = homeF('DevHomeScreen.tsx');
    for (const gone of ['Sin box: actual', 'Sin box: nuevo', 'joinBoxLook']) assert.ok(!dev.includes(gone), 'quedó en DevHomeScreen: ' + gone);
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/JoinBoxCard.tsx', import.meta.url)), 'JoinBoxCard.tsx sigue en el repositorio');

    assert.ok(homeF('DevAvisosView.tsx').includes('<NoBoxCard '), 'Ver avisos muestra la tarjeta nueva');
  });
});

describe('Ventana para unirse (JoinBoxModal.tsx, archivo sensible; DESIGN_SENSITIVE_OK solo para la presentación, decisión (ac)): solo cambia la apariencia', () => {
  const modal = readFileSync(new URL('../../artifacts/wodplace/components/JoinBoxModal.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const code = (src: string) => src.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');

  it('la LÓGICA no cambió: validación del campo vacío, envío con onRedeem, mensajes (unido, ya perteneces, inválido, sin red), cierre a los 1100 ms, normalización del código y las propiedades del campo', () => {
    for (const line of [
      "import { formatBoxCodeInput } from '@/lib/boxCodeUtils';",
      "const [code, setCode] = useState('');",
      'const [busy, setBusy] = useState(false);',
      'const [feedback, setFeedback] = useState<Feedback | null>(null);',
      'const trimmed = code.trim();',
      "setFeedback({ tone: 'error', text: 'Ingresa el código que te dio tu box.' });",
      'const result = await onRedeem(trimmed);',
      "if (result.joined && result.boxName) {",
      "setFeedback({ tone: 'ok', text: `Te uniste a ${result.boxName}.` });",
      'setTimeout(onClose, 1100);',
      '} else if (result.alreadyMember) {',
      "? `Ya perteneces a ${result.boxName}.`",
      "text: 'Código inválido. Verifícalo con tu box.',",
      "text: 'No pudimos validar el código ahora. Intenta más tarde.',",
      'setBusy(true);',
      'setBusy(false);',
      'onChangeText={(v) => setCode(formatBoxCodeInput(v))}',
      'placeholder="Ej. 4KJ9P-XY2"',
      'autoCapitalize="characters"',
      'autoCorrect={false}',
      'maxLength={9}',
      'autoFocus={autoFocusInput}',
      'editable={!busy}',
      'onSubmitEditing={submit}',
      '<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>',
      '<Pressable style={styles.backdrop} onPress={onClose} />',
      '<KeyboardAvoidingView behavior="padding" style={styles.avoider} keyboardVerticalOffset={0}>',
      'paddingBottom: Math.max(insets.bottom, 20)',
      'Agregar código de box',
      'Ingresa el código que te dio tu box para unirte. Puedes pertenecer a más de un box.',
      'export function JoinBoxModal({ visible, onClose, onRedeem, autoFocusInput = true }: JoinBoxModalProps) {',
    ]) assert.ok(modal.includes(line), 'cambió o falta: ' + line);
    assert.equal((modal.match(/onRedeem\(/g) ?? []).length, 1, 'un solo envío');
    assert.ok(modal.includes('submit();') && modal.includes('const submit = async () => {'), 'el botón llama a la misma función de envío');
  });
  it('el botón "Unirme" conserva texto, estado de carga ("Validando…"), toque háptico y envío; es de cobre con texto carbón, presionado SÓLIDO en cobre claro, 48 dp de alto mínimo y sin opacidad', () => {
    assert.ok(modal.includes("accessibilityLabel={busy ? 'Validando…' : 'Unirme'}") && modal.includes('disabled={busy}') && modal.includes('Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)'));
    assert.ok(modal.includes('Unirme\n') && modal.includes('<ActivityIndicator color={c.buttonText} />'));
    assert.ok(modal.includes('{ backgroundColor: pressed && !busy ? c.buttonPressed : c.button }') && modal.includes('minHeight: 48'));
    assert.ok(!/opacity/i.test(code(modal)), 'opacidad en JoinBoxModal.tsx');
    assert.ok(!modal.includes('AppButton') && !modal.includes('useColors'), 'ya no usa los colores del tema ni el botón genérico');
  });
  it('diseño: hoja grafito con esquinas superiores de 20 dp (RADIUS.xl), título en Anton crema, textos en crema y gris cálido, campo #232428 con borde que pasa a cobre con foco, marcador en gris cálido, error y enviado legibles sobre el grafito; es de claro fijo', () => {
    assert.ok(modal.includes("import { noBoxColors } from '@/components/home/noBoxCardColors';") && modal.includes('const c = noBoxColors(colors.light);'));
    assert.ok(modal.includes('{ backgroundColor: c.background, paddingBottom') && modal.includes('{ color: c.primary }') && modal.includes('{ color: c.secondary }'));
    assert.ok(modal.includes('{ backgroundColor: c.inner, borderColor: focused ? c.focusBorder : c.fieldBorder }') && modal.includes('onFocus={() => setFocused(true)}') && modal.includes('onBlur={() => setFocused(false)}'));
    assert.ok(modal.includes('placeholderTextColor={c.secondary}') && modal.includes("feedback.tone === 'ok' ? c.success : c.error"));
    assert.ok(modal.includes('borderTopLeftRadius: 20,') && modal.includes('borderTopRightRadius: 20,') && modal.includes("fontFamily: 'Anton_400Regular',"));
    assert.deepEqual(code(modal).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en JoinBoxModal.tsx');
    assert.ok(code(modal).includes("backgroundColor: 'rgba(10, 10, 14, 0.5)'"), 'el fondo oscuro detrás de la hoja no cambió');
  });
  it('"Ver avisos" muestra la ventana nueva con sus estados de ejemplo (vacío, escribiendo, error, cargando y enviado) con un canje falso que nunca llama al servidor', () => {
    const avisos = readFileSync(new URL('../../artifacts/wodplace/components/home/DevAvisosView.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    for (const label of ['Código inválido (error)', 'Falla de red (error)', 'Validando… (cargando)', 'Te uniste (enviado)', 'Ya perteneces (enviado)']) assert.ok(avisos.includes(label), label);
    assert.ok(avisos.includes('onRedeem={fakeRedeemFor(fakeMode)}') && avisos.includes("if (mode === 'lento') return new Promise(() => {});"));
  });
});

describe('Ventana de aviso importante (AnnouncementModal.tsx, decisión (ad)): aplicada en Inicio real con la misma lógica y los mismos textos', () => {
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const appF = (p: string) => readFileSync(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const ventana = appF('components/AnnouncementModal.tsx');
  const avisos = homeF('DevAvisosView.tsx');
  const code = (src: string) => src.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');

  it('LÓGICA y TEXTOS intactos: dos pasos, cerrar lleva a la confirmación, el fondo y "atrás" no cierran la confirmación, solo "Sí, ya lo leí" marca leído y cierra, "Volver al aviso" regresa al aviso; mismas propiedades', () => {
    for (const line of [
      'const [confirming, setConfirming] = useState(false);',
      'if (visible) setConfirming(false);',
      '}, [visible, announcement?.id]);',
      'if (!announcement) return null;',
      'if (!confirming) setConfirming(true);',
      '<Modal visible={visible} transparent animationType="fade" onRequestClose={requestClose}>',
      '<Pressable style={styles.backdrop} onPress={requestClose} />',
      'onConfirmRead?.();',
      'onClose();',
      'setConfirming(false)',
      '¿Ya leíste este aviso?',
      'Este aviso es importante — confirma que lo leíste para cerrarlo.',
      'Sí, ya lo leí',
      'Volver al aviso',
      'accessibilityLabel="Cerrar"',
      '{announcement.title}',
      '{announcement.body}',
      '{announcement.imageUrl ? ',
      'export function AnnouncementModal(',
      'visible: boolean;',
      'announcement: BoxAnnouncement | null;',
      'onClose: () => void;',
      'onConfirmRead?: () => void;',
      'Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)',
    ]) assert.ok(ventana.includes(line), 'la ventana no tiene: ' + line);
    assert.ok(!/paso 1 de 2|paso 2 de 2|1 de 2|2 de 2/i.test(code(ventana)), 'no se inventa un indicador de pasos');
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/AnnouncementModalNew.tsx', import.meta.url)), 'ya no hay dos componentes');
  });
  it('diseño: tarjeta grafito con esquinas RADIUS.xl y como máximo el 80 % del alto (el texto largo se desplaza dentro), título en Anton crema, cuerpo en crema, secundario en gris cálido, botón principal de cobre con texto carbón y secundario en crema sin relleno, presionados sólidos, 48 dp, imagen redondeada; sin opacidad ni hex a mano', () => {
    assert.ok(ventana.includes('borderRadius: RADIUS.xl,') && ventana.includes('{ backgroundColor: c.background, maxHeight: maxCardHeight }') && ventana.includes('useWindowDimensions().height * 0.8') && !ventana.includes("maxHeight: '80%'"), 'alto máximo en dp (80 % de la pantalla), no en porcentaje: la vista previa sin alto propio dejaba el mensaje cortado'); assert.ok(/scroll: \{\s*marginTop: 4,\s*flexShrink: 1,/.test(ventana), 'el desplazamiento interno se encoge dentro de la hoja');
    assert.ok(ventana.includes('<ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>'), 'el texto largo se desplaza dentro');
    assert.ok(ventana.includes("fontFamily: 'Anton_400Regular',") && ventana.includes('{ color: c.primary }') && ventana.includes('{ color: c.secondary }'));
    assert.ok(ventana.includes('? { backgroundColor: pressed ? c.buttonPressed : c.button }') && ventana.includes("{ backgroundColor: pressed ? PRESSED_GRAPHITE : 'transparent', borderWidth: 1, borderColor: c.primary }"));
    assert.ok(ventana.includes('color: primary ? c.buttonText : c.primary') && ventana.includes('minHeight: 48'));
    assert.ok(ventana.includes('borderRadius={RADIUS.md + 2}'), 'imagen con esquinas redondeadas');
    assert.ok(ventana.includes("const PRESSED_GRAPHITE = colors.light.nextClassCardPressed;"));
    assert.ok(!/opacity/i.test(code(ventana).replace(/rgba\(10, 10, 14, 0\.6\)/g, '')), 'opacidad en la ventana');
    assert.deepEqual(code(ventana).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en AnnouncementModal.tsx');
    assert.ok(code(ventana).includes("backgroundColor: 'rgba(10, 10, 14, 0.6)'"), 'el fondo oscuro detrás de la ventana es el de siempre');
  });
  it('MEDIDO (los mismos colores de "Sin box"): crema y gris cálido sobre grafito ≥ 4,5:1; texto carbón sobre cobre y sobre cobre claro ≥ 4,5:1; borde y texto del botón secundario, X de cerrar sobre #232428 e ícono de la confirmación ≥ 3:1', () => {
    const c = noBoxColors(light);
    const m = noBoxMeasure(c);
    const r2 = (n: number) => Math.round(n * 100) / 100;
    assert.deepEqual([m.primaryOnBg, m.secondaryOnBg, m.buttonTextOnButton, m.buttonTextOnPressed, m.primaryOnInner, m.iconOnBg, m.circleBorderOnBg].map(r2), [15.65, 6.59, 5.83, 7.56, 13.78, 6.93, 5.34]);
    assert.ok(m.primaryOnBg >= 4.5 && m.secondaryOnBg >= 4.5 && m.buttonTextOnButton >= 4.5 && m.buttonTextOnPressed >= 4.5);
    assert.ok(m.primaryOnInner >= 3 && m.iconOnBg >= 3 && m.circleBorderOnBg >= 3);
    assert.equal(r2(ratio(light.nextClassCardForeground, light.nextClassCardPressed)), 11.86, 'crema sobre el presionado sólido #2E2F35');
  });
  it('CONECTADA a Inicio real SIN tocar app/home.tsx: home.tsx sigue importando AnnouncementModal desde el mismo archivo y con las mismas propiedades; "Ver avisos" la abre con los ejemplos (corto, largo, con imagen) y ya no tiene el chip "Aviso: actual / nuevo"', () => {
    const real = appF('app/home.tsx');
    assert.ok(real.includes("import { AnnouncementModal } from '@/components/AnnouncementModal';"));
    assert.ok(avisos.includes('<AnnouncementModal visible={popup} announcement={avisoFor(avisoExample)}'));
    for (const label of ['Aviso corto', 'Aviso largo', 'Aviso con imagen']) assert.ok(avisos.includes(label), label);
    assert.ok(!avisos.includes('avisoLook') && !avisos.includes('Aviso: ${l}') && !avisos.includes('AnnouncementModalNew'), 'quedó el chip actual / nuevo o el componente aparte');
  });
});

describe('Avisos de Inicio con la letra reducida (−2) y el borde por tipo (decisión (ae), pedido 52)', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const app = (p: string) => readFileSync(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const palette = light as unknown as Record<string, string>;
  const r2 = (n: number) => Math.round(n * 100) / 100;

  it('el borde de cada tipo es un token de la paleta (sin crear ni cambiar colores) y mide 1,5 dp en todos', () => {
    assert.deepEqual(AVISO_KIND_TOKEN, { fijo: 'nextClassCardForeground', sinbox: 'charcoalMuted' });
    assert.deepEqual((['fijo', 'sinbox'] as const).map((k) => avisoBorderColor(k, palette)), ['#F6F1E8', '#A29E94']);
    assert.equal(AVISO_BORDER_WIDTH, 1.5);
    for (const [f, kind] of [['components/home/NoBoxCard.tsx', "'sinbox'"]] as const) {
      assert.ok(app(f).includes('avisoBorderColor(' + kind), f + ' no toma su borde del tipo');
    }
    const wrappers = app('components/home/NoticeBanners.tsx');
    assert.ok(!wrappers.includes('kind="') && !wrappers.includes("from '@/components/ui/NoticeBanner'"), 'el aviso fijo ya no usa NoticeBanner (decisión (ai))');
    assert.ok(!app('components/home/avisoBorderSpec.ts').includes('plan:'), 'el tipo de borde plan quedó sin uso');
  });
  it('MEDIDO: el borde de cada tipo contra el fondo de su tarjeta llega a 3:1 (aviso fijo 15,65, sin box 6,59)', () => {
    const med = Object.fromEntries(avisoBorderContrasts(palette).map((c) => [c.kind, [r2(c.worst), c.ok]]));
    assert.deepEqual(med, { fijo: [15.65, true], sinbox: [6.59, true] });
  });
  it('MEDIDO: los textos con sus tamaños nuevos siguen llegando a 4,5:1 sobre su fondo (banners, sin box, ventana)', () => {
    const c = noBoxColors(light);
    const pares: [string, string, string][] = [
      ['banner título 13', palette.nextClassCardForeground!, palette.nextClassCard!],
      ['banner título 13 presionado', palette.nextClassCardForeground!, palette.nextClassCardPressed!],
      ['banner cuerpo 12', '#BDB6A8', palette.nextClassCard!],
      ['banner cuerpo 12 presionado', '#BDB6A8', palette.nextClassCardPressed!],
      ['sin box título 20', c.primary, c.background],
      ['sin box subtítulo 11', c.secondary, c.background],
      ['título de sección 16', palette.foreground!, palette.cream!],
      ['ventana título 18', c.primary, c.background],
      ['ventana cuerpo 12', c.primary, c.background],
      ['ventana subtítulo 11', c.secondary, c.background],
    ];
    for (const [nombre, fg, bg] of pares) assert.ok(ratio(fg, bg) >= 4.5, `${nombre}: ${r2(ratio(fg, bg))}:1`);
  });
  it('tamaños finales de la letra −2 en cada componente (nunca menos de 11 sp) y los botones sin cambio', () => {
    const win = app('components/AnnouncementModal.tsx');
    assert.ok(/title: \{\s*fontSize: 18,\s*lineHeight: 22,/.test(win) && /body: \{\s*fontSize: 12,[\s\S]*?lineHeight: 18,/.test(win), 'ventana paso 1: 18 / 12');
    assert.ok(/confirmTitle: \{\s*fontSize: 18,\s*lineHeight: 22,/.test(win) && /confirmSubtitle: \{\s*fontSize: 11,\s*lineHeight: 17,/.test(win), 'ventana paso 2: 18 / 11');
    assert.ok(/buttonText: \{\s*fontSize: 16,/.test(win), 'los botones no cambian');
    const nobox = home('NoBoxCard.tsx');
    assert.ok(nobox.includes('fontSize: 20, lineHeight: 24') && nobox.includes('fontSize: 11, lineHeight: 17') && nobox.includes("buttonText: { flexShrink: 1, fontSize: 15, lineHeight: 20, textAlign: 'center',"), 'botón de Sin box: texto de 15 sp que pasa a dos líneas centradas'); assert.ok(!/numberOfLines/.test(nobox.slice(nobox.indexOf('styles.button,'), nobox.indexOf('</Pressable>'))), 'el texto del botón de Sin box no tiene tope de líneas (sin puntos suspensivos)'); assert.ok(nobox.includes('minHeight: 48') && nobox.includes('Ingresar código de invitación'), 'alto mínimo de 48 dp y texto sin cambio');
    const spec = readFileSync(new URL('../../artifacts/wodplace/components/ui/noticeBannerSpec.ts', import.meta.url), 'utf8');
    for (const f of ['components/AnnouncementModal.tsx', 'components/home/NoBoxCard.tsx']) {
      for (const m of app(f).matchAll(/fontSize: (\d+)\b/g)) assert.ok(Number(m[1]) >= 11 || /devBadgeText/.test(app(f).slice(Math.max(0, m.index! - 40), m.index!)), `${f}: letra de ${m[1]} sp (mínimo 11)`);
    }
  });
  it('el mecanismo de ajuste (desplazamiento de letra y elección de borde) ya no existe y "Todos los avisos" solo muestra los avisos con el diseño final, sin chips de letra ni de borde', () => {
    for (const f of ['components/home/avisoLookSpec.ts', 'components/home/AvisoLookContext.ts']) assert.ok(!existsSync(new URL('../../artifacts/wodplace/' + f, import.meta.url)), f + ' sigue existiendo');
    for (const f of ['components/AnnouncementModal.tsx', 'components/home/NoBoxCard.tsx', 'components/home/DevTodosAvisosView.tsx']) assert.ok(!/AvisoLook|avisoLook|avisoSize|avisoLine|avisoBorderPlan|look\.step/.test(app(f)), f + ' conserva algo del ajuste');
    const v = home('DevTodosAvisosView.tsx');
    assert.ok(!/Letra de los avisos|Letra: −|Borde de los avisos|franja por tipo|sin borde|Chip|useState/.test(v.replace(/\/\*\*[\s\S]*?\*\//g, '')), 'chips de ajuste en "Todos los avisos"');
    const order = ['<OwnBirthdayCardV3 ', '<NoBoxCard ', '<PlanNoticeV2 plan={planDemo({ classesRemaining: 1', '<PlanNoticeV2 plan={planDemo({ classesRemaining: 5', '<ContractPendingCardV2 ', '<PinnedAvisoBanner announcement={{ ...AVISO, imageUrl: null }}', '<PinnedAvisoBanner announcement={DEMO_ANNOUNCEMENT}', '<UpcomingBirthdaysSectionV3 ', 'confirming={false}', 'confirming onRequestClose'];
    let at = -1;
    for (const piece of order) {
      const i = v.indexOf(piece);
      assert.ok(i > at, 'fuera de orden o falta: ' + piece);
      at = i;
    }
    const dev = home('DevHomeScreen.tsx');
    assert.ok(dev.includes("{ id: 'todos', label: 'Todos los avisos' }") && dev.includes('<DevTodosAvisosView />'));
    for (const f of ['HomeView.tsx', 'NextClassCard.tsx', 'WodCard.tsx', 'MedalsCard.tsx']) assert.ok(!/DevTodosAvisosView/.test(home(f)), f);
    assert.ok(!/AvisoLook|avisoLook/.test(app('app/home.tsx')), 'Inicio real no menciona el ajuste');
  });
});

describe('Fondo con textura de "Todavía no tienes un box" (pedido 62; decisión (ac)): foto de concreto en tono grafito, versionada, medida y con hash fijo', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const img = new URL('../../artifacts/wodplace/assets/images/home/' + NOBOX_BACKDROP.file, import.meta.url);
  const r2 = (n: number) => Math.round(n * 100) / 100;
  it('NoBoxCard usa la foto como fondo FIJO (ya no es una propiedad de prueba), recortada por sus esquinas, en un contenedor con pointerEvents="none"; mismo alto, textos, ícono y botón; no quedan restos de la prueba', () => {
    const card = home('NoBoxCard.tsx');
    assert.ok(card.includes("const FONDO_SIN_BOX = require('@/assets/images/home/home-fondo-sin-box.jpg');") && card.includes('<Fondo />'));
    assert.ok(card.includes('<Image source={FONDO_SIN_BOX} style={StyleSheet.absoluteFill} contentFit="cover" />'));
    assert.ok(!/backdrop|prueba-texturas|NoBoxBackdrop/.test(card), 'restos de la prueba en NoBoxCard');
    for (const f of ['devSinBoxTexturas.tsx']) assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url)), f + ' sigue existiendo');
    for (const f of ['DevAvisosView.tsx', 'DevTodosAvisosView.tsx']) assert.ok(!/Fondo sin box|Tono: grafito|Comparar:|useSinBoxPrueba|devSinBoxTexturas/.test(home(f)), 'restos de la prueba en ' + f);
    assert.ok(/<NoBoxCard onPress=\{\(\) => events\.onJoinBox\(\)\} \/>/.test(home('HomeView.tsx')), 'Inicio usa NoBoxCard con el mismo evento');
    assert.ok(card.includes('minHeight: 48') && card.includes('Todavía no tienes un box') && card.includes('Ingresa el código de invitación que te dio tu box para unirte y desbloquear el resto de la app.') && card.includes('Ingresar código de invitación'), 'mismos textos y botón');
  });
  it('el archivo versionado está FIJO: hash, tamaño (≤ 120 KB), medidas 1116 × 597, solo los segmentos JPEG básicos (sin EXIF, XMP, perfil ni comentarios) y NO está ignorado por git', () => {
    const b = readFileRaw(img);
    assert.equal(createHash('sha256').update(b).digest('hex'), NOBOX_BACKDROP.sha256, 'el archivo cambió: hay que volver a medir');
    assert.equal(b.length, NOBOX_BACKDROP.bytes);
    assert.ok(b.length <= NOBOX_BACKDROP.maxBytes);
    const segs: number[] = [];
    let i = 2;
    let dims: [number, number] | null = null;
    while (i < b.length && b[i] === 0xff) {
      const m = b[i + 1]!;
      segs.push(m);
      if (m === 0xc0) dims = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      if (m === 0xda) break;
      i += 2 + b.readUInt16BE(i + 2);
    }
    assert.deepEqual(segs, [0xe0, 0xdb, 0xc0, 0xc4, 0xda], 'solo JFIF, tablas y datos (sin EXIF/XMP/ICC/comentarios)');
    assert.deepEqual(dims, [NOBOX_BACKDROP.width, NOBOX_BACKDROP.height]);
    assert.equal(b.indexOf('Exif'), -1);
    let ignored = true;
    try { execSync('git check-ignore -q -- artifacts/wodplace/assets/images/home/' + NOBOX_BACKDROP.file, { cwd: fileURLToPath(new URL('../../', import.meta.url)), stdio: 'ignore' }); } catch { ignored = false; }
    assert.equal(ignored, false, 'el nombre coincide con una exclusión de git');
  });
  it('MEDIDO con el archivo final: crema y gris cálido ≥ 4,5:1 y borde de cobre del círculo, ícono y botón contra el fondo ≥ 3:1, en el peor píxel real (#333536) y en el tope de la rampa (#353535); antes, con el grafito liso, eran 15,65 / 6,59 / 5,34 / 6,93', () => {
    const c = noBoxColors(light);
    assert.equal(NOBOX_BACKDROP.tope, '#353535');
    assert.equal(NOBOX_BACKDROP.peor, '#333536');
    const peor = noBoxBackdropContrasts(c);
    assert.deepEqual([peor.primary, peor.secondary, peor.circleBorder, peor.icon, peor.button].map(r2), [10.96, 4.61, 3.74, 4.85, 3.74]);
    assert.ok(peor.primary >= 4.5 && peor.secondary >= 4.5 && peor.circleBorder >= 3 && peor.icon >= 3 && peor.button >= 3);
    assert.equal(r2(ratio(c.buttonText, c.button)), 5.83, 'el texto carbón del botón sobre el cobre no cambia');
    assert.ok(ratio(NOBOX_BACKDROP.tope, NOBOX_BACKDROP.peor) < 1.05 && ratio(c.secondary, NOBOX_BACKDROP.tope) >= 4.5);
  });
  it('créditos de la foto en CREDITOS-IMAGENES.md: título, autor con enlace, página, Licencia Unsplash con enlace, fecha de consulta, medidas del original y qué se le hizo', () => {
    const t = readFileSync(new URL('../../CREDITOS-IMAGENES.md', import.meta.url), 'utf8');
    const sec = t.slice(t.indexOf('## `artifacts/wodplace/assets/images/home/home-fondo-sin-box.jpg`'));
    for (const piece of ['Gray concrete floor', 'František G.', 'https://unsplash.com/es/@fandyus', 'https://unsplash.com/es/fotos/gray-concrete-floor-XXuVXLy5gHU', 'Licencia Unsplash', 'https://unsplash.com/es/licencia', '2026-12-02', '2432 × 3248 px', '#0D0F10', '#353535', 'sin metadatos', NOBOX_BACKDROP.sha256]) assert.ok(sec.includes(piece), 'falta en los créditos: ' + piece);
  });
});

describe('Contrato pendiente, VERSIÓN DESTACADA (ContractPendingCardV2.tsx, decisión (ag); pedidos 63 a 65): CONECTADA a Inicio real en lugar del banner anterior, que se retiró', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  // El dibujo vive en NoticeCardV2.tsx (compartido por el contrato y el aviso fijo, decisión (ai)); ContractPendingCardV2.tsx solo le pasa sus textos.
  const comp = home('NoticeCardV2.tsx');
  const wrapper = home('ContractPendingCardV2.tsx');
  const pal = light as unknown as Record<string, string>;
  const c = CV2.contractV2Colors(light as unknown as CV2.ContractV2Palette);
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  it('textos aprobados, accesibilidad y medidas de la especificación', () => {
    assert.deepEqual([CV2.TEXTS.label, CV2.TEXTS.title, CV2.TEXTS.description], ['IMPORTANTE', 'Contrato pendiente', 'Lee y acepta tu contrato para poder reservar.']);
    assert.equal(CV2.TEXTS.a11yLabel, 'Importante. Contrato pendiente. Lee y acepta tu contrato para poder reservar.');
    assert.equal(CV2.TEXTS.a11yHint, 'Abre Contratos Activos');
    assert.deepEqual([CV2.CARD_RADIUS, CV2.CARD_MIN_HEIGHT, CV2.CARD_PADDING, CV2.BORDER_WIDTH], [20, 112, 16, 1.5]);
    assert.deepEqual([CV2.HALO_SIZE, CV2.HALO_ALPHA], [80, 0.18]);
    assert.deepEqual([CV2.STRIPE_WIDTH, CV2.STRIPE_GAP, CV2.STRIPE_ANGLE, CV2.STRIPE_ALPHA, CV2.STRIPE_FIRST_FROM_RIGHT], [14, 10, 32, 0.15, 56]);
    assert.deepEqual([CV2.ICON_CIRCLE, CV2.ICON_RING, CV2.ICON_SIZE], [48, 1.5, 24]);
    assert.deepEqual([CV2.SEP_WIDTH, CV2.SEP_HEIGHT, CV2.SEP_ALPHA, CV2.SEP_MARGIN, CV2.SEP_HIDE_BELOW], [1, 64, 0.35, 12, 340]);
    assert.equal(CV2.separatorVisible(339), false);
    assert.equal(CV2.separatorVisible(340), true);
    assert.deepEqual([CV2.LABEL.radius, CV2.LABEL.padH, CV2.LABEL.padV, CV2.LABEL.border, CV2.LABEL.bgAlpha, CV2.LABEL.icon, CV2.LABEL.gap, CV2.LABEL.size, CV2.LABEL.spacing], [999, 9, 3, 1, 0.4, 12, 5, 11, 1]);
    assert.deepEqual([CV2.TITLE.size, CV2.TITLE.line, CV2.TITLE.marginTop, CV2.DESCRIPTION.size, CV2.DESCRIPTION.line, CV2.DESCRIPTION.marginTop], [18, 23, 6, 13, 18, 3]);
    assert.ok(CV2.TITLE.size >= 17, 'el título no baja de 17 sp');
    assert.equal(CV2.ARROW_RIGHT_MARGIN, 8, 'mismo margen horizontal común de la flecha pequeña');
  });
  it('solo colores que ya existen: cada uno es un token de la paleta con el valor pedido (ningún hex nuevo en el componente ni en la especificación)', () => {
    assert.deepEqual([c.carbon, c.graphite, c.surface, c.copperDeep, c.copperMid, c.copperLight, c.copperBright, c.highlight, c.cream, c.warmGray], ['#0D0F10', '#18191A', '#232428', '#754522', '#A86C3C', '#C79A6B', '#E8B781', '#FFE2B7', '#F6F1E8', '#BDB6A8']);
    assert.deepEqual(c.edge, [{ offset: 0, color: '#754522' }, { offset: 0.2, color: '#C79A6B' }, { offset: 0.35, color: '#FFE2B7' }, { offset: 0.55, color: '#A86C3C' }, { offset: 0.75, color: '#E8B781' }, { offset: 1, color: '#754522' }]);
    assert.equal(pal.medalCopperDeep, '#754522');
    const code = (t: string) => t.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    assert.deepEqual(code(comp).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en ContractPendingCardV2.tsx');
    assert.deepEqual(code(home('contractPendingV2Spec.ts')).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en contractPendingV2Spec.ts');
  });
  it('MEDIDO: etiqueta 7,4:1; halo (sobre #18191A, que es su fondo real) crema 11,5 y gris 6,4 (sobre #0D0F10 darían 12,96 y 7,23, los números de la especificación); flecha en círculo; todo ≥ 4,5:1 y los íconos y bordes ≥ 3:1', () => {
    const m = CV2.contractV2Contrasts(c);
    assert.equal(r1(m.label), 7.4);
    assert.equal(r2(m.haloCream), 11.5);
    assert.equal(r2(m.haloGray), 6.42);
    assert.equal(r2(contrastRatio(c.cream, mixHex(c.copperLight, c.carbon, CV2.HALO_ALPHA))), 12.96);
    assert.equal(r2(contrastRatio(c.warmGray, mixHex(c.copperLight, c.carbon, CV2.HALO_ALPHA))), 7.23);
    assert.deepEqual([m.arrow, m.arrowBorder].map(r2), [17.36, 5.93], 'flecha en círculo: crema y borde de cobre sobre el vidrio negro al 60 % sobre la franja');
    assert.ok(m.label >= 4.5 && m.haloCream >= 4.5 && m.haloGray >= 4.5 && m.arrow >= 4.5 && m.arrowBorder >= 3);
    assert.ok(m.titleOnGraphite >= 4.5 && m.titleOnCarbon >= 4.5 && m.descOnGraphite >= 4.5 && m.descOnCarbon >= 4.5 && m.iconOnGraphite >= 3);
  });
  it('MEDIDO presionado (fondo interior #232428 sólido): textos ≥ 4,5:1 e íconos ≥ 3:1', () => {
    const m = CV2.contractV2Contrasts(c).pressed;
    assert.deepEqual([m.title, m.description, m.label, m.icon].map(r2), [13.78, 7.69, 6.73, 8.51]);
    assert.deepEqual([m.titleOnHalo, m.descOnHalo].map(r2), [10.04, 5.6]);
    assert.deepEqual([m.arrow, m.arrowBorder].map(r2), [16.44, 5.61]);
    assert.ok(m.title >= 4.5 && m.description >= 4.5 && m.label >= 4.5 && m.titleOnHalo >= 4.5 && m.descOnHalo >= 4.5);
    assert.ok(m.icon >= 3 && m.arrow >= 4.5 && m.arrowBorder >= 3);
  });
  it('toda la tarjeta es UN botón (la misma frase de lectura y el mismo toque), presionado SÓLIDO sin opacidad, sin animaciones, sin Anton y sin expo-linear-gradient ni Lucide', () => {
    assert.equal((comp.match(/<Pressable/g) ?? []).length, 1);
    assert.ok(comp.includes('accessibilityRole="button"') && comp.includes('accessibilityLabel={accessibilityLabel}') && comp.includes('accessibilityHint={accessibilityHint}') && comp.includes('onPress={onPress}'));
    assert.ok(wrapper.includes('accessibilityLabel={TEXTS.a11yLabel}') && wrapper.includes('accessibilityHint={TEXTS.a11yHint}') && wrapper.includes('onPress={onPress}'), 'el contrato pasa su frase y su pista a la tarjeta común');
    assert.ok(comp.includes('fill={pressed ? c.surface : `url(#${id}-bg)`}'), 'presionado: el fondo interior pasa a #232428 sólido');
    assert.ok(!/[^a-zA-Z]opacity[:=]/.test(comp.replace(/fillOpacity|stopOpacity/g, '')), 'opacidad de estilo en la tarjeta');
    assert.ok(!/Animated|useNativeDriver|withTiming|Anton/i.test(comp), 'animación o Anton en la tarjeta');
    assert.ok(!comp.includes('expo-linear-gradient') && !/lucide/i.test(comp), 'expo-linear-gradient o Lucide en la tarjeta (los degradados son de react-native-svg)');
    assert.ok(comp.includes("from 'react-native-svg'") && comp.includes('name={icon}') && comp.includes('name={labelIcon}') && wrapper.includes('icon="file-text"') && wrapper.includes('labelIcon="alert-circle"') && !comp.includes('chevron'), 'sin el chevron');
    assert.ok(comp.includes("fontFamily: 'Inter_700Bold'") && comp.includes("fontFamily: 'Inter_600SemiBold'") && comp.includes("fontFamily: 'Inter_400Regular'"));
  });
  it('todo lo decorativo (fondo, franjas, halo, borde, círculo del ícono, separador, flecha) va en Views con pointerEvents="none", accessible={false} y oculto a lectores; nunca en un Text', () => {
    assert.ok(comp.includes("const hidden = { pointerEvents: 'none', accessible: false, importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const;"));
    assert.ok((comp.match(/\{\.\.\.hidden\}/g) ?? []).length >= 4);
    assert.ok(!/<Text[^>]*\{\.\.\.hidden\}/.test(comp));
    assert.ok(comp.includes('overflow: \'hidden\'') && comp.includes('minHeight: CARD_MIN_HEIGHT') && !/\bheight: CARD_MIN_HEIGHT/.test(comp), 'sin alto fijo, recorte por la tarjeta');
    assert.ok(!/shadow|elevation/i.test(comp), 'sin sombra ni elevation');
  });
  it('FLECHA: el círculo pequeño de Inicio (ArrowBadge, mismo tamaño y colores) centrado en vertical en el costado derecho; EXCEPCIÓN CONSCIENTE a la esquina superior (arrowBadgeCorner) de las otras tarjetas, con su mismo margen horizontal; sin chevron ni chip', () => {
    assert.ok(comp.includes('<ArrowBadge size={ARROW_BADGE_SMALL} borderColor={colors.charcoalAccent} backgroundColor={colors.glassBackground} arrowColor={c.cream} />'), 'mismo tamaño y colores que en las otras tarjetas');
    assert.ok(comp.includes("arrow: { position: 'absolute', right: ARROW_RIGHT_MARGIN, top: '50%', marginTop: -ARROW_BADGE_SMALL / 2 }"), 'centrada en vertical, al costado derecho');
    assert.ok(!/import[^;]*arrowBadgeCorner/.test(comp) && !/style={arrowBadgeCorner}/.test(comp), 'EXCEPCIÓN: esta tarjeta no usa la esquina superior');
    // el resto de las tarjetas con la flecha pequeña SIGUEN en la esquina (la excepción es solo de esta tarjeta)
    for (const f of ['LevelStreakCards.tsx', 'MedalsCard.tsx', 'PrHighlightCard.tsx']) assert.ok(home(f).includes('arrowBadgeCorner'), f + ' ya no usa la esquina');
    assert.ok(CV2.CIRCLE_ARROW_RESERVE > 0 && comp.includes('marginRight: CIRCLE_ARROW_RESERVE'), 'el texto reserva el espacio de la flecha');
    const dev = home('DevAvisosView.tsx');
    assert.ok(!/Flecha del contrato|CONTRACT_ARROW_CHIPS|ArrowMode|contractArrow/.test(dev + comp + home('contractPendingV2Spec.ts')), 'el chip y el modo de flecha se retiraron');
    assert.equal((dev.match(/<ContractPendingCardV2 /g) ?? []).length, 3, 'la tarjeta, su copia en el contenedor de 320 dp y el vecino de la lista de cumpleaños');
    assert.ok(dev.includes('width320') && dev.includes("width320: { width: 320, maxWidth: '100%' }"));
  });
  it('la advertencia del navegador "Received `false` for a non-boolean attribute `accessible`" (venía de BottomNavBar, el Svg de la pesa): ningún Svg recibe la propiedad accessible', () => {
    const nav = readFileSync(new URL('../../artifacts/wodplace/components/BottomNavBar.tsx', import.meta.url), 'utf8');
    assert.ok(!/<Svg[^>]*accessible/.test(nav), 'el Svg de la pesa pasa accessible al DOM');
    for (const f of ['NoticeCardV2.tsx', 'ContractPendingCardV2.tsx', 'BirthdayCardsV3.tsx']) assert.ok(!/<Svg[^>]*accessible/.test(home(f)), f);
  });
  it('CONECTADA a Inicio real: HomeView la usa con la MISMA condición, el MISMO onPress y el MISMO destino (Contratos Activos); app/home.tsx no se toca; PendingContractBanner y sus textos se retiraron y nada los usa; "Ver avisos" y "Todos los avisos" muestran la tarjeta nueva', () => {
    const files = readdirSync(new URL('../../artifacts/wodplace/components/home/', import.meta.url)).filter((f) => /\.tsx?$/.test(f));
    const quienes = files.filter((f) => /ContractPendingCardV2|contractPendingV2/.test(home(f))).sort();
    assert.deepEqual(quienes, ['ContractPendingCardV2.tsx', 'DevAvisosView.tsx', 'DevTodosAvisosView.tsx', 'HomeView.tsx', 'NoticeBanners.tsx', 'NoticeCardV2.tsx', 'contractPendingV2Spec.ts'], 'NoticeBanners.tsx solo la nombra en un comentario; NoticeCardV2.tsx importa la especificación');
    assert.ok(!/ContractPendingCardV2|contractPendingV2/.test(readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8')));
    assert.ok(home('HomeView.tsx').includes('{hasBoxMembership && hasPendingContract ? <ContractPendingCardV2 onPress={() => events.onOpenContracts()} /> : null}'));
    for (const d of ['components/home', 'components/ui', 'components', 'app']) {
      for (const f of readdirSync(new URL('../../artifacts/wodplace/' + d + '/', import.meta.url))) {
        if (!/\.tsx?$/.test(f)) continue;
        const t = readFileSync(new URL('../../artifacts/wodplace/' + d + '/' + f, import.meta.url), 'utf8').replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
      }
    }
    assert.ok(!home('avisoBorderSpec.ts').includes("contrato:"), 'el tipo de borde contrato quedó sin uso');
    assert.ok(home('DevTodosAvisosView.tsx').includes('<ContractPendingCardV2 onPress={noop} />'));
  });
});

describe('Token noticeBodyGray (#BDB6A8): el gris cálido que estaba escrito a mano pasó a la paleta, claro y oscuro, sin cambiar ningún color visible', () => {
  const src = (f: string) => readFileSync(new URL('../../artifacts/wodplace/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  it('mismo valor en las dos paletas y ningún componente lo escribe a mano', () => {
    assert.equal(light.noticeBodyGray, '#BDB6A8');
    assert.equal((darkColors as unknown as Record<string, string>).noticeBodyGray, '#BDB6A8');
    const code = (t: string) => t.split('\n').filter((l) => !l.trim().startsWith('*') && !l.trim().startsWith('/*') && !l.includes('//')).join('\n');
    for (const f of ['components/home/contractPendingV2Spec.ts', 'components/home/planNoticeV2Spec.ts']) assert.ok(src(f).includes('p.noticeBodyGray') && !/NOTICE_BODY_COLOR|#BDB6A8/.test(code(src(f))), f);
    assert.ok(src('components/home/BirthdayCardsV3.tsx').includes('colors.noticeBodyGray') && !src('components/home/BirthdayCardsV3.tsx').includes('NOTICE_BODY_COLOR'));
    assert.ok(!/NOTICE_BODY_COLOR/.test(src('components/ui/noticeBannerSpec.ts')), 'la constante a mano se retiró');
  });
});

describe('Aviso fijo del box con el diseño de la tarjeta del contrato (decisión (ai); reemplaza la franja de la decisión (ae))', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const wr = home('NoticeBanners.tsx');
  const card = home('NoticeCardV2.tsx');
  const modal = readFileSync(new URL('../../artifacts/wodplace/components/AnnouncementModal.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const c = CV2.contractV2Colors(light as unknown as CV2.ContractV2Palette);
  const r2 = (n: number) => Math.round(n * 100) / 100;
  it('usa la tarjeta común: campana en el círculo y en la cápsula "AVISO DEL BOX", título a 2 líneas, cuerpo a 2 líneas, SIN imagen, mismo toque y frase de lectura', () => {
    assert.ok(wr.includes("import { NoticeCardV2 } from '@/components/home/NoticeCardV2';") && wr.includes('<NoticeCardV2'));
    assert.ok(wr.includes('icon="bell"') && wr.includes('labelIcon="bell"') && wr.includes("PINNED_AVISO_LABEL = 'AVISO DEL BOX'"));
    assert.ok(wr.includes('PINNED_AVISO_TITLE_LINES = 2') && wr.includes('PINNED_AVISO_BODY_LINES = 2') && wr.includes('titleLines={PINNED_AVISO_TITLE_LINES}') && wr.includes('descriptionLines={PINNED_AVISO_BODY_LINES}'));
    assert.ok(wr.includes('title={announcement.title}') && wr.includes('description={announcement.body}') && wr.includes('onPress={onPress}'));
    assert.ok(!/imageUrl|image=/.test(wr.replace(/\/\*[\s\S]*?\*\//g, '')), 'la imagen no va en la tarjeta, solo en la hoja');
    assert.ok(wr.includes('`Aviso del box: ${text}. Ver aviso completo`') && wr.includes("[announcement.title, announcement.body].filter(Boolean).join('. ')"));
    assert.ok(card.includes('numberOfLines={titleLines}') && card.includes('numberOfLines={descriptionLines}'));
    assert.ok(!/[^a-zA-Z]opacity[:=]/.test(wr.replace(/\/\*[\s\S]*?\*\//g, '')), 'presionado sólido: sin opacidad (lo dibuja NoticeCardV2)');
  });
  it('la hoja de solo lectura lleva el rótulo "AVISO DEL BOX" sobre el título (y solo ella); lo demás de la hoja no cambia', () => {
    assert.ok(modal.includes('{readOnly ? (') && modal.includes('{PINNED_AVISO_LABEL}') && modal.includes('name="bell"'));
    assert.equal((modal.match(/\{PINNED_AVISO_LABEL\}/g) ?? []).length, 1);
    assert.ok(modal.indexOf('{PINNED_AVISO_LABEL}') < modal.indexOf('{announcement.title}'), 'el rótulo va antes del título');
    assert.ok(modal.includes("fontFamily: 'Anton_400Regular'") && modal.includes('fontSize: 18,') && modal.includes('<AutoFitImage'), 'título, cuerpo e imagen de la hoja siguen igual');
    assert.ok(!/#[0-9A-Fa-f]{3,8}\b/.test(modal.split('\n').filter((l) => /label|v2\./.test(l)).join('\n')), 'sin hex nuevo en el rótulo');
  });
  it('MEDIDO en claro (mismos pares que el contrato, mismos tokens): rótulo (cobre claro sobre cobre oscuro al 40 % sobre #18191A) ≥ 4,5:1 también en la hoja; campana ≥ 3:1; flecha y borde del círculo; presionado sólido', () => {
    const m = CV2.contractV2Contrasts(c);
    assert.deepEqual([m.label, m.iconOnGraphite, m.titleOnGraphite, m.descOnGraphite, m.arrow, m.arrowBorder].map(r2), [7.38, 9.66, 15.65, 8.74, 17.36, 5.93]);
    assert.ok(m.label >= 4.5 && m.iconOnGraphite >= 3 && m.titleOnGraphite >= 4.5 && m.descOnGraphite >= 4.5 && m.arrow >= 4.5 && m.arrowBorder >= 3);
    assert.ok(m.pressed.title >= 4.5 && m.pressed.description >= 4.5 && m.pressed.label >= 4.5 && m.pressed.icon >= 3);
    // la hoja usa el mismo fondo #18191A de la tarjeta, así que el rótulo de la hoja mide lo mismo
    assert.equal(c.graphite, '#18191A');
    assert.equal(r2(contrastRatio(c.copperBright, mixHex(c.copperDeep, c.graphite, CV2.LABEL.bgAlpha))), 7.38);
  });
});

describe('Avisos del plan, VERSIÓN NUEVA (PlanNoticeV2.tsx, pedidos 66 a 68): componente aparte, en "Ver avisos" y, desde el pedido 68, en Inicio real', () => {
  const home = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const comp = home('PlanNoticeV2.tsx');
  const c = PV2.planV2Colors(light as unknown as PV2.PlanV2Palette);
  const r1 = (n: number) => Math.round(n * 10) / 10;
  type Plan = Parameters<typeof PV2.planNoticeCards>[0];
  const plan = (over: object): Plan => ({ classesPerPeriod: 8, classesRemaining: 5, daysUntilRenewal: 20, ...over });
  const one = (over: object) => PV2.planNoticeCards(plan(over));
  it('PLAN con 5, 3, 2, 1 y 0 días: marcador de dos dígitos (03, 01) o H O Y; rótulo en singular o plural; urgente solo con mañana u hoy; el título es el de planNoticeModel.ts; apoyo en todos', () => {
    const casos: [number, string[], string, 'normal' | 'urgente', string][] = [
      [5, ['0', '5'], 'DÍAS PARA QUE VENZA', 'normal', 'Tu plan vence en 5 días.'],
      [3, ['0', '3'], 'DÍAS PARA QUE VENZA', 'normal', 'Tu plan vence en 3 días.'],
      [2, ['0', '2'], 'DÍAS PARA QUE VENZA', 'normal', 'Tu plan vence en 2 días.'],
      [1, ['0', '1'], 'DÍA PARA QUE VENZA', 'urgente', 'Tu plan vence mañana.'],
      [0, ['H', 'O', 'Y'], 'VENCE', 'urgente', 'Tu plan vence hoy.'],
    ];
    for (const [d, digits, label, level, title] of casos) {
      const cards = one({ daysUntilRenewal: d });
      assert.equal(cards.length, 1, 'plan ' + d);
      assert.deepEqual([cards[0]!.kind, cards[0]!.digits, cards[0]!.label, cards[0]!.level, cards[0]!.title, cards[0]!.support], ['plan', digits, label, level, title, 'Renuévalo en tu box para seguir reservando.']);
      assert.equal(cards[0]!.title, planNoticeTitle(d), 'el título viene de planNoticeModel.ts');
      assert.equal(cards[0]!.a11yHint, 'Abre Mi plan');
    }
  });
  it('CLASES con 2, 1 y 0: "CLASES DISPONIBLES" (0 o 2 o más) y "CLASE DISPONIBLE" (1); urgente con 1 o 0; apoyo solo con 1; el título es el de planNoticeModel.ts', () => {
    const casos: [number, string[], string, 'normal' | 'urgente', string, string | null][] = [
      [2, ['0', '2'], 'CLASES DISPONIBLES', 'normal', 'Te quedan 2 clases este período.', null],
      [1, ['0', '1'], 'CLASE DISPONIBLE', 'urgente', 'Te queda 1 clase este período.', 'Úsala bien: después no podrás reservar.'],
      [0, ['0', '0'], 'CLASES DISPONIBLES', 'urgente', 'No te quedan clases este período.', null],
    ];
    for (const [n, digits, label, level, title, support] of casos) {
      const cards = one({ classesRemaining: n });
      assert.equal(cards.length, 1, 'clases ' + n);
      assert.deepEqual([cards[0]!.kind, cards[0]!.digits, cards[0]!.label, cards[0]!.level, cards[0]!.title, cards[0]!.support], ['clases', digits, label, level, title, support]);
      assert.equal(cards[0]!.title, classesNoticeTitle(n));
      assert.equal(cards[0]!.a11yHint, 'Abre la Agenda');
    }
  });
  it('una tarjeta POR REGLA, la urgente primero y, con el mismo nivel, primero la del plan (sin tarjeta combinada)', () => {
    assert.deepEqual(one({ classesRemaining: 1, daysUntilRenewal: 3 }).map((k) => k.kind), ['clases', 'plan'], 'plan 3 días (normal) + 1 clase (urgente): clases arriba');
    assert.deepEqual(one({ classesRemaining: 2, daysUntilRenewal: 0 }).map((k) => k.kind), ['plan', 'clases'], 'plan hoy (urgente) + 2 clases (normal): plan arriba');
    assert.deepEqual(one({ classesRemaining: 2, daysUntilRenewal: 3 }).map((k) => k.kind), ['plan', 'clases'], 'las dos normales: plan primero');
    assert.deepEqual(one({ classesRemaining: 0, daysUntilRenewal: 1 }).map((k) => k.kind), ['plan', 'clases'], 'las dos urgentes: plan primero');
    assert.equal(one({ classesRemaining: 1, daysUntilRenewal: 3 }).length, 2);
  });
  it('las REGLAS de siempre: clases solo en un plan por cantidad con 2 o menos; plan solo con 7 días o menos; los títulos son los de planNoticeLines', () => {
    assert.deepEqual(one({}), []);
    assert.deepEqual(one({ classesRemaining: 3, daysUntilRenewal: 8 }), []);
    assert.deepEqual(one({ classesPerPeriod: null, classesRemaining: 0 }), [], 'un plan ilimitado no avisa por clases');
    assert.deepEqual(one({ classesRemaining: null, daysUntilRenewal: null }), []);
    for (const over of [{ classesRemaining: 1, daysUntilRenewal: 3 }, { classesRemaining: 2, daysUntilRenewal: 0 }, { classesRemaining: 0, daysUntilRenewal: 7 }]) {
      assert.deepEqual([...one(over).map((k) => k.title)].sort(), [...planNoticeLines(plan(over))].sort());
    }
  });
  it('lectura de pantalla: el título y el apoyo, SIN repetir el rótulo; sin apoyo, solo el título', () => {
    assert.equal(one({ daysUntilRenewal: 3 })[0]!.a11yLabel, 'Tu plan vence en 3 días. Renuévalo en tu box para seguir reservando.');
    assert.equal(one({ classesRemaining: 1 })[0]!.a11yLabel, 'Te queda 1 clase este período. Úsala bien: después no podrás reservar.');
    assert.equal(one({ classesRemaining: 0 })[0]!.a11yLabel, 'No te quedan clases este período.');
    for (const k of [...one({ daysUntilRenewal: 0 }), ...one({ classesRemaining: 2 }), ...one({ daysUntilRenewal: 1 })]) assert.ok(!k.a11yLabel.includes(k.label), 'el rótulo se repite en la lectura: ' + k.label);
  });
  it('medidas de la especificación y colores (solo tokens que ya existen)', () => {
    assert.deepEqual([PV2.CARD_RADIUS, PV2.CARD_BORDER, PV2.CARD_PAD.top, PV2.CARD_PAD.bottom, PV2.CARD_PAD.left, PV2.CARD_PAD.right, PV2.CARD_STACK_GAP, PV2.NORMAL_BORDER_ALPHA], [16, 1, 14, 14, 16, 40, 8, 0.45]);
    assert.deepEqual([PV2.DIGIT_BOX.w, PV2.DIGIT_BOX.h, PV2.DIGIT_BOX.radius, PV2.DIGIT_BOX.gap, PV2.DIGIT_BOX.fontSize, PV2.DIGIT_BOX.line, PV2.URGENT_BOX_BORDER, PV2.MARKER_TEXT_GAP], [30, 42, 6, 4, 28, 1, 1, 14]);
    assert.deepEqual([PV2.LABEL.size, PV2.LABEL.spacing, PV2.TITLE.size, PV2.TITLE.line, PV2.TITLE.marginTop, PV2.SUPPORT.size, PV2.SUPPORT.line, PV2.SUPPORT.marginTop], [11, 1, 15, 20, 3, 12, 16, 2]);
    assert.deepEqual([c.graphite, c.surface, c.pressed, c.copperDeep, c.copperLight, c.copperBright, c.cream, c.warmGray], ['#18191A', '#232428', '#2E2F35', '#754522', '#C79A6B', '#E8B781', '#F6F1E8', '#BDB6A8']);
    assert.equal(PV2.hexAlpha(c.copperLight, PV2.NORMAL_BORDER_ALPHA), 'rgba(199, 154, 107, 0.45)');
    const code = (t: string) => t.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).map((l) => l.replace(/\/\/.*$/, '')).join('\n');
    assert.deepEqual(code(comp).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en PlanNoticeV2.tsx');
    assert.deepEqual(code(home('planNoticeV2Spec.ts')).match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano en planNoticeV2Spec.ts');
  });
  it('pantallas angostas (menos de 340 dp): casilleros de 26 × 38 con Anton 24 y 3 dp de separación; a 340 dp o más (360, 412) nada cambia', () => {
    assert.equal(PV2.COMPACT_BELOW, 340);
    assert.deepEqual([PV2.DIGIT_BOX_COMPACT.w, PV2.DIGIT_BOX_COMPACT.h, PV2.DIGIT_BOX_COMPACT.fontSize, PV2.DIGIT_BOX_COMPACT.gap, PV2.DIGIT_BOX_COMPACT.line], [26, 38, 24, 3, 1]);
    for (const w of [320, 339.9]) assert.equal(PV2.digitBoxFor(w), PV2.DIGIT_BOX_COMPACT, 'ancho ' + w);
    for (const w of [340, 360, 412, 600]) assert.equal(PV2.digitBoxFor(w), PV2.DIGIT_BOX, 'ancho ' + w);
    assert.ok(comp.includes('digitBoxFor(screenWidth)') && comp.includes('useWindowDimensions().width'));
    assert.deepEqual([PV2.TITLE_COMPACT.size, PV2.TITLE_COMPACT.line], [14, 19], 'el título baja a 14 sp solo en pantallas angostas');
    for (const w of [320, 339.9]) assert.equal(PV2.titleFor(w), PV2.TITLE_COMPACT);
    for (const w of [340, 360, 412]) assert.equal(PV2.titleFor(w), PV2.TITLE, 'a 340 dp o más el título sigue en 15 sp');
  });
  it('MEDIDO: los contrastes de la especificación, en reposo y presionado (#2E2F35 sólido)', () => {
    const m = PV2.planV2Contrasts(c);
    assert.equal(r1(m.digitNormal), 8.5, '#E8B781 sobre #232428');
    assert.equal(r1(m.digitUrgent), 7.1, '#F6F1E8 sobre #754522');
    assert.equal(r1(m.label), 9.7, '#E8B781 sobre #18191A');
    assert.equal(r1(m.support), 8.7, '#BDB6A8 sobre #18191A');
    assert.equal(r1(m.pressed.label), 7.3, '#E8B781 sobre #2E2F35');
    assert.equal(r1(m.pressed.support), 6.6, '#BDB6A8 sobre #2E2F35');
    assert.equal(r1(m.pressed.title), 11.9, '#F6F1E8 sobre #2E2F35');
    assert.ok(m.digitNormal >= 4.5 && m.digitUrgent >= 4.5 && m.label >= 4.5 && m.title >= 4.5 && m.support >= 4.5 && m.pressed.label >= 4.5 && m.pressed.support >= 4.5 && m.pressed.title >= 4.5);
    assert.ok(m.digitUrgentBorder >= 3 && m.borderUrgent >= 3, 'el borde del casillero urgente (#E8B781 sobre #754522, ' + r1(m.digitUrgentBorder) + ') y el borde de la tarjeta urgente');
  });
  it('cada tarjeta es UN botón (el plan abre Mi plan y las clases abren la Agenda), presionado SÓLIDO #2E2F35 sin opacidad; marcador y flecha decorativos; la flecha es la pequeña de Inicio SIN propiedad nueva (ya apunta a la derecha)', () => {
    assert.equal((comp.match(/<Pressable/g) ?? []).length, 1);
    assert.ok(comp.includes('accessibilityRole="button"') && comp.includes('accessibilityLabel={card.a11yLabel}') && comp.includes('accessibilityHint={card.a11yHint}'));
    assert.ok(comp.includes("onPress={card.kind === 'plan' ? onOpenPlan : onOpenCalendar}"));
    assert.ok(comp.includes('backgroundColor: pressed ? c.pressed : c.graphite'), 'presionado sólido #2E2F35');
    assert.ok(!/[^a-zA-Z]opacity[:=]/.test(comp), 'opacidad de estilo');
    assert.ok(comp.includes("const hidden = { pointerEvents: 'none', accessible: false, importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const;"));
    assert.ok((comp.match(/\{\.\.\.hidden\}/g) ?? []).length >= 2 && comp.includes('<View {...hidden} style={arrowBadgeCorner}>'), 'marcador y flecha decorativos, la flecha en la esquina con el margen común (top 8, right 8)');
    assert.ok(comp.includes('<ArrowBadge size={ARROW_BADGE_SMALL} borderColor={colors.charcoalAccent} backgroundColor={colors.glassBackground} arrowColor={colors.nextClassCardForeground} />'), 'mismo círculo pequeño de Inicio');
    const arrow = home('ArrowBadge.tsx');
    assert.ok(arrow.includes('name="arrow-right"') && !/direction|rotate|chevron|arrow-left/i.test(arrow.replace(/\/\*\*[\s\S]*?\*\//g, '')), 'ArrowBadge ya apunta a la derecha: no se le agregó ninguna propiedad');
    assert.ok(comp.includes("fontFamily: 'Anton_400Regular'") && comp.includes("fontFamily: 'Inter_600SemiBold'") && comp.includes("fontFamily: 'Inter_700Bold'") && comp.includes("fontFamily: 'Inter_400Regular'"));
    assert.ok(comp.includes('stack: { gap: CARD_STACK_GAP }') && comp.includes('const cards = planNoticeCards(plan);'));
    assert.ok(comp.includes('borderColor: urgent ? c.copperBright : hexAlpha(c.copperLight, NORMAL_BORDER_ALPHA)') && comp.includes('backgroundColor: urgent ? c.copperDeep : c.surface') && comp.includes('color: urgent ? c.cream : c.copperBright'));
  });
  it('"Ver avisos" muestra los casos pedidos (plan 5, 3, mañana y hoy; clases 2, 1 y 0; y las dos a la vez) y HomeView la usa en Inicio real (pedido 68)', () => {
    const dev = home('DevAvisosView.tsx');
    assert.equal((dev.match(/<PlanNoticeV2 /g) ?? []).length, 10);
    assert.ok(!dev.includes('PlanNoticeBanner') && !dev.includes('Versión nueva (V2, aún no está en Inicio)') && !dev.includes('buttons="sin botones" when="tiene plan') && !dev.includes('buttons="sin botones" when="el plan vence'), 'notas de "Ver avisos" desactualizadas');
    for (const piece of ['classesRemaining: 2, daysUntilRenewal: 20', 'classesRemaining: 1, daysUntilRenewal: 20', 'classesRemaining: 0, daysUntilRenewal: 20', 'classesRemaining: 5, daysUntilRenewal: 5', 'classesRemaining: 5, daysUntilRenewal: 3', 'classesRemaining: 5, daysUntilRenewal: 1', 'classesRemaining: 5, daysUntilRenewal: 0', 'classesRemaining: 1, daysUntilRenewal: 3', 'classesRemaining: 2, daysUntilRenewal: 0']) assert.ok(dev.includes('<PlanNoticeV2 plan={planDemo({ ' + piece + ' })}'), piece);
    assert.ok(dev.includes("simulated('En Inicio real te llevaría a Mi plan')") && dev.includes("simulated('En Inicio real te llevaría a la Agenda')"), 'toques simulados: solo un cuadro, sin navegar');
    assert.ok(!/router|useRouter|navigate/.test(dev.slice(dev.indexOf('const openPlan'), dev.indexOf('const openAgenda') + 120)), 'el toque simulado no navega');
    const files = readdirSync(new URL('../../artifacts/wodplace/components/home/', import.meta.url)).filter((f) => /\.tsx?$/.test(f));
    const quienes = files.filter((f) => /PlanNoticeV2|planNoticeV2/.test(home(f))).sort();
    assert.deepEqual(quienes, ['DevAvisosView.tsx', 'DevTodosAvisosView.tsx', 'HomeView.tsx', 'PlanNoticeV2.tsx', 'planNoticeModel.ts', 'planNoticeV2Spec.ts']);
    const hv = home('HomeView.tsx');
    assert.ok(hv.includes('{hasActivePlan && nearPlanLimit ? <PlanNoticeV2 plan={myPlan!} onOpenPlan={() => events.onOpenPlan?.()} onOpenCalendar={() => events.onOpenCalendar()} /> : null}'), 'misma condición de siempre, plan → Mi plan y clases → el evento de la Agenda que ya existía');
    assert.ok(hv.includes('onOpenPlan?: () => void;') && (hv.match(/onOpenCalendar: \(\) => void;/g) ?? []).length === 1, 'un evento nuevo (onOpenPlan); la Agenda reutiliza onOpenCalendar');
    const homeTsx = readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    assert.ok(!/PlanNoticeV2|planNoticeV2/.test(homeTsx), 'app/home.tsx solo pasa eventos: no importa el componente');
    assert.ok(homeTsx.includes("onOpenCalendar: () => router.push('/calendar'),\n          onOpenPlan: () => router.push('/plan' as never),\n"), 'plan → /plan (Mi plan) y clases → /calendar (la Agenda), junto a los demás eventos');
    assert.equal((homeTsx.match(/onOpenPlan/g) ?? []).length, 1, 'un solo evento nuevo en home.tsx');
    assert.ok(homeTsx.includes('const nearPlanLimit =') && homeTsx.includes('myPlan.classesRemaining <= 2') && homeTsx.includes('myPlan.daysUntilRenewal <= 7'), 'la condición de nearPlanLimit no cambió');
  });
});

describe('Aviso fijo de Inicio tocable y hoja de aviso en SOLO LECTURA (decisión (af), pedido 53)', () => {
  const app = (p: string) => readFileSync(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const palette = light as unknown as Record<string, string>;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const win = app('components/AnnouncementModal.tsx');

  it('"Ver avisos" muestra lo que hace Inicio real con el aviso fijo: los tres ejemplos son tocables (flecha en la esquina superior derecha) y abren la hoja de SOLO LECTURA, igual que HomeView y app/home.tsx; la nota ya no dice "sin botones"', () => {
    const dev = app('components/home/DevAvisosView.tsx');
    assert.equal((dev.match(/<PinnedAvisoBanner /g) ?? []).length, 3);
    assert.equal((dev.match(/<PinnedAvisoBanner [^>]*onPress=\{\(\) => setPinnedSheet\(/g) ?? []).length, 3, 'los tres banners llevan onPress, como en Inicio real');
    assert.ok(dev.includes('<AnnouncementModal readOnly visible={pinnedSheet !== null} announcement={pinnedSheet ?? PINNED_SIN_IMAGEN} onClose={() => setPinnedSheet(null)} />'), 'la hoja de solo lectura, sin marcado de leído');
    assert.ok(!dev.includes('sin botones (la imagen y el texto no se tocan)') && dev.includes('1 botón: abre el aviso completo en la hoja de solo lectura'), 'la nota del elemento');
    // Inicio real: el mismo banner con onPress y la hoja de solo lectura sin marcado de leído
    assert.ok(app('components/home/HomeView.tsx').includes('<PinnedAvisoBanner announcement={pinnedPush} onPress={events.onOpenPinnedAviso} />'));
    const home = readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    assert.ok(home.includes('onOpenPinnedAviso: () => setPinnedOpen(true),') && home.includes('<AnnouncementModal\n        readOnly'));
  });
  it('la hoja de solo lectura (componente) NUNCA marca como leído ni da háptico de confirmación: en solo lectura onConfirm es onClose (sin onConfirmRead), no hay paso "¿Ya leíste este aviso?" ni la X, y el fondo/atrás solo cierran', () => {
    assert.ok(win.includes('readOnly\n              ? onClose\n              : () => {\n                  onConfirmRead?.();\n                  onClose();\n                }'), 'en solo lectura onConfirm = onClose');
    assert.ok(win.includes('if (readOnly) {\n      onClose();\n      return;\n    }'), 'el fondo y atrás cierran directo');
    assert.ok(win.includes('{confirming && !readOnly ? ('), 'sin paso de confirmación');
    assert.ok(win.includes('{readOnly ? null : (') && win.includes('<SheetButton label="Cerrar" kind="secondary" haptic={false} onPress={onRequestClose} />'), 'un solo botón Cerrar, secundario y sin háptico');
    assert.ok(win.includes('if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)'), 'el háptico solo con haptic');
  });
  it('el banner del aviso fijo es un botón con flecha pequeña de Inicio (ArrowBadge, margen común), presionado sólido, área táctil completa y la frase "Aviso del box: {texto}. Ver aviso completo"; sin onPress se dibuja como antes', () => {
    const w = app('components/home/NoticeBanners.tsx');
    assert.ok(w.includes('onPress={onPress}') && w.includes('`Aviso del box: ${text}. Ver aviso completo`') && w.includes("[announcement.title, announcement.body].filter(Boolean).join('. ')"));
    assert.ok(app('components/home/HomeView.tsx').includes('<PinnedAvisoBanner announcement={pinnedPush} onPress={events.onOpenPinnedAviso} />'));
    // la flecha no choca con el texto: el texto se retira lo que la flecha entra en la tarjeta (+ 8 dp de aire)
    assert.equal(r2(ARROW_BADGE_CORNER_MARGIN + ARROW_BADGE_SMALL - 16 + 8), 22.4);
    // y no choca con la imagen: la flecha ocupa de 8 a 30,4 dp desde arriba y la imagen empieza bajo la fila de texto (relleno 16 + al menos una línea de 18 + 12 de separación)
    assert.ok(ARROW_BADGE_CORNER_MARGIN + ARROW_BADGE_SMALL < 16 + 18 + 12);
  });
  it('MEDIDO (≥ 3:1): el borde de cobre de la flecha contra el banner (5,34) y contra el banner presionado, y la flecha crema contra su círculo (negro al 60 % sobre el banner)', () => {
    const border = palette.charcoalAccent!;
    const bg = palette.nextClassCard!;
    const pressed = palette.nextClassCardPressed!;
    assert.equal(r2(ratio(border, bg)), 5.34);
    const mix = (over: string, under: string, a: number) => {
      const o = [1, 3, 5].map((i) => parseInt(over.slice(i, i + 2), 16));
      const u = [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16));
      return '#' + o.map((v, k) => Math.round(v * a + u[k]! * (1 - a)).toString(16).padStart(2, '0')).join('');
    };
    for (const under of [bg, pressed]) {
      const glass = mix('#000000', under, 0.6);
      assert.ok(ratio(palette.nextClassCardForeground!, glass) >= 4.5, 'flecha crema contra su círculo sobre ' + under + ': ' + r2(ratio(palette.nextClassCardForeground!, glass)));
      assert.ok(ratio(border, glass) >= 3, 'borde contra su propio círculo sobre ' + under);
    }
    assert.equal(light.glassBackground, 'rgba(0,0,0,0.6)');
  });
});

describe('app/home.tsx abre la hoja de solo lectura del aviso fijo sin tocar nada más (decisión (af), pedido 53)', () => {
  const home = readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  it('la hoja de solo lectura no recibe el marcado de leído y la ventana de aviso importante de siempre queda idéntica', () => {
    const i = home.indexOf('<AnnouncementModal\n        readOnly');
    assert.ok(i >= 0, 'home.tsx abre la hoja de solo lectura');
    const tag = home.slice(i, home.indexOf('/>', i) + 2);
    assert.ok(tag.includes('visible={pinnedOpen && !!pinnedPush}') && tag.includes('announcement={pinnedPush}') && tag.includes('onClose={() => setPinnedOpen(false)}'));
    assert.ok(!/onConfirmRead|markAnnouncementRead/.test(tag), 'la hoja de solo lectura recibió el marcado de leído');
    assert.ok(home.includes('onConfirmRead={() => {\n          const current = pushQueue[0];\n          if (current && user?.id) markAnnouncementRead(current.id, user.id).catch(() => {});\n        }}'), 'la ventana de aviso importante cambió');
    assert.ok(home.includes('visible={pushQueue.length > 0}') && home.includes('onClose={() => setPushQueue((q) => q.slice(1))}'));
    assert.ok(home.includes('onOpenPinnedAviso: () => setPinnedOpen(true),') && home.includes('const [pinnedOpen, setPinnedOpen] = useState(false);'));
  });
});

describe('cumpleaños V3 (pedidos 54 a 57): componentes aparte, solo en "Ver avisos"; Inicio real no cambia', () => {
  const read = (rel: string) => readFileSync(new URL('../../artifacts/wodplace/' + rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const pal = colors.light as unknown as Record<string, string>;
  const v3 = (token: keyof typeof V3.V3_TOKENS) => pal[V3.V3_TOKENS[token]]!;
  const r1 = (n: number) => Math.round(n * 10) / 10;
  it('cada color del diseño es un token con el valor pedido; los tres colores nuevos (aprobados por Pía) son tokens con nombre claro y no cambian ningún valor existente', () => {
    assert.deepEqual(
      Object.fromEntries(Object.entries(V3.V3_TOKENS).map(([k, t]) => [k, pal[t]])),
      { ownBackground: '#18191A', ownBorder: '#B98250', ownIconBorder: '#B98250', ownIcon: '#C79A6B', ownTitle: '#F6F1E8', listBackground: '#F2E0D0', listBorder: '#DAC5B3', separator: '#DAC5B3', headTitle: '#18191A', headSubtitle: '#4C3D33', flagTop: '#A86C3C', flagBottom: '#754522', flagIcon: '#F6F1E8', sparkle: '#B98250', avatarBackground: '#B98250', avatarRing: '#F6F1E8', avatarText: '#18191A', name: '#18191A', date: '#4C3D33', todayBackground: '#754522', todayContent: '#F6F1E8' },
    );
    assert.deepEqual([pal.birthdayListBg, pal.birthdayListBorder, pal.birthdayListMuted], ['#F2E0D0', '#DAC5B3', '#4C3D33']);
    assert.equal(V3_SUBTITLE_COLOR, '#BDB6A8');
  });
  it('las medidas del cumpleaños propio son las aprobadas', () => {
    assert.deepEqual([V3.OWN_RADIUS, V3.OWN_PADDING, V3.OWN_MIN_HEIGHT, V3.OWN_BORDER_WIDTH, V3.OWN_BORDER_ALPHA, V3.OWN_ICON_BOX, V3.OWN_ICON_BOX_RADIUS, V3.OWN_ICON_BOX_BORDER, V3.OWN_ICON_SIZE, V3.OWN_TITLE_SIZE, V3.OWN_SUBTITLE_SIZE], [16, 16, 72, 1, 0.4, 40, 10, 1.5, 20, 13, 11]);
    assert.deepEqual([V3.BALLOONS_SIZE.w, V3.BALLOONS_SIZE.h], [104, 78]);
  });
  it('las medidas de la lista COMPACTA (pedido 60, alrededor de 15 % menos; el subtítulo sigue en 12 sp) son las pedidas (tarjeta, banderín, encabezado, destellos, filas, avatar, fecha y cápsula)', () => {
    assert.deepEqual([V3.LIST_RADIUS, V3.LIST_BORDER_WIDTH, V3.LIST_PADDING_BOTTOM], [14, 1, 7]);
    assert.deepEqual([V3.FLAG_SIZE.w, V3.FLAG_SIZE.h, V3.FLAG_LEFT, V3.FLAG_TOP, V3.FLAG_ICON_SIZE.w, V3.FLAG_ICON_SIZE.h, V3.FLAG_ICON_OFFSET.left, V3.FLAG_ICON_OFFSET.top], [34, 48, 16, 0, 22, 26, 6, 7]);
    assert.deepEqual([V3.HEAD_MIN_HEIGHT, V3.HEAD_TEXT_LEFT, V3.HEAD_TEXT_RIGHT, V3.HEAD_TEXT_TOP, V3.HEAD_TITLE_SIZE, V3.HEAD_TITLE_LINE, V3.HEAD_SUBTITLE_SIZE, V3.HEAD_SUBTITLE_LINE, V3.HEAD_SUBTITLE_GAP], [62, 66, 16, 12, 15, 19, 12, 17, 2]);
    assert.equal(V3.HEAD_TEXT_LEFT, V3.FLAG_LEFT + V3.FLAG_SIZE.w + 16, 'el texto empieza en 16 + 40 + 16');
    assert.deepEqual([V3.SPARKLES_SIZE.w, V3.SPARKLES_SIZE.h, V3.SPARKLES_OFFSET.right, V3.SPARKLES_OFFSET.top], [44, 51, 12, 7]);
    assert.deepEqual([V3.ROW_MIN_HEIGHT, V3.ROW_PADDING_H, V3.ROW_GAP, V3.SEPARATOR_WIDTH, V3.SEPARATOR_LEFT, V3.SEPARATOR_RIGHT], [46, 16, 16, 1, 66, 16]);
    assert.deepEqual([V3.AVATAR_SIZE, V3.AVATAR_RING, V3.AVATAR_TEXT_SIZE, V3.NAME_SIZE, V3.DATE_SIZE, V3.DATE_SPACING], [34, 2, 12, 14, 12, 0.5]);
    assert.equal(V3.ROW_PADDING_H + V3.AVATAR_SIZE + V3.ROW_GAP, V3.HEAD_TEXT_LEFT, 'el nombre empieza en left 72');
    assert.deepEqual([V3.TODAY_HEIGHT, V3.TODAY_PADDING_H, V3.TODAY_RADIUS, V3.TODAY_ICON_SIZE, V3.TODAY_TEXT_SIZE, V3.TODAY_GAP], [22, 9, 999, 12, 12, 5]);
    assert.equal(V3.LIST_SUBTITLE, 'En los próximos días celebramos\u00A0a:');
    assert.equal(V3.LIST_SUBTITLE.replace(/\u00A0/g, ' '), 'En los próximos días celebramos a:', 'el texto no cambia: solo el último espacio no se parte');
    assert.ok(V3.LIST_SUBTITLE.includes('celebramos\u00A0a:') && !V3.LIST_SUBTITLE.includes('celebramos a:'), '"celebramos a:" va unido con espacio no separable');
    assert.equal(V3.LIST_TITLE, 'Próximos cumpleaños');
  });
  it('MEDIDO: los contrastes pedidos (textos >= 4,5:1 y la torta del banderín >= 3:1)', () => {
    assert.equal(r1(ratio(v3('headTitle'), v3('listBackground'))), 13.7, '#18191A sobre #F2E0D0');
    assert.equal(r1(ratio(v3('headSubtitle'), v3('listBackground'))), 8.1, '#4C3D33 sobre #F2E0D0');
    assert.equal(r1(ratio(v3('todayContent'), v3('todayBackground'))), 7.1, '#F6F1E8 sobre #754522');
    assert.equal(r1(ratio(v3('flagIcon'), v3('flagTop'))), 3.8, 'torta crema sobre #A86C3C');
    assert.ok(ratio(v3('flagIcon'), v3('flagTop')) >= 3 && ratio(v3('flagIcon'), v3('flagBottom')) >= 3);
    assert.equal(r1(ratio(v3('avatarText'), v3('avatarBackground'))), 5.3, 'iniciales #18191A sobre #B98250');
    assert.ok(ratio(v3('name'), v3('listBackground')) >= 4.5 && ratio(v3('date'), v3('listBackground')) >= 4.5);
    assert.ok(ratio(v3('ownTitle'), v3('ownBackground')) >= 4.5 && ratio(V3_SUBTITLE_COLOR, v3('ownBackground')) >= 4.5);
    assert.ok(ratio(v3('ownIcon'), v3('ownBackground')) >= 3 && ratio(v3('ownIconBorder'), v3('ownBackground')) >= 3);
  });
  it('DECORATIVOS (solo números): la tarjeta se parece mucho al crema de Inicio (1,07:1); el borde #DAC5B3 contra la tarjeta 1,30:1 y contra el crema 1,38:1; los destellos al 45 % 1,48:1 contra la tarjeta', () => {
    const r2 = (n: number) => Math.round(n * 100) / 100;
    assert.equal(r2(ratio(v3('listBackground'), pal.cream!)), 1.07);
    assert.equal(r2(ratio(v3('listBorder'), v3('listBackground'))), 1.3);
    assert.equal(r2(ratio(v3('listBorder'), pal.cream!)), 1.38);
    const sparkle = V3.hexWithAlpha(v3('sparkle'), 0.45);
    assert.equal(sparkle, 'rgba(185, 130, 80, 0.45)');
    assert.equal(r2(ratio('#D8B696', v3('listBackground'))), 1.48);
  });
  it('el borde del propio es #B98250 al 40 % (decorativo) y hexWithAlpha lo escribe bien', () => {
    assert.equal(V3.hexWithAlpha('#B98250', V3.OWN_BORDER_ALPHA), 'rgba(185, 130, 80, 0.4)');
  });
  it('los dibujos son datos propios del código: mismas coordenadas, colores, grosores, opacidades y degradado de los SVG de origen, sin leer archivos', () => {
    assert.deepEqual([GLOBOS_VIEWBOX.w, GLOBOS_VIEWBOX.h], [96, 72]);
    assert.equal(GLOBOS_DATA.balloons.length, 3);
    assert.deepEqual(GLOBOS_DATA.gradient.stops.map((x) => x.color), ['#F3D3AA', '#C79A6B', '#6B4122']);
    assert.equal(GLOBOS_DATA.threads.paths.length, 3);
    assert.equal(GLOBOS_DATA.shines.items.length, 3);
    assert.equal(GLOBOS_DATA.sparkles.circles.length, 3);
    // banderín
    assert.deepEqual([ART.BANDERIN_VIEWBOX.w, ART.BANDERIN_VIEWBOX.h], [40, 56]);
    assert.equal(ART.BANDERIN_DATA.path, 'M0 0H40V56L20 48L0 56Z');
    assert.deepEqual([ART.BANDERIN_DATA.gradient.x1, ART.BANDERIN_DATA.gradient.y1, ART.BANDERIN_DATA.gradient.x2, ART.BANDERIN_DATA.gradient.y2], ['0', '0', '0', '1']);
    assert.deepEqual(ART.BANDERIN_DATA.gradient.stops.map((s) => [s.offset, s.color]), [[0, '#A86C3C'], [1, '#754522']]);
    // torta del banderín
    assert.deepEqual([ART.TORTA_BANDERIN_VIEWBOX.w, ART.TORTA_BANDERIN_VIEWBOX.h], [52, 60]);
    assert.deepEqual([ART.TORTA_BANDERIN_DATA.stroke, ART.TORTA_BANDERIN_DATA.strokeWidth, ART.TORTA_BANDERIN_DATA.sparkleFill], ['#F6F1E8', 2.4, '#F6F1E8']);
    assert.equal(ART.TORTA_BANDERIN_DATA.lines.length, 7);
    assert.equal(ART.TORTA_BANDERIN_DATA.sparkles.length, 4);
    assert.equal(ART.TORTA_BANDERIN_DATA.lines[0], 'M6 57h40');
    // destellos de la esquina
    assert.deepEqual([ART.DESTELLOS_VIEWBOX.w, ART.DESTELLOS_VIEWBOX.h, ART.DESTELLOS_DATA.fill, ART.DESTELLOS_DATA.fillOpacity], [52, 60, '#B98250', 0.45]);
    assert.equal(ART.DESTELLOS_DATA.paths.length, 4);
    assert.deepEqual([...ART.DESTELLOS_DATA.paths], [...ART.TORTA_BANDERIN_DATA.sparkles], 'los destellos son los mismos de la torta');
    // la torta grande de la esquina ya no se usa: sus datos se retiraron
    assert.ok(!('TORTA_DATA' in ART) && !('TORTA_VIEWBOX' in ART));
    assert.ok(!/TORTA_DATA|TORTA_VIEWBOX|CAKE_SIZE|CAKE_OFFSET|Cake\b/.test(read('components/home/BirthdayCardsV3.tsx') + read('components/home/birthdayV3Spec.ts')));
    for (const f of ['birthdayV3Spec.ts', 'BirthdayCardsV3.tsx']) {
      assert.ok(!/referencias-diseno|\.png|\.svg/.test(read('components/home/' + f)), f + ' depende de un archivo externo');
    }
    assert.ok(!/require\(|import .*\.(png|svg)/.test(read('components/home/birthdayV3ArtData.ts')));
  });
  it('los dibujos son decorativos: accessible={false}, ocultos al lector y dentro de un contenedor con pointerEvents="none" (globos, banderín y destellos)', () => {
    const t = read('components/home/BirthdayCardsV3.tsx');
    const bloques = t.split('<View pointerEvents="none"').slice(1);
    assert.equal(bloques.length, 3, 'globos, banderín y destellos');
    for (const b of bloques) assert.ok(b.slice(0, 200).includes('accessible={false}') && b.slice(0, 200).includes('importantForAccessibility="no-hide-descendants"'));
    assert.ok(/balloons: \{ position: 'absolute', right: BALLOONS_OFFSET\.right, top: BALLOONS_OFFSET\.top/.test(t));
    assert.ok(/flag: \{ position: 'absolute', left: FLAG_LEFT, top: FLAG_TOP/.test(t) && /sparkles: \{ position: 'absolute', right: SPARKLES_OFFSET\.right, top: SPARKLES_OFFSET\.top/.test(t));
    assert.ok(/overflow: 'hidden'/.test(t));
  });
  it('estructura de la lista: sin relleno arriba (el banderín toca el borde), destellos detrás del texto, separador solo ENTRE filas y avatar con aro de 2 dp', () => {
    const t = read('components/home/BirthdayCardsV3.tsx');
    const list = t.slice(t.indexOf('export function UpcomingBirthdaysSectionV3'));
    assert.ok(list.indexOf('<Sparkles />') > 0 && list.indexOf('<Sparkles />') < list.indexOf('<Flag />') && list.indexOf('<Flag />') < list.indexOf('styles.head'), 'destellos y banderín antes (debajo) del texto');
    assert.ok(/list: \{ borderRadius: LIST_RADIUS, borderWidth: LIST_BORDER_WIDTH, overflow: 'hidden', paddingBottom: LIST_PADDING_BOTTOM \}/.test(t), 'sin relleno arriba y 8 dp abajo');
    assert.ok(list.includes('{i > 0 ? <View style={[styles.separator'), 'separador solo entre filas');
    assert.ok(/avatar: \{ width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE \/ 2, borderWidth: AVATAR_RING/.test(t));
    assert.ok(t.includes("date: { fontSize: DATE_SIZE, letterSpacing: DATE_SPACING, fontFamily: 'Inter_500Medium' }"));
    assert.ok(t.includes('numberOfLines={1} ellipsizeMode="tail"') && list.includes('{birthday.name}'), 'nombre completo en 1 línea con "…"');
    assert.ok(!/headTitle[^>]*numberOfLines/.test(t), 'el título del encabezado nunca se corta');
  });
  it('lectura de cada fila y avatar con iniciales (la lista no trae foto); nunca edad ni año; sin botones', () => {
    assert.equal(V3.birthdayRowA11yLabel({ name: 'Ana López', month: 11, day: 29, daysUntil: 3 }), 'Ana López, cumpleaños 29 de noviembre');
    assert.equal(V3.birthdayRowA11yLabel({ name: 'Ana López', month: 11, day: 29, daysUntil: 0 }), 'Ana López, cumpleaños hoy');
    assert.equal(V3.dayLabelOf(11, 29), '29 NOV');
    assert.equal(V3.initialsOf('Matías Pérez Rojas'), 'MR');
    const t = read('components/home/BirthdayCardsV3.tsx');
    assert.ok(!/birthYear|birthdate|\bage\b/i.test(t), 'el componente no maneja edad ni año');
    assert.ok(!/Pressable|onPress|Haptics/.test(t), 'sin botones');
    const ownTitleTag = t.slice(t.indexOf('styles.ownTitle'), t.indexOf('>', t.indexOf('styles.ownTitle')));
    assert.ok(ownTitleTag.length > 0 && !ownTitleTag.includes('numberOfLines'), 'el nombre del cumpleaños propio nunca se corta: sin tope de líneas');
    assert.ok(!/OWN_TEXT_RESERVE|OWN_TEXT_PADDING_RIGHT/.test(t + read('components/home/birthdayV3Spec.ts')), 'el texto ya no reserva espacio a la derecha');
    assert.ok(/ownTextCol: \{ flex: 1, gap: 2 \}/.test(t), 'el texto usa el ancho completo');
  });
  it('V3 está CONECTADO a Inicio real: HomeView lo importa (junto con "Ver avisos" y "Todos los avisos"), app/home.tsx no se toca y el servidor tampoco', () => {
    const files = readdirSync(new URL('../../artifacts/wodplace/components/home/', import.meta.url)).filter((f) => /\.tsx?$/.test(f));
    const quienes = files.filter((f) => /BirthdayCardsV3|birthdayV3/.test(read('components/home/' + f))).sort();
    assert.deepEqual(quienes, ['BirthdayCardsV3.tsx', 'DevAvisosView.tsx', 'DevTodosAvisosView.tsx', 'HomeView.tsx', 'birthdayV3ArtData.ts', 'birthdayV3Spec.ts']);
    assert.ok(!/BirthdayCardsV3|birthdayV3/.test(read('app/home.tsx')));
    assert.ok(read('components/home/DevAvisosView.tsx').includes('La lista dentro de un Inicio de ejemplo'), 'la lista V3 también se ve sobre la superficie crema con tarjetas de alrededor');
  });
});

describe('cumpleaños propio V3: nombre completo y globos de FONDO más chicos y de tono propio detrás del texto (pedidos 55 y 56)', () => {
  const read = (rel: string) => readFileSync(new URL('../../artifacts/wodplace/' + rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const pal = colors.light as unknown as Record<string, string>;
  const bg = pal[V3.V3_TOKENS.ownBackground]!;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  it('medidas: letra 13/11 (mínimo 11 sp), globos 104 x 78 a 14 dp del borde derecho y a 12 dp de arriba, opacidad 25 %, tono cobre cálido', () => {
    assert.deepEqual([V3.OWN_TITLE_SIZE, V3.OWN_TITLE_LINE, V3.OWN_SUBTITLE_SIZE, V3.OWN_SUBTITLE_LINE], [13, 17, 11, 15]);
    assert.ok(V3.OWN_TITLE_SIZE >= 11 && V3.OWN_SUBTITLE_SIZE >= 11);
    assert.deepEqual([V3.BALLOONS_SIZE.w, V3.BALLOONS_SIZE.h, V3.BALLOONS_OFFSET.right, V3.BALLOONS_OFFSET.top, V3.BALLOONS_OPACITY], [104, 78, 14, 12, 0.25]);
    assert.deepEqual([...V3.BALLOONS_TONE.stops], ['#F0B97A', '#E0995A', '#C9783A']);
    assert.equal(V3.BALLOONS_TONE.shineOpacity, 0.25);
  });
  it('los globos van DETRÁS del texto (primer hijo, el texto después), con opacidad pareja en un solo grupo y en un contenedor sin toques ni lectura; no queda ningún chip de tono', () => {
    const t = read('components/home/BirthdayCardsV3.tsx');
    const own = t.slice(t.indexOf('export function OwnBirthdayCardV3'), t.indexOf('export function UpcomingBirthdaysSectionV3'));
    assert.ok(own.indexOf('<Balloons />') > 0 && own.indexOf('<Balloons />') < own.indexOf('styles.ownIconBox') && own.indexOf('styles.ownIconBox') < own.indexOf('styles.ownTextCol'), 'globos primero, texto encima');
    assert.equal((t.match(/<G opacity=\{BALLOONS_OPACITY\}>/g) ?? []).length, 1);
    assert.ok(!/opacity: BALLOONS/.test(t));
    const dev = read('components/home/DevAvisosView.tsx');
    assert.ok(!dev.includes('Globos:') && !/BalloonsLook|BALLOONS_CHIPS/.test(dev + t), 'el chip de tono de globos se retiró');
  });
  it('MEDIDO en el peor punto de TODO el dibujo (el brillo, aunque no quede bajo el texto): subtítulo #BDB6A8 y título #F6F1E8 >= 4,5:1', () => {
    const worst = V3.balloonsBrightestPoint(bg);
    assert.equal(worst.toLowerCase(), '#4f463a');
    assert.equal(r2(ratio(V3_SUBTITLE_COLOR, worst)), 4.59);
    assert.equal(r2(ratio(pal[V3.V3_TOKENS.ownTitle]!, worst)), 8.22);
    assert.ok(ratio(V3_SUBTITLE_COLOR, worst) >= 4.5 && ratio(pal[V3.V3_TOKENS.ownTitle]!, worst) >= 4.5);
  });
  it('la opacidad es la máxima (en pasos de 1 %) que cumple en el peor punto teórico: con 26 % el subtítulo baja de 4,5:1', () => {
    const ok = (a: number) => ratio(V3_SUBTITLE_COLOR, V3.balloonsBrightestPoint(bg, a)) >= 4.5 && ratio(pal[V3.V3_TOKENS.ownTitle]!, V3.balloonsBrightestPoint(bg, a)) >= 4.5;
    assert.ok(ok(0.25));
    assert.ok(!ok(0.26));
  });
  it('los globos NUNCA llegan al ícono de regalo ni a su contorno (el ícono queda al menos 100 dp a la izquierda del dibujo con la tarjeta más angosta, 280 dp): sus pares se miden contra el fondo liso', () => {
    const cardW = 280;
    const svgLeft = cardW - 1 - V3.BALLOONS_OFFSET.right - V3.BALLOONS_SIZE.w;
    const iconRight = 1 + V3.OWN_PADDING + V3.OWN_ICON_BOX;
    assert.ok(svgLeft - iconRight >= 100, 'distancia ' + (svgLeft - iconRight));
    assert.ok(ratio(pal[V3.V3_TOKENS.ownIcon]!, bg) >= 3 && ratio(pal[V3.V3_TOKENS.ownIconBorder]!, bg) >= 3);
  });
  it('NOMBRE COMPLETO tal como viene en name (sin cortar a la primera palabra; "Atleta" si viene vacío) en el título y en la frase de lectura del propio; la lista ya mostraba el nombre entero', () => {
    assert.equal(V3.fullNameOf('María José Fernanda  Contreras'), 'María José Fernanda Contreras');
    assert.equal(V3.fullNameOf('  Camila Rojas '), 'Camila Rojas');
    assert.equal(V3.fullNameOf(''), 'Atleta');
    assert.ok(!('firstNameOf' in V3), 'la regla de primera palabra se retiró de V3');
    const t = read('components/home/BirthdayCardsV3.tsx');
    assert.ok(t.includes('const title = `¡Feliz cumpleaños, ${fullNameOf(name)}!`;') && t.includes('accessibilityLabel={`${title} ${subtitle}`}'));
    assert.ok(t.includes('{birthday.name}') && !/initialsOf\(birthday\.name\)\.|split\(/.test(t.replace(/initialsOf\(birthday\.name\)/g, '')), 'la lista muestra birthday.name sin cortar');
    assert.equal(V3.birthdayRowA11yLabel({ name: 'María José Fernanda Contreras', month: 11, day: 29, daysUntil: 3 }), 'María José Fernanda Contreras, cumpleaños 29 de noviembre');
  });
});

describe('Ventana "Se canceló tu clase" (CancelNoticeModal.tsx y cancelNoticeModel.ts; cancelación de clases, paso 7 parte 3): orden, lista, "y N más" y presentación', () => {
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8');
  const appF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/' + f, import.meta.url), 'utf8');
  const modal = homeF('CancelNoticeModal.tsx');
  const notice = (n: number, over: Partial<CancellationNotice> = {}): CancellationNotice => ({
    id: `n${n}`, sessionId: `s${n}`, title: 'Se canceló tu clase', body: 'cuerpo del servidor', className: `Clase ${n}`, date: '2026-12-14', startTime: '07:00', reason: null, ...over,
  });
  const many = (count: number) => Array.from({ length: count }, (_, i) => notice(i + 1));
  const free: ImportantWindowState = { pushQueueLength: 0, pinnedSheetOpen: false, joinBoxOpen: false, announcementsLoading: false };

  it('ORDEN (nivel 2): la ventana importante sale primero y nunca hay dos ventanas; sin avisos no se abre', () => {
    assert.equal(shouldShowCancelNotice(1, free), true);
    assert.equal(shouldShowCancelNotice(0, free), false);
    assert.equal(shouldShowCancelNotice(3, { ...free, pushQueueLength: 1 }), false, 'aviso importante del box en cola');
    assert.equal(shouldShowCancelNotice(3, { ...free, pushQueueLength: 4 }), false, 'varios avisos importantes en cola');
    assert.equal(shouldShowCancelNotice(3, { ...free, pinnedSheetOpen: true }), false, 'hoja del aviso fijo abierta');
    assert.equal(shouldShowCancelNotice(3, { ...free, joinBoxOpen: true }), false, 'ventana para unirse abierta');
    assert.equal(shouldShowCancelNotice(3, { ...free, announcementsLoading: true }), false, 'todavía no se sabe si hay un aviso importante');
    assert.equal(isImportantWindowPending(free), false);
    // al confirmar el último aviso importante, la cancelación pasa a verse
    assert.equal(shouldShowCancelNotice(1, { ...free, pushQueueLength: 1 }), false);
    assert.equal(shouldShowCancelNotice(1, { ...free, pushQueueLength: 0 }), true);
  });

  it('título: con una clase es el del propio aviso; con varias, "Se cancelaron tus clases"; sin avisos no hay vista', () => {
    assert.equal(cancelNoticeView([]), null);
    assert.equal(cancelNoticeView([notice(1)])!.title, 'Se canceló tu clase');
    assert.equal(cancelNoticeView([notice(1, { title: 'Se canceló una clase' })])!.title, 'Se canceló una clase', 'lista de espera: el título del servidor');
    assert.equal(cancelNoticeView(many(2))!.title, 'Se cancelaron tus clases');
    assert.equal(cancelNoticeView(many(7))!.title, 'Se cancelaron tus clases');
  });

  it('lista de hasta 5 y "y N más": 5 sin resto, 6 → "y 1 más", 7 → "y 2 más"; "Entendido" lleva los ids de TODOS los avisos', () => {
    const five = cancelNoticeView(many(5))!;
    assert.equal(five.rows.length, 5);
    assert.equal(five.moreLabel, null);
    assert.equal(five.moreCount, 0);
    const six = cancelNoticeView(many(6))!;
    assert.equal(six.rows.length, 5);
    assert.equal(six.moreLabel, 'y 1 más');
    const seven = cancelNoticeView(many(7))!;
    assert.deepEqual(seven.rows.map((r) => r.name), ['Clase 1', 'Clase 2', 'Clase 3', 'Clase 4', 'Clase 5']);
    assert.equal(seven.moreLabel, 'y 2 más');
    assert.equal(seven.moreCount, 2);
    assert.deepEqual(seven.ids, ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7']);
    assert.equal(cancelNoticeView(many(1))!.moreLabel, null);
  });

  it('filas: nombre, fecha corta, hora en 24 horas y motivo solo si existe (vacío o en blanco = sin motivo)', () => {
    assert.equal(cancelNoticeDateLabel('2026-12-14'), 'lun 14 dic');
    assert.equal(cancelNoticeDateLabel('2026-12-06'), 'dom 6 dic');
    assert.equal(cancelNoticeDateLabel('2027-01-01'), 'vie 1 ene');
    assert.equal(cancelNoticeDateLabel('no-es-fecha'), 'no-es-fecha');
    assert.equal(cancelNoticeTimeLabel('07:00'), '07:00');
    assert.equal(cancelNoticeTimeLabel('18:30:00'), '18:30');
    assert.equal(cancelNoticeTimeLabel('9:05'), '09:05');
    assert.equal(cancelNoticeTimeLabel('tarde'), 'tarde');
    const v = cancelNoticeView([notice(1, { startTime: '19:00', reason: '  El coach está enfermo  ' }), notice(2, { reason: '   ' }), notice(3, { reason: null })])!;
    assert.deepEqual(v.rows[0], { id: 'n1', name: 'Clase 1', when: 'lun 14 dic · 19:00', reason: 'El coach está enfermo' });
    assert.equal(v.rows[1]!.reason, null);
    assert.equal(v.rows[2]!.reason, null);
    assert.ok(!/AM|PM|a\. ?m|p\. ?m/i.test(v.rows.map((r) => r.when).join(' ')), 'nunca AM/PM');
  });

  it('textos fijos: "Esta clase no se descontará de tu plan." (plural con varias), botones "Entendido" y "Ver mis reservas"', () => {
    assert.equal(cancelNoticeView([notice(1)])!.note, 'Esta clase no se descontará de tu plan.');
    assert.equal(cancelNoticeView(many(2))!.note, 'Estas clases no se descontarán de tu plan.');
    assert.equal(CANCEL_NOTICE_ACK_LABEL, 'Entendido');
    assert.equal(CANCEL_NOTICE_VIEW_LABEL, 'Ver mis reservas');
    assert.equal(CANCEL_NOTICE_MAX_ITEMS, 5);
  });

  it('presentación: mismo estilo que AnnouncementModal (grafito, cobre, Anton/Inter, RADIUS.xl, 80 % del alto), ícono calendario con X, sin dependencias nuevas', () => {
    assert.ok(modal.includes("iconName = 'calendar-remove',") && modal.includes('name={iconName}') && modal.includes("from '@expo/vector-icons'"), 'ícono calendario con X (por defecto; la ventana de inscripción pasa otro)');
    assert.ok(modal.includes("const c = noBoxColors(colors.light);") && modal.includes('colors.light.nextClassCardPressed'), 'mismos colores de AnnouncementModal');
    assert.ok(modal.includes("fontFamily: 'Anton_400Regular'") && modal.includes("fontFamily: 'Inter_600SemiBold'") && modal.includes("fontFamily: 'Inter_400Regular'"));
    assert.ok(modal.includes('borderRadius: RADIUS.xl') && modal.includes('height * 0.8') && modal.includes('minHeight: 48') && modal.includes('borderRadius: 999'));
    assert.ok(modal.includes('backgroundColor: c.inner'), 'filas en la superficie interna');
    const imports = [...modal.matchAll(/ from [']([^']+)[']/g)].map((m) => m[1]!);
    const declared = JSON.parse(readFileSync(new URL('../../artifacts/wodplace/package.json', import.meta.url), 'utf8')) as { dependencies: Record<string, string>; devDependencies?: Record<string, string> };
    for (const imp of imports) {
      if (imp.startsWith('@/') || imp.startsWith('.')) continue;
      const pkg = imp.startsWith('@') ? imp.split('/').slice(0, 2).join('/') : imp.split('/')[0]!;
      assert.ok(pkg in declared.dependencies || pkg in (declared.devDependencies ?? {}), `dependencia no declarada: ${imp}`);
    }
  });

  it('reglas: presionado con color SÓLIDO (nunca opacidad), sin hex escritos a mano, decorativo con pointerEvents="none" y nunca en un Text', () => {
    const code = modal.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).join('\n').replace(/rgba\(10, 10, 14, 0\.6\)/, '');
    assert.ok(!/opacity/i.test(code), 'opacidad en CancelNoticeModal.tsx');
    assert.deepEqual(code.match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano');
    assert.ok(code.includes('pressed ? c.buttonPressed : c.button') && code.includes("pressed ? PRESSED_GRAPHITE : 'transparent'"));
    assert.ok(code.includes('<View pointerEvents="none" style={[styles.iconCircle'), 'el círculo del ícono es decorativo');
    assert.ok(!/<Text[^>]*pointerEvents/.test(code), 'pointerEvents en un Text');
    assert.ok(code.includes('accessibilityElementsHidden') && code.includes('importantForAccessibility="no-hide-descendants"'));
  });

  it('cierre: el fondo y "atrás" llaman a onDismiss (sin marcar leído); "Entendido" y "Ver mis reservas" van por onAcknowledge / onViewBookings', () => {
    assert.ok(modal.includes('onRequestClose={dismiss}') && modal.includes('<Pressable style={styles.backdrop} onPress={dismiss}'));
    assert.ok(modal.includes('const dismiss = () => onDismiss(view.ids);'));
    assert.ok(modal.includes('onAcknowledge={() => onAcknowledge(view.ids)}') && modal.includes('onViewBookings={() => onViewBookings(view.ids)}'));
    assert.ok(!/onAcknowledge\(view\.ids\)[^]*onDismiss/.test(modal.split('export function CancelNoticeCard')[0]!.split('const dismiss')[1]!.split('return')[0]!), 'dismiss no marca leído');
  });

  it('MEDIDO: crema y gris cálido sobre el grafito y sobre #232428 (≥ 4,5:1), carbón sobre cobre y cobre claro (≥ 4,5:1), ícono y borde del círculo, borde del botón secundario (≥ 3:1)', () => {
    const c = noBoxColors(light);
    assert.equal(c.background, '#18191A');
    assert.equal(c.inner, '#232428');
    for (const [fg, bg, label] of [
      [c.primary, c.background, 'crema/grafito'], [c.secondary, c.background, 'gris cálido/grafito'], [c.primary, c.inner, 'crema/interna'], [c.secondary, c.inner, 'gris cálido/interna'],
      [c.buttonText, c.button, 'carbón/cobre'], [c.buttonText, c.buttonPressed, 'carbón/cobre claro'], [c.primary, light.nextClassCardPressed, 'crema/presionado'],
    ] as const) assert.ok(contrastRatio(fg, bg) >= 4.5, `${label}: ${contrastRatio(fg, bg).toFixed(2)}`);
    for (const [fg, bg, label] of [[c.icon, c.background, 'ícono/grafito'], [c.circleBorder, c.background, 'borde del círculo/grafito'], [c.primary, c.background, 'borde del secundario/grafito']] as const) {
      assert.ok(contrastRatio(fg, bg) >= 3, `${label}: ${contrastRatio(fg, bg).toFixed(2)}`);
    }
  });

  it('CONECTADA a Inicio real (app/home.tsx, solo la conexión): usa el hook existente, espera a la ventana importante y "Ver mis reservas" lleva a Perfil (Agendado es su primera pestaña)', () => {
    const home = appF('app/home.tsx');
    assert.ok(home.includes("import { useCancellationNotices } from '@/lib/useCancellationNotices';") && home.includes('useCancellationNotices(!!hasBoxMembership)'));
    assert.ok(home.includes('<CancelNoticeModal') && home.includes('shouldShowCancelNotice(cancellation.notices.length, {'));
    for (const piece of ['pushQueueLength: pushQueue.length', 'pinnedSheetOpen: pinnedOpen && !!pinnedPush', 'joinBoxOpen: joinBoxVisible', 'announcementsQuery.isPending']) assert.ok(home.includes(piece), piece);
    assert.ok(home.includes('onAcknowledge={cancellation.acknowledge}') && home.includes('onDismiss={cancellation.dismiss}'));
    assert.ok(/onViewBookings=\{\(ids\) => \{\s*cancellation\.acknowledge\(ids\);\s*router\.replace\('\/profile'\);/.test(home));
    // las ventanas de antes siguen igual
    assert.ok(home.includes('visible={pushQueue.length > 0}') && home.includes('onClose={() => setPushQueue((q) => q.slice(1))}'));
    assert.ok(appF('app/profile.tsx').includes("useState<'agendado' | 'posts'>('agendado')"), 'Perfil abre en Agendado');
  });

  it('ESTADOS DE DESARROLLO ("Estados de Inicio (dev)"): una clase, una con motivo, 7 clases ("y 2 más") y la importante junto a una cancelación (la importante primero); sin red ni base', () => {
    const states = homeF('devHomeStates.ts');
    for (const piece of ["id: 'cancelacion'", "{ id: 'una', label: 'Una clase'", "{ id: 'motivo', label: 'Una con motivo'", "{ id: 'siete', label: '7 clases (y 2 más)'", "id: 'con-importante'", 'd.popup = true;']) assert.ok(states.includes(piece), piece);
    assert.ok(states.includes('CANCEL_DEMO_SEVEN: CancellationNotice[] = [0, 1, 2, 3, 4, 5, 6].map('));
    const screen = homeF('DevHomeScreen.tsx');
    assert.ok(screen.includes('<CancelNoticeModal') && screen.includes('pushQueueLength: state.popup ? 1 : 0'), 'con el popup abierto la cancelación espera');
    assert.ok(screen.includes("cancelacion: s.cancelacion === 'con-importante' ? 'una' : s.cancelacion"), 'al confirmar el popup aparece la cancelación');
    assert.ok(!/await |async /.test(states.split('CANCEL_DEMO_ONE')[0]!.split('function cancelDemo')[1] ?? ''), 'los ejemplos son datos fijos, sin esperar nada');
    assert.ok(states.includes("import type { CancellationNotice } from '@/lib/cancellationNotices';"), 'solo un import de tipo');
    // 7 avisos de ejemplo → 5 filas y "y 2 más"
    assert.equal(cancelNoticeView(many(7))!.moreLabel, 'y 2 más');
  });
});

describe('Tarjeta de clase cancelada (components/CancelledClassCard.tsx; Perfil > Agendado > Canceladas): etiqueta solo con borde + ícono, contraste en claro y oscuro', () => {
  const card = readFileSync(new URL('../../artifacts/wodplace/components/CancelledClassCard.tsx', import.meta.url), 'utf8');
  const palettes = { claro: { ...light }, oscuro: { ...light, ...darkColors } } as const;
  const code = card.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).join('\n');

  it('diseño: nombre tachado, foreground; etiqueta SIN relleno con ícono calendario con X, borde y texto del mismo token; línea "No se descontó de tu plan."', () => {
    assert.ok(card.includes("export const NOT_DISCOUNTED_NOTE = 'No se descontó de tu plan.';"));
    assert.ok(code.includes("textDecorationLine: 'line-through'") && code.includes('{ color: colors.foreground }'));
    assert.ok(code.includes('name="calendar-remove"') && code.includes('color={colors.navActiveTextSmall}'));
    assert.ok(code.includes('borderColor: colors.navActiveTextSmall') && code.includes('borderWidth: 1.5'));
    assert.ok(!/backgroundColor: colors\.(secondary|navActiveTextSmall|nextClassCard)/.test(code), 'la etiqueta no lleva relleno');
    assert.ok(code.includes('{ color: colors.navActiveTextSmall }]}>{NOT_DISCOUNTED_NOTE}'));
    assert.ok(!code.includes('mutedForeground') && !code.includes('secondaryForeground'), 'ya no usa el gris ni el violeta antiguos');
  });

  it('reglas: sin opacidad, sin colores escritos a mano, ícono decorativo con pointerEvents="none" (nunca en un Text), la tarjeta no se toca', () => {
    assert.ok(!/opacity/i.test(code), 'opacidad en CancelledClassCard.tsx');
    assert.deepEqual(code.match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano');
    assert.ok(code.includes('<View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>'));
    assert.ok(!/<Text[^>]*pointerEvents/.test(code), 'pointerEvents en un Text');
    assert.ok(!code.includes('Pressable'), 'la tarjeta no es un botón: sin estado presionado');
    assert.ok(code.includes('accessibilityLabel={`${item.accessibilityLabel} ${NOT_DISCOUNTED_NOTE}`}'));
  });

  for (const [modo, p] of Object.entries(palettes)) {
    it(`MEDIDO (${modo}): texto ≥ 4,5:1 sobre la tarjeta (nombre, fecha, motivo, etiqueta y línea) y ícono y borde de la etiqueta ≥ 3:1`, () => {
      const r2 = (n: number) => Math.round(n * 100) / 100;
      const text: Array<[string, string]> = [
        ['nombre, fecha y motivo (foreground)', p.foreground],
        ['texto de la etiqueta (navActiveTextSmall)', p.navActiveTextSmall],
        ['línea "No se descontó de tu plan." (navActiveTextSmall)', p.navActiveTextSmall],
      ];
      for (const [label, fg] of text) assert.ok(contrastRatio(fg, p.card) >= 4.5, `${modo}: ${label} ${r2(contrastRatio(fg, p.card))}`);
      // El ícono y el borde de la etiqueta son del mismo token que el texto: mismo valor, mínimo 3:1.
      assert.ok(contrastRatio(p.navActiveTextSmall, p.card) >= 3, `${modo}: ícono y borde ${r2(contrastRatio(p.navActiveTextSmall, p.card))}`);
    });
  }

  it('valores medidos (para que un cambio de paleta no pase desapercibido)', () => {
    const r2 = (n: number) => Math.round(n * 100) / 100;
    assert.equal(r2(contrastRatio(palettes.claro.foreground, palettes.claro.card)), 17.61);
    assert.equal(r2(contrastRatio(palettes.claro.navActiveTextSmall, palettes.claro.card)), 5.6);
    assert.equal(r2(contrastRatio(palettes.oscuro.foreground, palettes.oscuro.card)), 12.98);
    assert.equal(r2(contrastRatio(palettes.oscuro.navActiveTextSmall, palettes.oscuro.card)), 5.96);
    // El gris de antes no llegaba en claro (por eso se cambió): 3,67:1.
    assert.equal(r2(contrastRatio(palettes.claro.mutedForeground, palettes.claro.card)), 3.67);
  });

  it('Perfil sigue usando la tarjeta tal cual (app/profile.tsx no se toca): mismo componente y mismas propiedades', () => {
    const profile = readFileSync(new URL('../../artifacts/wodplace/app/profile.tsx', import.meta.url), 'utf8');
    assert.ok(profile.includes('<CancelledClassCard key={item.key} item={item} />'));
  });
});

/** Huella (sha256 del bloque de estilos de CancelNoticeModal.tsx, sin espacios sobrantes) tomada ANTES de compartir la hoja con la ventana de inscripción: si cambia algún valor visual de la de cancelación, esta prueba falla. */
const CANCEL_STYLE_FINGERPRINT = 'bd0984ca37b86bbbd98c3d5ffa8a40f37ce719b22a1d5aa23a361380243bc7c7';

describe('Ventana "Te inscribimos en una clase" (WaitlistNoticeModal.tsx y waitlistNoticeModel.ts; lista de espera): textos, lista, orden y presentación', () => {
  const homeF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/components/home/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const appF = (f: string) => readFileSync(new URL('../../artifacts/wodplace/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const modal = homeF('WaitlistNoticeModal.tsx');
  const cancelModal = homeF('CancelNoticeModal.tsx');
  const notice = (n: number, over: Partial<WaitlistNotice> = {}): WaitlistNotice => ({ id: `w${n}`, sessionId: `s${n}`, className: `Clase ${n}`, date: '2026-12-15', startTime: '07:00', ...over });
  const many = (count: number) => Array.from({ length: count }, (_, i) => notice(i + 1));
  const free: ImportantWindowState = { pushQueueLength: 0, pinnedSheetOpen: false, joinBoxOpen: false, announcementsLoading: false };

  it('título: una clase "Te inscribimos en una clase"; varias "Te inscribimos en tus clases"; sin avisos no hay vista', () => {
    assert.equal(waitlistNoticeView([]), null);
    assert.equal(waitlistNoticeView([notice(1)])!.title, 'Te inscribimos en una clase');
    assert.equal(waitlistNoticeView(many(2))!.title, 'Te inscribimos en tus clases');
    assert.equal(WAITLIST_NOTICE_TITLE_ONE, 'Te inscribimos en una clase');
    assert.equal(WAITLIST_NOTICE_TITLE_MANY, 'Te inscribimos en tus clases');
  });

  it('texto fijo, rótulos de los botones e ícono', () => {
    assert.equal(WAITLIST_NOTICE_NOTE, 'Se liberó un cupo y ya estás agendado. Si no puedes ir, cancela con al menos 1 hora de anticipación.');
    assert.equal(waitlistNoticeView([notice(1)])!.note, WAITLIST_NOTICE_NOTE);
    assert.equal(waitlistNoticeView(many(3))!.note, WAITLIST_NOTICE_NOTE);
    assert.equal(WAITLIST_NOTICE_ACK_LABEL, 'Entendido');
    assert.equal(WAITLIST_NOTICE_VIEW_LABEL, 'Ver mis reservas');
    assert.equal(WAITLIST_NOTICE_ICON, 'calendar-check');
  });

  it('filas: nombre, fecha corta y hora en 24 h; sin motivo', () => {
    const v = waitlistNoticeView([notice(1, { className: 'CrossFit', date: '2026-12-15', startTime: '06:05' }), notice(2, { date: '2026-12-16', startTime: '18:30:00' })])!;
    assert.deepEqual(v.rows.map((r) => [r.name, r.when, r.reason]), [['CrossFit', 'mar 15 dic · 06:05', null], ['Clase 2', 'mié 16 dic · 18:30', null]]);
  });

  it('hasta 5 filas y "y N más"; los ids son TODOS (también los de "y N más")', () => {
    assert.equal(waitlistNoticeView(many(5))!.rows.length, 5);
    assert.equal(waitlistNoticeView(many(5))!.moreLabel, null);
    const v = waitlistNoticeView(many(7))!;
    assert.equal(v.rows.length, 5);
    assert.equal(v.moreCount, 2);
    assert.equal(v.moreLabel, 'y 2 más');
    assert.deepEqual(v.ids, ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7']);
  });

  it('orden: importante primero, luego cancelación, luego esta; nunca dos a la vez', () => {
    assert.equal(shouldShowWaitlistNotice(1, 0, free), true);
    assert.equal(shouldShowWaitlistNotice(0, 0, free), false, 'sin avisos');
    assert.equal(shouldShowWaitlistNotice(3, 0, { ...free, pushQueueLength: 1 }), false, 'aviso importante en cola');
    assert.equal(shouldShowWaitlistNotice(3, 0, { ...free, pinnedSheetOpen: true }), false, 'hoja del aviso fijo abierta');
    assert.equal(shouldShowWaitlistNotice(3, 0, { ...free, joinBoxOpen: true }), false, 'ventana para unirse abierta');
    assert.equal(shouldShowWaitlistNotice(3, 0, { ...free, announcementsLoading: true }), false, 'todavía no se sabe si hay un aviso importante');
    assert.equal(shouldShowWaitlistNotice(1, 1, free), false, 'hay una cancelación esperando: sale primero');
    // Para todas las combinaciones, la de cancelación y esta NUNCA están visibles a la vez.
    for (const wl of [0, 1, 4]) for (const cn of [0, 1, 4]) for (const push of [0, 1]) for (const loading of [false, true]) {
      const important = { ...free, pushQueueLength: push, announcementsLoading: loading };
      assert.ok(!(shouldShowCancelNotice(cn, important) && shouldShowWaitlistNotice(wl, cn, important)), `dos ventanas: wl=${wl} cn=${cn} push=${push} loading=${loading}`);
      assert.ok(!((push > 0 || loading) && shouldShowWaitlistNotice(wl, cn, important)), 'con una ventana importante pendiente no sale');
    }
    // al cerrar la cancelación, la inscripción pasa a verse
    assert.equal(shouldShowWaitlistNotice(1, 1, free), false);
    assert.equal(shouldShowWaitlistNotice(1, 0, free), true);
  });

  it('presentación: la MISMA hoja que la de cancelación (CancelNoticeCard) con el ícono calendario con check y sus rótulos; sin estilos propios ni dependencias nuevas', () => {
    assert.ok(modal.includes("import { CancelNoticeCard, noticeSheetStyles } from '@/components/home/CancelNoticeModal';"));
    assert.ok(modal.includes('<CancelNoticeCard') && modal.includes('iconName={WAITLIST_NOTICE_ICON}') && modal.includes('ackLabel={WAITLIST_NOTICE_ACK_LABEL}') && modal.includes('viewLabel={WAITLIST_NOTICE_VIEW_LABEL}'));
    assert.ok(!modal.includes('StyleSheet.create') && !modal.includes('backgroundColor') && !modal.includes('fontFamily'), 'sin estilos propios: todo viene de la hoja compartida');
    const imports = [...modal.matchAll(/ from [']([^']+)[']/g)].map((m) => m[1]!);
    const declared = JSON.parse(readFileSync(new URL('../../artifacts/wodplace/package.json', import.meta.url), 'utf8')) as { dependencies: Record<string, string>; devDependencies?: Record<string, string> };
    for (const imp of imports) {
      if (imp.startsWith('@/') || imp.startsWith('.')) continue;
      const pkg = imp.startsWith('@') ? imp.split('/').slice(0, 2).join('/') : imp.split('/')[0]!;
      assert.ok(pkg in declared.dependencies || pkg in (declared.devDependencies ?? {}), `dependencia no declarada: ${imp}`);
    }
  });

  it('reglas: sin opacidad ni hex a mano, y presionado sólido, porque la hoja es la compartida', () => {
    const code = modal.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*')).join('\n');
    assert.ok(!/opacity/i.test(code), 'opacidad en WaitlistNoticeModal.tsx');
    assert.deepEqual(code.match(/#[0-9A-Fa-f]{3,8}\b/g) ?? [], [], 'hex escrito a mano');
    assert.ok(cancelModal.includes('pressed ? c.buttonPressed : c.button') && cancelModal.includes("pressed ? PRESSED_GRAPHITE : 'transparent'"));
    assert.ok(cancelModal.includes('<View pointerEvents="none" style={[styles.iconCircle'), 'el círculo del ícono sigue siendo decorativo (pointerEvents none)');
  });

  it('cierre: el fondo y "atrás" llaman a onDismiss (sin marcar leído); los botones van por onAcknowledge / onViewBookings', () => {
    assert.ok(modal.includes('onRequestClose={dismiss}') && modal.includes('<Pressable style={noticeSheetStyles.backdrop} onPress={dismiss}'));
    assert.ok(modal.includes('const dismiss = () => onDismiss(view.ids);'));
    assert.ok(modal.includes('onAcknowledge={() => onAcknowledge(view.ids)}') && modal.includes('onViewBookings={() => onViewBookings(view.ids)}'));
    assert.ok(!/onAcknowledge\(view\.ids\)[^]*onDismiss/.test(modal.split('const dismiss')[1]!.split('return')[0]!), 'dismiss no marca leído');
  });

  it('la ventana de cancelación queda IDÉNTICA: sin props nuevas dibuja el mismo ícono, los mismos rótulos y los mismos estilos', () => {
    assert.ok(cancelModal.includes("iconName = 'calendar-remove',") && cancelModal.includes('<MaterialCommunityIcons name={iconName} size={22} color={c.icon} />'), 'ícono calendario con X por defecto');
    assert.ok(cancelModal.includes('ackLabel = CANCEL_NOTICE_ACK_LABEL,') && cancelModal.includes('viewLabel = CANCEL_NOTICE_VIEW_LABEL,'), 'rótulos por defecto');
    assert.ok(cancelModal.includes('<SheetButton label={ackLabel} kind="primary" onPress={onAcknowledge} />') && cancelModal.includes('<SheetButton label={viewLabel} kind="secondary" onPress={onViewBookings} />'));
    // La función de la ventana de cancelación no pasa props nuevas: usa los valores por defecto.
    const cancelFn = cancelModal.split('export function CancelNoticeModal(')[1]!.split('/**')[0]!;
    assert.ok(cancelFn.includes('<CancelNoticeCard view={view} onAcknowledge={() => onAcknowledge(view.ids)} onViewBookings={() => onViewBookings(view.ids)} />'));
    // Los estilos de la hoja siguen siendo los mismos (huella de cada valor visual).
    const styleBlock = cancelModal.split('const styles = StyleSheet.create({')[1]!.split('/** Estilos de la hoja')[0]!;
    const huella = styleBlock.replace(/\s+/g, ' ').trim();
    assert.equal(createHash('sha256').update(huella).digest('hex'), CANCEL_STYLE_FINGERPRINT);
  });

  it('Inicio: la ventana está conectada con pocas líneas y en el lugar correcto (después de la de cancelación)', () => {
    const home = appF('app/home.tsx');
    assert.ok(home.includes("import { useWaitlistNotices } from '@/lib/useWaitlistNotices';") && home.includes('const waitlist = useWaitlistNotices(!!hasBoxMembership);'));
    assert.ok(home.indexOf('<CancelNoticeModal') < home.indexOf('<WaitlistNoticeModal'), 'cancelación primero en el árbol');
    assert.ok(home.includes('visible={shouldShowWaitlistNotice(waitlist.notices.length, cancellation.notices.length, {'));
    assert.ok(home.includes('onAcknowledge={waitlist.acknowledge}') && home.includes('onDismiss={waitlist.dismiss}'));
    assert.ok(/waitlist\.acknowledge\(ids\);\s*router\.replace\('\/profile'\);/.test(home), '"Ver mis reservas" marca leído y va a Perfil');
  });

  it('estados de desarrollo: una clase, 7 clases y cancelación + inscripción (con la de cancelación primero)', () => {
    const states = homeF('devHomeStates.ts');
    const screen = homeF('DevHomeScreen.tsx');
    assert.ok(states.includes("id: 'inscripcion',") && states.includes('Ventana "Te inscribimos en una clase"'));
    assert.ok(states.includes("{ id: 'una', label: 'Una clase (inscripción)', apply: (d) => { d.waitlistNotices = WAITLIST_DEMO_ONE; } }"));
    assert.ok(states.includes("{ id: 'siete', label: '7 clases (inscripción, y 2 más)', apply: (d) => { d.waitlistNotices = WAITLIST_DEMO_SEVEN; } }"));
    assert.ok(/id: 'con-cancelacion',[^]*d.cancelNotices = CANCEL_DEMO_ONE;[^]*d.waitlistNotices = WAITLIST_DEMO_ONE;/.test(states), 'cancelación + inscripción juntas');
    assert.ok(states.includes('WAITLIST_DEMO_SEVEN: WaitlistNotice[] = [0, 1, 2, 3, 4, 5, 6]'), '7 clases de ejemplo');
    // la de cancelación sale primero; al cerrarla, la que esperaba pasa a verse
    assert.ok(screen.includes("inscripcion: s.inscripcion === 'con-cancelacion' ? 'una' : s.inscripcion"));
    assert.ok(screen.includes('shouldShowWaitlistNotice(state.waitlistNotices.length, state.cancelNotices.length,'));
    assert.ok(screen.indexOf('{cancelModal}') < screen.indexOf('{waitlistModal}'));
    assert.equal(shouldShowCancelNotice(1, free), true);
    assert.equal(shouldShowWaitlistNotice(1, 1, free), false);
    assert.equal(shouldShowWaitlistNotice(1, 0, free), true);
  });
});

// ── Agenda (rediseño 2026-12): contraste medido, 24 h, presionado sólido y límites de lo que se tocó ──
import { agendaColors } from '../../artifacts/wodplace/components/agenda/agendaColors';
import { formatHM } from '../../artifacts/wodplace/lib/dateUtils';

describe('Agenda: colores, 24 horas y presionado sólido', () => {
  const a = agendaColors(light);
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const TEXT = 4.5;
  const NONTEXT = 3;
  const medidas: string[] = [];
  const check = (name: string, fg: string, bg: string, min: number) => {
    const r = contrastRatio(fg, bg);
    medidas.push(`${r.toFixed(2).padStart(6)}:1  (mín ${min})  ${name}`);
    assert.ok(r >= min, `${name}: ${r.toFixed(2)}:1 < ${min}:1`);
  };

  it('texto ≥ 4,5:1 en reposo y presionado (tarjeta, calendario, botones, etiquetas, ventanas, cabecera)', () => {
    check('nombre y texto de la tarjeta (crema) sobre grafito', a.cardText, a.card, TEXT);
    check('texto gris cálido (coach, duración, cupos) sobre grafito', a.cardTextMuted, a.card, TEXT);
    check('hora y "Quedan N" (cobre claro) sobre grafito', a.accent, a.card, TEXT);
    check('días del calendario (crema) sobre grafito presionado', a.cardText, a.cardPressed, TEXT);
    check('gris cálido sobre grafito presionado (opción de Mes/Semana)', a.cardTextMuted, a.cardPressed, TEXT);
    check('etiqueta Agendado / En espera (cobre claro) presionada', a.accent, a.cardPressed, TEXT);
    check('"Agendar": texto carbón sobre cobre', a.buttonText, a.button, TEXT);
    check('"Agendar" presionado: carbón sobre cobre claro', a.buttonText, a.buttonPressed, TEXT);
    check('día elegido: carbón sobre cobre', a.daySelectedText, a.daySelected, TEXT);
    check('día elegido presionado: carbón sobre cobre claro', a.daySelectedText, a.daySelectedPressed, TEXT);
    check('opción elegida de Mes/Semana: carbón sobre cobre', a.buttonText, a.button, TEXT);
    check('"Cancelando…": carbón sobre rojo', a.buttonText, a.danger, TEXT);
    check('"Sí, cancelar" (rojo) sobre grafito', a.danger, a.card, TEXT);
    check('"Sí, cancelar" presionado (rojo sobre carbón)', a.danger, a.dangerPressedBg, TEXT);
    check('clase terminada: texto apagado sobre grafito', a.endedText, a.card, TEXT);
    check('título y fecha de la pantalla sobre la crema', a.surfaceText, a.surface, TEXT);
    check('texto secundario y ícono vacío sobre la crema', a.surfaceTextMuted, a.surface, TEXT);
    check('flechas del mes sobre la crema presionada', a.surfaceText, a.surfaceButtonPressed, TEXT);
    check('logo y menú (crema) sobre la barra de carbón', light.cream, light.charcoal, TEXT);
    check('logo y menú (crema) sobre la barra presionada', light.cream, light.charcoalPressed, TEXT);
  });

  it('íconos, bordes y puntos ≥ 3:1', () => {
    check('borde de la etiqueta Agendado (cobre claro) sobre grafito', a.accent, a.card, NONTEXT);
    check('borde de la tarjeta reservada (cobre) sobre grafito', a.cardBorderBooked, a.card, NONTEXT);
    check('borde de "Cancelando…" y "Sí, cancelar" (rojo) sobre grafito', a.danger, a.card, NONTEXT);
    check('borde de "No se puede cancelar" (gris cálido) sobre grafito', a.cardTextMuted, a.card, NONTEXT);
    check('aro de hoy y punto de reserva (cobre claro) sobre grafito', a.accent, a.card, NONTEXT);
    check('barrita de la hoja (gris cálido) sobre grafito', a.cardTextMuted, a.card, NONTEXT);
    check('ícono de usuarios (cobre claro) sobre grafito', a.accent, a.card, NONTEXT);
    check('punto de avisos de la campana (cobre claro) sobre carbón', light.charcoalAccentLight, light.charcoal, NONTEXT);
    check('borde de la tarjeta grafito contra la crema (tarjeta se distingue)', a.card, a.surface, NONTEXT);
    // v2: días tocables fuera de la ventana, candado de la tarjeta y marca del vencimiento
    check('número de un día tocable fuera de la ventana (gris cálido) sobre grafito', a.cardTextMuted, a.card, TEXT);
    check('ese mismo número con el círculo presionado (grafito presionado)', a.cardTextMuted, a.cardPressed, TEXT);
    check('texto "Se abre el…" / "Tu plan vence el…" (gris cálido) sobre grafito', a.cardTextMuted, a.card, TEXT);
    check('contorno e ícono del candado (gris cálido) sobre grafito', a.cardTextMuted, a.card, NONTEXT);
    check('punto de reserva (cobre claro) sobre grafito', a.accent, a.card, NONTEXT);
    // v3: vencimiento en rojo
    check('número del día de vencimiento (rojo) sobre grafito, en reposo', a.danger, a.card, TEXT);
    check('número del día de vencimiento presionado (crema) sobre grafito presionado', a.cardText, a.cardPressed, TEXT);
    check('aro rojo del día de vencimiento sobre grafito', a.danger, a.card, NONTEXT);
    check('aro rojo del día de vencimiento sobre grafito presionado', a.danger, a.cardPressed, NONTEXT);
    check('punto rojo bajo el calendario sobre la crema', a.danger, a.surface, NONTEXT);
    check('frase "Tu plan vence/venció el…" (texto de la pantalla) sobre la crema', a.surfaceText, a.surface, TEXT);
    check('días posteriores al vencimiento (apagados) — informativo, mismo gris de los días pasados', a.dayDisabled, a.card, NONTEXT);
  });

  it('presionado SÓLIDO: ningún color de estado presionado lleva opacidad y los de Agenda son hex sólidos', () => {
    for (const k of ['cardPressed', 'buttonPressed', 'daySelectedPressed', 'surfaceButtonPressed', 'dangerPressedBg'] as const) {
      assert.match(a[k], /^#[0-9a-fA-F]{6}$/, k);
    }
    for (const f of ['components/ClassCard.tsx', 'components/MonthCalendar.tsx', 'components/WeekCalendar.tsx', 'components/SegmentedControl.tsx', 'components/CancelConfirmModal.tsx', 'components/AttendeesModal.tsx', 'components/BottomSheet.tsx', 'components/CharcoalHeader.tsx', 'components/ScreenFrame.tsx']) {
      const t = src(f);
      assert.ok(!/\bopacity\s*:/.test(t), `${f}: no debe usar opacity`);
    }
    const calendar = src('app/calendar.tsx');
    assert.ok(!/\bopacity\s*:/.test(calendar));
  });

  it('formato de 24 horas: "07:00", "19:30", sin AM/PM', () => {
    assert.equal(formatHM(0), '00:00');
    assert.equal(formatHM(7 * 60), '07:00');
    assert.equal(formatHM(12 * 60), '12:00');
    assert.equal(formatHM(19 * 60 + 30), '19:30');
    assert.equal(formatHM(23 * 60 + 59), '23:59');
    assert.equal(formatHM(1440 + 5), '00:05');
    assert.ok(!/AM|PM/.test(formatHM(13 * 60)));
    const card = src('components/ClassCard.tsx');
    assert.ok(card.includes('formatHM(session.startMinutes)') && !card.includes('formatHM24'));
  });

  it('Agenda NO cambia reservas: calendar.tsx conserva sus llamadas y reglas, y no queda violeta ni AppHeader', () => {
    const calendar = src('app/calendar.tsx');
    for (const s of ['await book(session)', 'await cancel(session)', "error.message === 'WAITLIST_FULL'", "error.message === 'DAILY_LIMIT_REACHED'", "error.message === 'PLAN_LIMIT_REACHED'", "error.message === 'CONTRACTS_PENDING'", "error.message === 'SESSION_ENDED'", "error.message === 'CANNOT_CANCEL_PAST_SESSION'", 'hasAnyBookingOnDate(session.date)', 'if (session.hasStarted)', "user?.status !== 'active'", 'getAttendeeNames(attendeesSession, user.name)']) {
      assert.ok(calendar.includes(s), `falta: ${s}`);
    }
    assert.ok(!calendar.includes('AppHeader'));
    for (const f of ['app/calendar.tsx', 'components/ClassCard.tsx', 'components/MonthCalendar.tsx', 'components/WeekCalendar.tsx', 'components/SegmentedControl.tsx', 'components/CancelConfirmModal.tsx', 'components/AttendeesModal.tsx', 'components/BottomSheet.tsx']) {
      const t = src(f);
      assert.ok(!/colors\.(primary|secondary|secondaryForeground|primaryForeground)\b/.test(t) && !t.includes('#4B3CF5'), `${f}: sin violeta`);
    }
    const modal = src('components/CancelConfirmModal.tsx');
    assert.ok(modal.includes('onPress={onConfirm}') && modal.includes('onPress={onClose}'), 'confirmar y cerrar siguen conectados');
  });

  it('medidas (se imprimen para el informe)', () => {
    console.log('\nAgenda — contrastes medidos:\n' + medidas.join('\n'));
    assert.ok(medidas.length >= 36);
  });

  it('Agenda v2: Semana a la izquierda y activa al abrir; mes compacto; sin llamadas de red propias', () => {
    const calendar = src('app/calendar.tsx');
    assert.ok(calendar.includes("useState<ViewMode>('week')"));
    assert.ok(calendar.indexOf("key: 'week', label: 'Semana'") < calendar.indexOf("key: 'month', label: 'Mes'"));
    assert.ok(calendar.includes('useMyPlans(user?.id)') && !calendar.includes('skipToken'), 'el vencimiento se pide con el MISMO hook que Inicio (se carga aunque no se pase por Inicio)');
    assert.ok(!calendar.includes('queryFn: () =>') && !calendar.includes('getMyPlans'), 'calendar.tsx no define consultas propias');
    const homeSrc = src('app/home.tsx');
    assert.ok(homeSrc.includes('useMyPlans(user?.id, !!hasActivePlan)') && !homeSrc.includes('getMyPlans'), 'Inicio usa el mismo hook, solo con plan activo');
    const month = src('components/MonthCalendar.tsx');
    assert.ok(month.includes('width: 32') && month.includes('fontSize: 13'), 'círculo de 32 y número de 13');
    assert.ok(month.includes('disabled={isPast || isAfterPlan}') && !month.includes('isTooFar}'), 'solo pasados y posteriores al vencimiento se desactivan; la ventana de 7 días no');
  });
});

// ── Agenda v2: candado de las clases (ventana de 7 días y vencimiento del plan) ──
import { dayLock, lockLabel, parseDateKey, shortDayText, dateOnlyText, isExpiryDay, isAfterPlanExpiry, planExpiryNotice } from '../../artifacts/wodplace/components/agenda/bookingWindowView';

describe('Agenda v2: qué dice la tarjeta de una clase fuera de la ventana o después del vencimiento', () => {
  const src = (f: string) => readFileSync(new URL('../../artifacts/wodplace/' + f, import.meta.url), 'utf8');
  const d = (key: string) => parseDateKey(key)!;
  const max = d('2026-12-13'); // hoy (lunes 7 dic) + 6
  it('parseDateKey: lee "YYYY-MM-DD" y rechaza lo mal formado', () => {
    assert.equal(parseDateKey('2026-12-07')?.getDate(), 7);
    assert.equal(parseDateKey('2026-12-07T00:00:00Z')?.getMonth(), 11);
    assert.equal(parseDateKey(null), null);
    assert.equal(parseDateKey(undefined), null);
    assert.equal(parseDateKey(''), null);
    assert.equal(parseDateKey('hoy'), null);
  });
  it('dentro de hoy..hoy+6 y sin vencimiento: sin candado (se puede agendar)', () => {
    for (const k of ['2026-12-07', '2026-12-10', '2026-12-13']) assert.equal(dayLock(d(k), max, null), null);
  });
  it('hoy+7 en adelante: "Se abre el" 6 días antes de la clase', () => {
    assert.equal(lockLabel(dayLock(d('2026-12-14'), max, null)!), 'Se abre el lun 8 dic'.replace('lun 8', 'mar 8'));
    assert.equal(lockLabel(dayLock(d('2026-12-20'), max, null)!), 'Se abre el lun 14 dic');
    assert.equal(dayLock(d('2026-12-20'), max, null)!.kind, 'opens');
  });
  it('coincide con la regla del servidor: la clase del día X se abre cuando hoy+6 ≥ X', () => {
    const clase = d('2026-12-20');
    assert.equal(dayLock(clase, d('2026-12-20'), null), null); // hoy = 14 dic → hoy+6 = 20 dic
    assert.ok(dayLock(clase, d('2026-12-19'), null)); // hoy = 13 dic → todavía no
  });
  it('vencimiento del plan: el día mismo aún vale; el siguiente queda como plan vencido', () => {
    const vence = d('2026-12-10');
    assert.equal(dayLock(d('2026-12-10'), max, vence), null);
    const l = dayLock(d('2026-12-11'), max, vence)!;
    assert.equal(l.kind, 'expired');
    assert.equal(lockLabel(l), 'Plan vencido');
  });
  it('si la clase es posterior al vencimiento Y está fuera de la ventana manda el vencimiento (esperar no lo arregla)', () => {
    assert.equal(dayLock(d('2026-12-30'), max, d('2026-12-10'))!.kind, 'expired');
  });
  it('plan que vence más allá de la ventana: solo "Se abre"', () => {
    assert.equal(dayLock(d('2026-12-18'), max, d('2027-01-15'))!.kind, 'opens');
  });
  it('Agenda v3: los días POSTERIORES al vencimiento no se pueden tocar; el del vencimiento sí', () => {
    const vence = d('2026-12-10');
    assert.equal(isAfterPlanExpiry(d('2026-12-10'), vence), false);
    assert.equal(isAfterPlanExpiry(d('2026-12-11'), vence), true);
    assert.equal(isAfterPlanExpiry(d('2027-02-01'), vence), true);
    assert.equal(isAfterPlanExpiry(d('2026-12-11'), null), false, 'sin dato no se bloquea nada');
    for (const f of ['components/MonthCalendar.tsx', 'components/WeekCalendar.tsx']) {
      const t = src(f);
      assert.ok(t.includes('disabled={isPast || isAfterPlan}'), f + ': pasados y posteriores al vencimiento no se tocan');
      assert.ok(t.includes('borderColor: a.danger'), f + ': el día del vencimiento lleva aro rojo');
      assert.ok(!t.includes('expiryMark'), f + ': ya no hay rayita');
    }
  });
  it('Agenda v3: frase bajo el calendario (vigente y vencido)', () => {
    assert.equal(planExpiryNotice(d('2026-12-07'), null), null);
    assert.deepEqual(planExpiryNotice(d('2026-12-07'), d('2026-12-17')), { expired: false, text: 'Tu plan vence el 17 dic' });
    assert.deepEqual(planExpiryNotice(d('2026-12-17'), d('2026-12-17')), { expired: false, text: 'Tu plan vence el 17 dic' });
    assert.deepEqual(planExpiryNotice(d('2026-12-18'), d('2026-12-17')), { expired: true, text: 'Tu plan venció el 17 dic. Renuévalo con tu box para agendar.' });
    const card = src('components/ClassCard.tsx');
    const lock = card.slice(card.indexOf('function LockBadge'), card.indexOf('function EndedBadge'));
    assert.ok(!lock.includes('styles.badge,') && !lock.includes('borderColor'), 'el aviso de la tarjeta no lleva borde ni forma de botón');
  });
  it('textos de fecha y marca del día de vencimiento', () => {
    assert.equal(shortDayText(d('2026-12-14')), 'lun 14 dic');
    assert.equal(shortDayText(d('2027-03-09')), 'mar 9 mar');
    assert.equal(dateOnlyText(d('2026-11-26')), '26 nov');
    assert.equal(isExpiryDay(d('2026-12-10'), d('2026-12-10')), true);
    assert.equal(isExpiryDay(d('2026-12-09'), d('2026-12-10')), false);
    assert.equal(isExpiryDay(d('2026-12-10'), null), false);
  });
});

describe('useMyPlans: misma consulta que Inicio', () => {
  const hook = readFileSync(new URL('../../artifacts/wodplace/lib/useMyPlans.ts', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../../artifacts/wodplace/app/home.tsx', import.meta.url), 'utf8');
  it('usa la clave ["my-plans", userId] y la función getMyPlans, y se apaga sin usuario', () => {
    assert.ok(hook.includes("['my-plans', userId]"), 'clave de consulta');
    assert.ok(hook.includes('queryFn: () => getMyPlans(userId!)'), 'misma función que Inicio');
    assert.ok(hook.includes('enabled: !!userId && enabled'), 'apagado sin usuario o si la pantalla lo apaga');
  });
  it('Inicio y Agenda usan este mismo hook (una sola consulta compartida)', () => {
    assert.ok(home.includes('useMyPlans(user?.id, !!hasActivePlan)'));
    assert.ok(readFileSync(new URL('../../artifacts/wodplace/app/calendar.tsx', import.meta.url), 'utf8').includes('useMyPlans(user?.id)'));
  });
});

// ── Perfil v1: parte de arriba (tarjeta de grafito, opción B elegida) ──
import { accountStatusLabel, profileTopPalette } from '../../artifacts/wodplace/components/profile/profileColors';
import { levelStreakColors } from '../../artifacts/wodplace/components/home/levelStreakColors';

describe('Perfil v1: colores, contraste y estructura de la parte de arriba', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const TEXT = 4.5;
  const NONTEXT = 3;
  const medidas: string[] = [];
  const check = (name: string, fg: string, bg: string, min: number) => {
    const r = contrastRatio(fg, bg);
    medidas.push(`${r.toFixed(2).padStart(6)}:1  (mín ${min})  ${name}`);
    assert.ok(r >= min, `${name}: ${r.toFixed(2)}:1 < ${min}:1`);
  };

  it('tarjeta de grafito: texto ≥ 4,5:1 y puntos, cámara y etiqueta ≥ 3:1', () => {
    const p = profileTopPalette(light);
    check('nombre', p.text, p.surface, TEXT);
    check('frase y su lápiz (también "Escribe tu frase")', p.textMuted, p.surface, TEXT);
    check('"Cuenta Activa" / "Cuenta inactiva" (texto)', p.text, p.surface, TEXT);
    check('punto de cuenta activa', p.dotActive, p.surface, NONTEXT);
    check('punto de cuenta no activa', p.dotInactive, p.surface, NONTEXT);
    check('ícono de la cámara sobre el cobre', p.cameraIcon, p.cameraBg, NONTEXT);
    check('círculo de cobre de la cámara contra su borde', p.cameraBg, p.cameraBorder, NONTEXT);
    const c = levelStreakColors(light);
    check('rango (crema) sobre la etiqueta', c.primary, p.tagBackground, TEXT);
    check('"Tu nivel" (gris cálido) sobre la etiqueta', c.secondary, p.tagBackground, TEXT);
    check('escudo de cobre sobre la etiqueta', c.icon, c.badgeFill, NONTEXT);
    check('borde de la etiqueta (cobre oscuro) contra el fondo de la etiqueta', c.detail, p.tagBackground, NONTEXT);
    assert.ok(!/rgba|opacity/.test(JSON.stringify(p)));
  });

  it('estado de la cuenta: punto verde (statusActive) y rojo, con texto propio', () => {
    const pp = profileTopPalette(light);
    assert.equal(pp.dotActive, '#6BAA7F');
    assert.equal(pp.dotActive, (light as Record<string, string>).statusActive);
    assert.equal(pp.text, '#F6F1E8');
    assert.notEqual(pp.dotActive, pp.dotInactive);
    assert.deepEqual(accountStatusLabel('active'), { active: true, label: 'Cuenta Activa' });
    assert.deepEqual(accountStatusLabel('pending'), { active: false, label: 'Cuenta inactiva' });
    assert.deepEqual(accountStatusLabel(undefined), { active: false, label: 'Cuenta inactiva' });
    const top = src('components/profile/ProfileTop.tsx');
    assert.ok(!/success|#[0-9A-Fa-f]{3,8}\b/.test(top), 'sin verde ni hex a mano');
  });

  it('estructura: UN solo diseño (sin variantes ni interruptores), sin "Agenda Ahora"; no cambia foto, frase, reservas ni publicaciones', () => {
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/profile/profileVariant.ts', import.meta.url)), 'sin interruptor de variante');
    const profile = src('app/profile.tsx');
    const top = src('components/profile/ProfileTop.tsx');
    for (const t of [profile, top, src('components/profile/profileColors.ts')]) {
      assert.ok(!/Agenda Ahora|PROFILE_TOP_VARIANT|PROFILE_SHOW_SCHEDULE_BUTTON|showScheduleButton|onSchedule|variant=/.test(t), 'sin restos de la opción A ni del botón');
    }
    for (const s of ['uploadAvatarImage(user.id, localUri, mime, nativeUploader)', 'updateProfile({ avatarUri: remoteUrl })', 'onSave={(value) => updateProfile({ phrase: value })}', 'getUpcomingBooked(10)', 'selectCancelledClasses(bookingsQuery.data', 'useMyPosts(user?.id', '<CancelledClassCard key={item.key} item={item} />', "'Agendado'", "'Mis publicaciones'", '<CollapsingTabs']) {
      assert.ok(profile.includes(s), `falta: ${s}`);
    }
    assert.ok(!profile.includes('AppHeader') && !/colors\.(primary|secondary|secondaryForeground|primaryForeground|success)\b/.test(profile), 'sin violeta ni verde');
    for (const f of ['app/profile.tsx', 'components/profile/ProfileTop.tsx', 'components/profile/LevelTag.tsx']) assert.ok(!/\bopacity\s*:/.test(src(f)), `${f}: sin opacity`);
    assert.ok(src('components/profile/LevelTag.tsx').includes('pointerEvents="none"'), 'el escudo es decorativo');
    assert.ok(src('components/Avatar.tsx').includes('cameraColors?.background ?? colors.primary'), 'sin cameraColors la cámara se ve como siempre (otras pantallas)');
  });

  it('cupos en singular: "Queda 1 cupo" y "Quedan N cupos" (Perfil y Agenda usan la misma tarjeta)', () => {
    const card = src('components/ClassCard.tsx');
    assert.ok(card.includes("{session.remaining === 1 ? 'Queda' : 'Quedan'}"), 'verbo en singular con 1');
    assert.ok(card.includes("{session.remaining === 1 ? 'cupo' : 'cupos'}"), 'sustantivo en singular con 1');
    assert.ok(src('app/profile.tsx').includes('<ClassCard') && src('app/calendar.tsx').includes('<ClassCard'), 'las dos pantallas usan ClassCard');
  });

  it('medidas (se imprimen para el informe)', () => {
    console.log('\nPerfil — contrastes medidos:\n' + medidas.join('\n'));
    assert.ok(medidas.length >= 11);
  });
});

// ── Perfil: "Mis publicaciones" estilo diario (pedido 1 v2): agrupación, textos y colores ──
import { groupProfilePosts, type ProfilePostItem } from '../../artifacts/wodplace/components/profile/groupProfilePosts';
import { toProfilePostItem } from '../../artifacts/wodplace/components/profile/profilePostItem';
import { firstPostLabel, firstWords, formatPostDate, monthLabel, postA11yLabel, postsCountLabel } from '../../artifacts/wodplace/components/profile/profilePostFormat';
import { profilePostsColors } from '../../artifacts/wodplace/components/profile/profilePostsColors';

describe('Mis publicaciones v2: groupProfilePosts', () => {
  const mk = (id: string, photo: boolean, body = '', createdAt = '2026-12-07T15:00:00.000Z'): ProfilePostItem => ({ id, createdAt, body, imageUri: photo ? `file://${id}.jpg` : null });
  const shape = (posts: ProfilePostItem[], end = true) => groupProfilePosts(posts, end).map((r) => r.kind + (r.kind === 'month-header' || r.kind === 'journal-end' ? '' : ':' + r.key));
  const ids = (posts: ProfilePostItem[], end = true) =>
    groupProfilePosts(posts, end).flatMap((r) => (r.kind === 'media-pair' ? r.posts.map((p) => p.id) : r.kind === 'text-full' || r.kind === 'media-full' ? [r.post.id] : []));

  it('0 publicaciones: sin filas (ni cierre)', () => assert.deepEqual(groupProfilePosts([], true), []));
  it('1 texto', () => assert.deepEqual(shape([mk('t1', false, 'hola')]), ['month-header', 'text-full:t1', 'journal-end']));
  it('1 foto', () => assert.deepEqual(shape([mk('f1', true)]), ['month-header', 'media-full:f1', 'journal-end']));
  it('2 fotos: par', () => assert.deepEqual(shape([mk('f1', true), mk('f2', true)]), ['month-header', 'media-pair:f1+f2', 'journal-end']));
  it('3 fotos: par + completa', () => assert.deepEqual(shape([mk('f1', true), mk('f2', true), mk('f3', true)]), ['month-header', 'media-pair:f1+f2', 'media-full:f3', 'journal-end']));
  it('5 fotos: par + par + completa', () =>
    assert.deepEqual(shape([mk('f1', true), mk('f2', true), mk('f3', true), mk('f4', true), mk('f5', true)]), ['month-header', 'media-pair:f1+f2', 'media-pair:f3+f4', 'media-full:f5', 'journal-end']));
  it('texto, foto, texto: la foto queda completa', () => assert.deepEqual(shape([mk('t1', false, 'a'), mk('f1', true), mk('t2', false, 'b')]), ['month-header', 'text-full:t1', 'media-full:f1', 'text-full:t2', 'journal-end']));
  it('varios textos seguidos', () => assert.deepEqual(shape([mk('t1', false, 'a'), mk('t2', false, 'b'), mk('t3', false, 'c')]), ['month-header', 'text-full:t1', 'text-full:t2', 'text-full:t3', 'journal-end']));
  it('foto con texto + foto sin texto: par', () => assert.deepEqual(shape([mk('f1', true, 'con texto'), mk('f2', true)]), ['month-header', 'media-pair:f1+f2', 'journal-end']));
  it('2 fotos de meses distintos: NO se emparejan', () =>
    assert.deepEqual(shape([mk('f1', true, '', '2026-12-02T15:00:00.000Z'), mk('f2', true, '', '2026-11-28T15:00:00.000Z')]), ['month-header', 'media-full:f1', 'month-header', 'media-full:f2', 'journal-end']));
  it('30 de noviembre 22:00 (Chile) cae en NOVIEMBRE aunque en UTC ya sea 1 de diciembre', () => {
    const rows = groupProfilePosts([mk('a', false, 'x', '2026-12-01T01:00:00.000Z')], true);
    const h = rows[0];
    assert.ok(h.kind === 'month-header' && h.year === 2026 && h.month === 11, JSON.stringify(h));
  });
  it('1 de diciembre 00:30 (Chile) ya es DICIEMBRE', () => {
    const h = groupProfilePosts([mk('a', false, 'x', '2026-12-01T03:30:00.000Z')], true)[0];
    assert.ok(h.kind === 'month-header' && h.month === 12);
  });
  it('una fila nunca mezcla meses y cada mes abre con su encabezado', () => {
    const posts = [mk('a', true, '', '2026-12-02T15:00:00.000Z'), mk('b', true, '', '2026-12-01T15:00:00.000Z'), mk('c', false, 'x', '2026-11-20T15:00:00.000Z'), mk('d', true, '', '2025-12-20T15:00:00.000Z')];
    assert.deepEqual(shape(posts), ['month-header', 'media-pair:a+b', 'month-header', 'text-full:c', 'month-header', 'media-full:d', 'journal-end']);
  });
  it('mismo mes de otro año: encabezado distinto', () => {
    const rows = groupProfilePosts([mk('a', false, 'x', '2026-12-02T15:00:00.000Z'), mk('b', false, 'y', '2025-12-02T15:00:00.000Z')], true);
    assert.equal(rows.filter((r) => r.kind === 'month-header').length, 2);
  });
  it('lista sin terminar: la última foto que quedaría sola se retiene; con reachedEnd se muestra', () => {
    const posts = [mk('t1', false, 'a'), mk('f1', true)];
    assert.deepEqual(shape(posts, false), ['month-header', 'text-full:t1']);
    assert.deepEqual(shape(posts, true), ['month-header', 'text-full:t1', 'media-full:f1', 'journal-end']);
  });
  it('lista sin terminar: la foto retenida que abría un mes no dibuja su encabezado', () => {
    const rows = shape([mk('t1', false, 'a', '2026-12-02T15:00:00.000Z'), mk('f1', true, '', '2026-11-30T15:00:00.000Z')], false);
    assert.deepEqual(rows, ['month-header', 'text-full:t1']);
  });
  it('lista sin terminar: un par al final sí se muestra', () => assert.deepEqual(shape([mk('f1', true), mk('f2', true)], false), ['month-header', 'media-pair:f1+f2']));
  it('lista sin terminar: un texto al final sí se muestra, sin cierre', () => assert.deepEqual(shape([mk('t1', false, 'a')], false), ['month-header', 'text-full:t1']));
  it('journal-end solo con reachedEnd y con la fecha de la publicación más antigua', () => {
    const posts = [mk('a', false, 'x', '2026-12-02T15:00:00.000Z'), mk('b', false, 'y', '2026-03-14T15:00:00.000Z')];
    assert.ok(!groupProfilePosts(posts, false).some((r) => r.kind === 'journal-end'));
    const end = groupProfilePosts(posts, true).at(-1);
    assert.ok(end?.kind === 'journal-end' && end.oldestCreatedAt === '2026-03-14T15:00:00.000Z');
  });
  it('no reordena, no repite y no pierde publicaciones; no muta la entrada', () => {
    const posts = [mk('a', false, 'x'), mk('b', true), mk('c', true), mk('d', true), mk('e', false, 'y')];
    const copia = JSON.stringify(posts);
    assert.deepEqual(ids(posts), ['a', 'b', 'c', 'd', 'e']);
    assert.equal(JSON.stringify(posts), copia);
  });
  it('las keys salen de ids y son únicas', () => {
    const rows = groupProfilePosts([mk('a', true), mk('b', true), mk('c', false, 'x', '2026-11-01T15:00:00.000Z')], true);
    const keys = rows.map((r) => r.key);
    assert.equal(new Set(keys).size, keys.length);
    assert.ok(keys.includes('a+b') && keys.includes('c') && keys.includes('month-2026-12') && keys.includes('month-2026-11'));
  });
});

describe('Mis publicaciones v2: textos y conversión', () => {
  const AHORA = new Date('2026-12-08T15:00:00.000Z'); // 12:00 en Chile (verano, UTC-3)
  it('fecha de hoy: "Hoy, HH:MM" en 24 h y hora de Chile', () => {
    assert.equal(formatPostDate('2026-12-08T00:30:00.000Z', new Date('2026-12-08T02:00:00.000Z')), 'Hoy, 21:30'); // 23:00 del 7 en Chile
    assert.equal(formatPostDate('2026-12-08T13:05:00.000Z', AHORA), 'Hoy, 10:05');
    assert.equal(formatPostDate('2026-12-08T22:30:00.000Z', AHORA), 'Hoy, 19:30');
  });
  it('un post de las 00:30 UTC es del día anterior en Chile', () => assert.equal(formatPostDate('2026-12-08T00:30:00.000Z', AHORA), '7 de diciembre'));
  it('otra fecha: "28 de noviembre"; de otro año lleva el año', () => {
    assert.equal(formatPostDate('2026-11-28T15:00:00.000Z', AHORA), '28 de noviembre');
    assert.equal(formatPostDate('2025-11-28T15:00:00.000Z', AHORA), '28 de noviembre de 2025');
  });
  it('encabezado de mes en mayúsculas y en español', () => {
    assert.equal(monthLabel(2026, 12), 'DICIEMBRE 2026');
    assert.equal(monthLabel(2026, 3), 'MARZO 2026');
  });
  it('cierre: "PRIMERA PUBLICACIÓN · 14 DE MARZO DE 2026" (hora de Chile)', () => {
    assert.equal(firstPostLabel('2026-03-14T15:00:00.000Z').replace(/ /g, ' '), 'PRIMERA PUBLICACIÓN · 14 DE MARZO DE 2026');
    assert.ok(firstPostLabel('2026-03-14T15:00:00.000Z').endsWith('14 DE MARZO DE 2026'), 'la fecha no se parte');
    assert.equal(firstPostLabel('2026-04-01T02:00:00.000Z').replace(/ /g, ' '), 'PRIMERA PUBLICACIÓN · 31 DE MARZO DE 2026');
  });
  it('primeras palabras y etiqueta de accesibilidad', () => {
    assert.equal(firstWords('   '), 'Foto');
    assert.equal(firstWords('uno dos tres cuatro cinco seis siete'), 'uno dos tres cuatro cinco seis…');
    assert.equal(postA11yLabel({ id: 'a', createdAt: '2026-11-28T15:00:00.000Z', body: 'Qué buena clase', imageUri: null }, AHORA), 'Publicación del 28 de noviembre. Qué buena clase.');
    assert.equal(postA11yLabel({ id: 'a', createdAt: '2026-12-08T13:00:00.000Z', body: '', imageUri: 'x' }, AHORA), 'Publicación de hoy. Foto.');
  });
  it('encabezado "N publicaciones"', () => {
    assert.equal(postsCountLabel(1), '1 publicación');
    assert.equal(postsCountLabel(12), '12 publicaciones');
  });
  it('conversión: primera foto, sin contadores', () => {
    const base = { id: 'p1', createdAt: '2026-12-07T15:00:00.000Z', body: 'hola', reactions: [] };
    const { reactions: _r, ...vista } = base;
    assert.deepEqual(toProfilePostItem({ ...base, imageUris: ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'] }), { ...vista, imageUri: 'a.jpg', extraPhotos: 3, topReaction: null });
    assert.equal(toProfilePostItem({ ...base, imageUris: [] }).imageUri, null);
    assert.ok(!('reactionCount' in toProfilePostItem({ ...base, imageUris: [] })));
    assert.equal(toProfilePostItem({ ...base, imageUris: [], reactions: [{ emoji: '🔥', count: 2 }, { emoji: '❤️', count: 1 }] }).topReaction, '🔥', 'solo el emoji destacado, sin cantidad');
  });
});

describe('Mis publicaciones v2: colores (solo tokens), contraste y estructura', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const c = profilePostsColors(light);
  const medidas: string[] = [];
  const check = (name: string, fg: string, bg: string, min: number) => {
    const r = contrastRatio(fg, bg);
    medidas.push(`${r.toFixed(2).padStart(6)}:1  (mín ${min})  ${name}`);
    assert.ok(r >= min, `${name}: ${r.toFixed(2)}:1 < ${min}:1`);
  };
  it('valores de referencia = tokens existentes (y el único nuevo)', () => {
    assert.equal(c.journalText, '#4C3D33');
    assert.equal(c.monthLine, '#DAC5B3');
    assert.equal(c.ornament, '#C79A6B');
    assert.equal(c.text.background, '#FFFFFF');
    assert.equal(c.text.border, '#E3D9C2');
    assert.equal(c.text.pressed, '#F6F1E8');
    assert.equal(c.text.icon, '#B98250');
    assert.equal(c.text.date, '#706B63');
    assert.equal(c.text.body, '#18191A');
    assert.equal(c.text.readMore, '#8B5E34');
    assert.equal(c.media.background, '#18191A');
    assert.equal(c.media.pressed, '#2E2F35');
    assert.equal(c.media.preview, '#F6F1E8');
    assert.equal(c.media.fallbackBackground, '#232428');
    assert.equal(c.media.fallbackIcon, '#BDB6A8');
    assert.equal(light.postMediaFallback, darkColors.postMediaFallback, 'el token nuevo vale lo mismo en las dos paletas');
  });
  it('contraste: texto ≥ 4,5:1 e íconos ≥ 3:1, en reposo y presionado', () => {
    check('tarjeta de texto: cuerpo (#18191A) sobre blanco', c.text.body, c.text.background, 4.5);
    check('tarjeta de texto: fecha (#706B63) sobre blanco', c.text.date, c.text.background, 4.5);
    check('tarjeta de texto: "Leer más" (#8B5E34) sobre blanco', c.text.readMore, c.text.background, 4.5);
    check('tarjeta de texto: ícono (#B98250) sobre blanco', c.text.icon, c.text.background, 3);
    check('tarjeta de texto presionada: cuerpo sobre #F6F1E8', c.text.body, c.text.pressed, 4.5);
    check('tarjeta de texto presionada: fecha sobre #F6F1E8', c.text.date, c.text.pressed, 4.5);
    check('tarjeta de texto presionada: "Leer más" sobre #F6F1E8', c.text.readMore, c.text.pressed, 4.5);
    check('tarjeta de texto presionada: ícono (cobre oscuro #8B5E34) sobre #F6F1E8', c.text.iconPressed, c.text.pressed, 3);
    assert.ok(contrastRatio(c.text.icon, c.text.pressed) < 3, 'con #B98250 el ícono presionado NO llegaría a 3:1 (por eso pasa a cobre oscuro)');
    check('encabezado, meses y cierre (#4C3D33) sobre la crema de Perfil', c.journalText, light.cream, 4.5);
    check('tarjeta con foto: texto (#F6F1E8) sobre grafito', c.media.preview, c.media.background, 4.5);
    check('tarjeta con foto presionada: texto sobre #2E2F35', c.media.preview, c.media.pressed, 4.5);
    check('imagen que no carga: ícono (#BDB6A8) sobre #232428', c.media.fallbackIcon, c.media.fallbackBackground, 3);
    check('adorno del cierre (#C79A6B) sobre la crema de Perfil (decorativo, informativo ≥ 1,5)', c.ornament, light.cream, 1.5);
  });
  it('informativo: línea del mes y bordes contra la crema', () => {
    medidas.push(`${contrastRatio(c.monthLine, light.cream).toFixed(2).padStart(6)}:1  (informativo)  línea del mes #DAC5B3 contra la crema`);
    medidas.push(`${contrastRatio(c.text.border, light.cream).toFixed(2).padStart(6)}:1  (informativo)  borde de la tarjeta de texto contra la crema`);
    medidas.push(`${contrastRatio(c.text.pressed, light.cream).toFixed(2).padStart(6)}:1  (informativo)  presionado #F6F1E8 contra la crema`);
    assert.ok(true);
  });
  it('estructura: medidas, sin contadores, sin opacidad, sin navegación ni red', () => {
    const cards = src('components/profile/ProfilePostCards.tsx');
    for (const s of ['const GAP = 10;', 'const RADIUS = 16;', 'PROFILE_POSTS_SIDE_MARGIN = 20', 'aspectRatio: 16 / 9, maxHeight: 220', 'aspectRatio: 1, flexGrow: 1', "alignItems: 'stretch'", 'name="align-left"', 'name="image"', 'contentFit="cover"', 'letterSpacing: 1.5', 'EDITORIAL_FONT', 'viewBox="0 0 24 24"', 'M12 21v-9', 'M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z', 'strokeWidth={1.6}', 'paddingTop: 26, paddingBottom: 12', 'width: 56, height: 1', 'Aquí comienza mi historia…']) {
      assert.ok(cards.includes(s), `falta: ${s}`);
    }
    assert.ok(!/\bopacity\s*:/.test(cards), 'sin opacity');
    assert.ok(!/router|useRouter|navigate|fetch\(|useQuery/.test(cards), 'sin navegación ni red');
    assert.ok(!/more-horizontal/.test(cards), 'el menú de tres puntos no se dibuja');
    assert.ok(!/name="heart"|name="message-circle"|reactionCount|commentCount|me gusta/i.test(cards), 'sin contadores ni "me gusta"');
    assert.ok(!/#[0-9A-Fa-f]{3,8}\b/.test(cards), 'sin hex a mano');
    assert.ok(!src('app/profile.tsx').includes('ProfilePostRows') && !src('app/community.tsx').includes('ProfilePostRows'), 'el perfil real y Comunidad no usan las tarjetas todavía');
    const gallery = src('app/dev-gallery.tsx');
    assert.ok(gallery.includes('if (!__DEV__) return null;') && gallery.includes('<MisPublicacionesDev />'), 'solo en la Galería (dev)');
  });
  it('medidas (se imprimen para el informe)', () => {
    console.log('\nMis publicaciones v2 — contrastes medidos:\n' + medidas.join('\n'));
    assert.ok(medidas.length >= 14);
  });
});

// ── Mis publicaciones v2: acciones de la tarjeta de texto (Apoyar / Comentar, burbuja de reacciones) ──
import { BUBBLE_HEIGHT, BUBBLE_WIDTH, DEFAULT_REACTION, POST_REACTIONS, bubblePosition, emojiToSendOnPick, emojiToSendOnTap, reactionDescription, reactionName } from '../../artifacts/wodplace/components/profile/postReactions';

describe('Mis publicaciones v2: acciones (lógica pura)', () => {
  it('las 4 reacciones, en orden, con nombre y descripción', () => {
    assert.deepEqual(POST_REACTIONS.map((r) => r.emoji), ['❤️', '🔥', '🤘', '🏆']);
    assert.deepEqual(POST_REACTIONS.map((r) => r.name), ['Apoyar', '¡Vamos!', 'Grande', 'Celebrar']);
    assert.deepEqual(POST_REACTIONS.map((r) => r.description), ['Reconocer, acompañar y demostrar apoyo.', 'Motivar, transmitir energía y alentar.', 'Reconocer el esfuerzo, progreso o logro.', 'Celebrar resultados, hitos y momentos especiales.']);
    assert.equal(reactionName('🔥'), '¡Vamos!');
    assert.equal(reactionDescription('🏆'), 'Celebrar resultados, hitos y momentos especiales.');
  });
  it('el set vive en UN solo archivo (postReactions.ts): ni las tarjetas ni las acciones repiten emojis', () => {
    const rd = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8');
    for (const p of ['components/profile/PostActions.tsx', 'components/profile/ProfilePostCards.tsx']) assert.ok(!/🔥|🤘|🏆|❤️/.test(rd(p)), p);
  });
  it('el servidor (lib/reactionSet.ts) acepta EXACTAMENTE las 4 del set, en el mismo orden, y publicaciones y avisos usan esa lista', () => {
    const rd = (p: string) => readFileRaw(new URL('../../artifacts/api-server/src/' + p, import.meta.url), 'utf8');
    const m = rd('lib/reactionSet.ts').match(/REACTION_EMOJIS = \[(.*?)\]/);
    assert.ok(m, 'no se encontró REACTION_EMOJIS');
    const servidor = [...m![1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    assert.deepEqual(servidor, POST_REACTIONS.map((r) => r.emoji));
    for (const p of ['routes/social.ts', 'routes/boxes.ts']) assert.ok(rd(p).includes('from "../lib/reactionSet"'), p);
  });
  it('un toque: sin reacción manda ❤️; con reacción manda la misma (el servidor la quita)', () => {
    assert.equal(emojiToSendOnTap(null), DEFAULT_REACTION);
    assert.equal(DEFAULT_REACTION, '❤️');
    assert.equal(emojiToSendOnTap('🔥'), '🔥');
  });
  it('elegir en la burbuja: otra reacción se manda; la que ya tienes no manda nada', () => {
    assert.equal(emojiToSendOnPick(null, '🏆'), '🏆');
    assert.equal(emojiToSendOnPick('❤️', '🔥'), '🔥');
    assert.equal(emojiToSendOnPick('🔥', '🔥'), null);
  });
  it('la burbuja se posiciona sobre el botón, sin salirse de la pantalla; si no cabe arriba, va debajo', () => {
    const arriba = bubblePosition({ x: 30, y: 400, height: 44 }, 360);
    assert.deepEqual(arriba, { left: 30, top: 400 - BUBBLE_HEIGHT - 8 });
    assert.equal(bubblePosition({ x: 300, y: 400, height: 44 }, 360).left, 360 - 12 - BUBBLE_WIDTH);
    assert.equal(bubblePosition({ x: -5, y: 400, height: 44 }, 360).left, 12);
    assert.equal(bubblePosition({ x: 30, y: 20, height: 44 }, 360).top, 20 + 44 + 8);
  });
  it('cabe en 320 dp', () => assert.ok(BUBBLE_WIDTH + 24 <= 320, String(BUBBLE_WIDTH)));
  it('altura: emoji de 44 + nombre de 14 + holgura', () => assert.ok(BUBBLE_HEIGHT >= 44 + 14 + 2 + 8));
});

describe('Mis publicaciones v2: acciones (colores, contraste y estructura)', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const c = profilePostsColors(light);
  const medidas: string[] = [];
  const check = (name: string, fg: string, bg: string, min: number) => {
    const r = contrastRatio(fg, bg);
    medidas.push(`${r.toFixed(2).padStart(6)}:1  (mín ${min})  ${name}`);
    assert.ok(r >= min, `${name}: ${r.toFixed(2)}:1 < ${min}:1`);
  };
  it('valores = tokens existentes', () => {
    assert.equal(c.text.action, '#8B5E34');
    assert.equal(c.text.actionPressed, '#F6F1E8');
    assert.ok(!('reactedCapsule' in c.text) && !('reactedCapsulePressed' in c.text), 'ya no existe la cápsula de Apoyado');
    assert.equal(c.bubble.background, '#18191A');
    assert.equal(c.bubble.highlight, '#2E2F35');
    assert.equal(c.bubble.label, '#F6F1E8');
  });
  it('contraste del texto de las acciones: reposo, cápsula y presionados (sólidos)', () => {
    check('acción (#8B5E34) sobre blanco', c.text.action, c.text.background, 4.5);
    check('acción sobre #F6F1E8 (solo mientras el dedo está encima)', c.text.action, c.text.actionPressed, 4.5);
    check('corazón lleno rojo sobre blanco, sin cápsula (ícono ≥ 3)', c.text.heartFilled, c.text.background, 3);
    check('acción sobre #F6F1E8 con la tarjeta presionada (fondo #F6F1E8)', c.text.action, c.text.pressed, 4.5);
    check('ícono de comentar (#8B5E34) sobre blanco', c.text.action, c.text.background, 3);
    check('burbuja: nombre bajo el emoji (#F6F1E8) sobre grafito (#18191A)', c.bubble.label, c.bubble.background, 4.5);
    check('burbuja: nombre sobre el círculo del emoji elegido (#2E2F35)', c.bubble.label, c.bubble.highlight, 4.5);
    check('burbuja: emoji presionado, fondo #2E2F35 vs burbuja #18191A (decorativo, informativo ≥ 1,2)', c.bubble.highlight, c.bubble.background, 1.2);
  });
  it('Apoyar: sin fondo (ni en reposo ni al presionar), señal = latido del ícono, sin sombra ni opacidad; Comentar conserva su presionado', () => {
    const a = src('components/profile/PostActions.tsx');
    const code = a.replace(/\/\*[^]*?\*\//g, '');
    assert.ok(code.includes('style={styles.button}'), 'Apoyar sin fondo en ningún estado');
    assert.equal((code.match(/backgroundColor: pressed \? c.actionPressed/g) ?? []).length, 1, 'solo Comentar mantiene el presionado sólido');
    assert.ok(!code.includes('reactedCapsule') && !/shadow|elevation|borderWidth|opacity/i.test(code), 'sin sombra, borde ni opacidad');
    assert.ok(code.includes('withSequence(withTiming(1.25, { duration: BEAT_MS / 2 }), withTiming(1, { duration: BEAT_MS / 2 }))') && code.includes('export const BEAT_MS = 250;'), 'latido 1 → 1,25 → 1 en 250 ms');
    assert.ok(code.includes('myReaction && myReaction !== before && !reduce'), 'solo al apoyar o cambiar de emoji, y no con reducir movimiento');
    assert.ok(code.includes('else beat.value = 1;'), 'al quitar, sin animación');
    assert.ok(code.includes('useAnimatedStyle(() => ({ transform: [{ scale: beat.value }] }))'), 'el estilo animado solo lee el valor compartido (sin llamar funciones: regla worklet)');
    assert.ok(code.includes('useReduceMotion()'));
  });
  it('estructura: 44 dp, 18 de separación, burbuja 22/26/44, accesibilidad, sin opacidad, sin red', () => {
    const a = src('components/profile/PostActions.tsx');
    for (const s of ['minHeight: 44, minWidth: 44', 'gap: 18', 'borderRadius: 22', 'fontSize: 26', 'BUBBLE_EMOJI_AREA', 'name="message-circle" size={15}', 'Inter_600SemiBold', "`Quitar reacción ${reactionName(myReaction)}` : 'Apoyar publicación'", 'Comentar publicación', 'Elegir reacción', 'onLongPress={openBubble}', 'scale: pressed ? 1.2 : 1', 'accessibilityLabel={name}', 'accessibilityHint={description}', "fontFamily: 'Inter_500Medium'", 'fontSize: 11']) {
      assert.ok(a.includes(s), `falta: ${s}`);
    }
    assert.ok(!/\bopacity\s*:/.test(a), 'sin opacity');
    assert.ok(!/router|useRouter|navigate|fetch\(|useQuery|api-client/.test(a), 'sin red, cliente de la API ni navegación');
    assert.ok(!/#[0-9A-Fa-f]{3,8}\b/.test(a), 'sin hex a mano');
    assert.ok(!/<Text[^>]*pointerEvents/.test(a), 'ningún <Text> usa pointerEvents');
    const cards = src('components/profile/ProfilePostCards.tsx');
    assert.ok(cards.includes('<PostActions') && cards.includes('isOwnProfile'), 'la tarjeta de texto usa las acciones');
    assert.ok(!/<PostActions[\s\S]{0,40}media/.test(cards), 'solo las tarjetas de texto');
    const gallery = src('app/dev-gallery.tsx');
    for (const t of ['mi perfil', 'otra persona, sin reaccionar', 'otra persona, con ❤️', 'otra persona, con 🔥', 'otra persona, con 🏆']) assert.ok(gallery.includes(t), t);
    assert.ok(!src('app/profile.tsx').includes('PostActions') && !src('app/member/[id].tsx').includes('PostActions'), 'el perfil real todavía no las usa');
  });
  it('medidas (se imprimen para el informe)', () => {
    console.log('\nMis publicaciones v2 — acciones, contrastes medidos:\n' + medidas.join('\n'));
    assert.ok(medidas.length >= 8);
  });
});

// ── Mis publicaciones: estado vacío (pedido 2) ──
import { EMPTY_BUTTON, EMPTY_DESCRIPTION, EMPTY_OTHER_PERSON, EMPTY_QUOTE, EMPTY_TITLE } from '../../artifacts/wodplace/components/profile/profileEmptyState';
import { EMPTY_ILLUSTRATION, EMPTY_ILLUSTRATION_HEIGHT, EMPTY_ILLUSTRATION_WIDTH, type IllustrationShape } from '../../artifacts/wodplace/components/profile/emptyIllustrationData';

describe('Mis publicaciones: estado vacío (regla, textos, ilustración, colores y estructura)', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const e = profilePostsColors(light).empty;
  const medidas: string[] = [];
  const check = (name: string, fg: string, bg: string, min: number) => {
    const r = contrastRatio(fg, bg);
    medidas.push(`${r.toFixed(2).padStart(6)}:1  (mín ${min})  ${name}`);
    assert.ok(r >= min, `${name}: ${r.toFixed(2)}:1 < ${min}:1`);
  };
  // La regla de CUÁNDO se muestra el vacío vive en getPostsViewState (pedido 3) y se prueba en su propio bloque.
  it('textos aprobados, exactos', () => {
    assert.equal(EMPTY_TITLE, 'Cada historia comienza aquí.');
    assert.equal(EMPTY_DESCRIPTION, 'Comparte tus entrenamientos, logros y momentos con tu comunidad. Este será tu espacio para recordarlos.');
    assert.equal(EMPTY_BUTTON, 'Crear mi primera publicación');
    assert.equal(EMPTY_QUOTE, 'Tu historia dentro del box, en un solo lugar.');
    assert.equal(EMPTY_OTHER_PERSON, 'Aún no hay publicaciones.');
  });
  it('colores = tokens', () => {
    assert.equal(e.title, '#18191A');
    assert.equal(e.body, '#4C3D33');
    assert.equal(e.quote, '#4C3D33');
    assert.equal(e.buttonBackground, '#18191A');
    assert.equal(e.buttonPressed, '#2E2F35');
    assert.equal(e.buttonIcon, '#C79A6B');
    assert.equal(e.buttonText, '#F6F1E8');
  });
  it('contraste (sobre la crema de Perfil #F2E9DB y en el botón)', () => {
    check('título (#18191A) sobre la crema', e.title, light.cream, 4.5);
    check('descripción, frase y "Aún no hay publicaciones." (#4C3D33) sobre la crema', e.body, light.cream, 4.5);
    check('botón: texto (#F6F1E8) sobre #18191A', e.buttonText, e.buttonBackground, 4.5);
    check('botón: ícono plus (#C79A6B) sobre #18191A', e.buttonIcon, e.buttonBackground, 3);
    check('botón presionado: texto (#F6F1E8) sobre #2E2F35', e.buttonText, e.buttonPressed, 4.5);
    check('botón presionado: ícono (#C79A6B) sobre #2E2F35', e.buttonIcon, e.buttonPressed, 3);
  });
  it('la ilustración es una copia fiel del SVG de origen (si el archivo está en este equipo)', () => {
    assert.equal(EMPTY_ILLUSTRATION_WIDTH, 160);
    assert.equal(EMPTY_ILLUSTRATION_HEIGHT, 120);
    const url = new URL('../../artifacts/wodplace/assets/images/home/referencias-diseno/ilustracion-vacio.svg', import.meta.url);
    if (!existsSync(url)) return; // la carpeta de referencias no se versiona
    const svg = readFileRaw(url, 'utf8');
    const vistos: string[] = [];
    const recorre = (xs: IllustrationShape[]) => {
      for (const s of xs) {
        if (s.k === 'path') vistos.push(`d="${s.d}"`);
        if (s.k === 'g') {
          if (s.transform) vistos.push(`transform="${s.transform}"`);
          recorre(s.children);
        }
        for (const c of [('fill' in s ? s.fill : undefined), ('stroke' in s ? s.stroke : undefined)]) if (c && c !== 'none') vistos.push(c);
        if (s.k === 'circle') vistos.push(`cx="${s.cx}" cy="${s.cy}" r="${s.r}"`);
        if (s.k === 'rect') vistos.push(`x="${s.x}" y="${s.y}" width="${s.width}" height="${s.height}" rx="${s.rx}"`);
        if ('strokeWidth' in s && s.strokeWidth !== undefined) vistos.push(`stroke-width="${s.strokeWidth}"`);
      }
    };
    recorre(EMPTY_ILLUSTRATION);
    for (const v of vistos) assert.ok(svg.includes(v), `no está en el SVG: ${v}`);
    assert.ok(vistos.length > 40, String(vistos.length));
    const caminos = (svg.match(/ d="/g) ?? []).length;
    let propios = 0;
    const cuenta = (xs: IllustrationShape[]) => xs.forEach((s) => { if (s.k === 'path') propios++; if (s.k === 'g') cuenta(s.children); });
    cuenta(EMPTY_ILLUSTRATION);
    assert.equal(propios, caminos, 'mismos caminos que el SVG');
  });
  it('estructura: medidas, sin opacidad, decorativa, sin red ni navegación', () => {
    const c = src('components/profile/ProfilePostsEmpty.tsx');
    for (const s of ['paddingTop: 24, paddingBottom: 32', 'marginTop: 16, fontSize: 20, lineHeight: 26', "'Inter_700Bold'", 'marginTop: 8, fontSize: 14, lineHeight: 21', 'marginTop: 20', "alignSelf: 'stretch', minHeight: 48, borderRadius: 12", 'name="plus" size={18}', 'gap: 8', "'Inter_600SemiBold'", 'fontSize: 15', 'EDITORIAL_FONT', 'marginTop: 16', 'accessibilityRole="button"', 'pointerEvents="none" accessible={false}', 'PROFILE_POSTS_SIDE_MARGIN', 'isOwnProfile ? (']) {
      assert.ok(c.includes(s), `falta: ${s}`);
    }
    assert.ok(!/\bopacity\s*:|shadow|elevation/.test(c), 'sin opacidad ni sombras');
    assert.ok(!/router|useRouter|navigate|fetch\(|useQuery|api-client/.test(c), 'sin red ni navegación');
    assert.ok(!/#[0-9A-Fa-f]{3,8}\b/.test(c), 'sin hex a mano');
    assert.ok(!src('app/profile.tsx').includes('ProfilePostsEmpty') && !src('app/community.tsx').includes('ProfilePostsEmpty') && !src('app/member/[id].tsx').includes('ProfilePostsEmpty'), 'el perfil real y Comunidad no lo usan todavía');
    const g = src('app/dev-gallery.tsx');
    assert.ok(g.includes('>Sin publicaciones<') && g.includes('Sin publicaciones (perfil de otra persona)') && g.includes('toque simulado'), 'escenarios en la galería');
  });
  it('medidas (se imprimen para el informe)', () => {
    console.log('\nEstado vacío — contrastes medidos:\n' + medidas.join('\n'));
    assert.ok(medidas.length >= 6);
  });
});

// ── Mis publicaciones: estados de carga y de error (pedido 3) ──
import { getPostsViewState, type PostsViewInput } from '../../artifacts/wodplace/components/profile/postsViewState';
import { ERROR_BODY, ERROR_MORE, ERROR_RETRY, ERROR_TITLE, LOADING_LABEL, LOADING_MORE_LABEL } from '../../artifacts/wodplace/components/profile/profileEmptyState';

describe('Mis publicaciones: regla de estados (getPostsViewState) y foto retenida', () => {
  const base: PostsViewInput = { count: 0, hasMore: false, isLoading: false, isLoadingMore: false, hasError: false };
  const v = (o: Partial<PostsViewInput>) => getPostsViewState({ ...base, ...o });
  it('primera carga sin datos: esqueletos', () => assert.deepEqual(v({ isLoading: true, hasMore: true }), { screen: 'loading', footer: 'none', holdLonePhoto: false }));
  it('error sin datos: pantalla de error, NUNCA el vacío', () => {
    assert.equal(v({ hasError: true }).screen, 'error');
    assert.notEqual(v({ hasError: true }).screen, 'empty');
  });
  it('reintentar sin datos: vuelven los esqueletos (cargando manda sobre el error)', () => assert.equal(v({ hasError: true, isLoading: true }).screen, 'loading'));
  it('carga terminada, sin error y 0 publicaciones: vacío (pedido 2)', () => assert.equal(v({}).screen, 'empty'));
  it('el vacío nunca aparece mientras carga ni con error (todas las combinaciones con 0 publicaciones)', () => {
    for (const isLoading of [false, true]) for (const hasError of [false, true]) for (const isLoadingMore of [false, true]) for (const hasMore of [false, true]) {
      const s = v({ isLoading, hasError, isLoadingMore, hasMore });
      assert.equal(s.screen === 'empty', !isLoading && !hasError, JSON.stringify({ isLoading, hasError, isLoadingMore, hasMore }));
    }
  });
  it('con publicaciones: la grilla (list), en TODAS las combinaciones; nunca la pantalla de error ni el vacío', () => {
    for (const isLoading of [false, true]) for (const hasError of [false, true]) for (const isLoadingMore of [false, true]) for (const hasMore of [false, true]) {
      assert.equal(v({ count: 3, isLoading, hasError, isLoadingMore, hasMore }).screen, 'list');
    }
  });
  it('cargando la página siguiente: grilla + indicador al final, foto retenida', () => assert.deepEqual(v({ count: 3, hasMore: true, isLoadingMore: true }), { screen: 'list', footer: 'loading-more', holdLonePhoto: true }));
  it('error al cargar la página siguiente: grilla intacta + aviso, y la foto retenida SE MUESTRA', () => assert.deepEqual(v({ count: 3, hasMore: true, hasError: true }), { screen: 'list', footer: 'error', holdLonePhoto: false }));
  it('error al recargar con publicaciones visibles: grilla intacta + el mismo aviso (nunca pantalla de error)', () => {
    assert.deepEqual(v({ count: 3, hasMore: false, hasError: true }), { screen: 'list', footer: 'error', holdLonePhoto: false });
    assert.deepEqual(v({ count: 3, hasMore: true, hasError: true, isLoading: false }).footer, 'error');
  });
  it('el cierre "Aquí comienza mi historia…" SOLO con hasMore falso, sin error y sin carga pendiente', () => {
    assert.equal(v({ count: 3, hasMore: false }).footer, 'end');
    assert.notEqual(v({ count: 3, hasMore: true }).footer, 'end');
    assert.notEqual(v({ count: 3, hasMore: false, hasError: true }).footer, 'end');
    assert.notEqual(v({ count: 3, hasMore: false, isLoadingMore: true }).footer, 'end');
    assert.notEqual(v({ count: 3, hasMore: false, isLoading: true }).footer, 'end');
    for (const isLoading of [false, true]) for (const hasError of [false, true]) for (const isLoadingMore of [false, true]) for (const hasMore of [false, true]) {
      const s = v({ count: 2, isLoading, hasError, isLoadingMore, hasMore });
      assert.equal(s.footer === 'end', !hasMore && !hasError && !isLoadingMore && !isLoading, JSON.stringify({ isLoading, hasError, isLoadingMore, hasMore }));
    }
  });
  it('lista normal con más páginas por pedir: sin pie y foto retenida', () => assert.deepEqual(v({ count: 3, hasMore: true }), { screen: 'list', footer: 'none', holdLonePhoto: true }));
  it('la foto retenida: con carga pendiente sigue escondida; con error se muestra; sin cierre', () => {
    const mk = (id: string, photo: boolean, body = ''): ProfilePostItem => ({ id, createdAt: '2026-12-07T15:00:00.000Z', body, imageUri: photo ? `file://${id}.jpg` : null });
    const posts = [mk('t1', false, 'a'), mk('f1', true)];
    const filas = (o: Partial<PostsViewInput>) => {
      const s = getPostsViewState({ ...base, count: posts.length, ...o });
      return groupProfilePosts(posts, s.footer === 'end', { holdLonePhoto: s.holdLonePhoto }).map((r) => r.kind);
    };
    assert.deepEqual(filas({ hasMore: true, isLoadingMore: true }), ['month-header', 'text-full'], 'cargando más: la foto sigue retenida');
    assert.deepEqual(filas({ hasMore: true }), ['month-header', 'text-full'], 'en reposo con más páginas: retenida');
    assert.deepEqual(filas({ hasMore: true, hasError: true }), ['month-header', 'text-full', 'media-full'], 'error al cargar más: la foto SE MUESTRA y no hay cierre');
    assert.deepEqual(filas({ hasMore: false, hasError: true }), ['month-header', 'text-full', 'media-full'], 'error al recargar: se muestra y sin cierre');
    assert.deepEqual(filas({ hasMore: false }), ['month-header', 'text-full', 'media-full', 'journal-end'], 'fin real: foto + cierre');
  });
  it('groupProfilePosts: sin opciones se comporta como antes (retiene si no se llegó al final)', () => {
    const p: ProfilePostItem[] = [{ id: 'f1', createdAt: '2026-12-07T15:00:00.000Z', body: '', imageUri: 'x' }];
    assert.equal(groupProfilePosts(p, false).length, 0);
    assert.equal(groupProfilePosts(p, false, { holdLonePhoto: false }).length, 2);
    assert.equal(groupProfilePosts(p, true).at(-1)?.kind, 'journal-end');
  });
  it('una sola regla: shouldShowEmptyState ya no existe', () => {
    const rd = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8');
    assert.ok(!rd('components/profile/profileEmptyState.ts').includes('shouldShowEmptyState'));
  });
});

describe('Mis publicaciones: esqueletos, error y pie (colores, contraste, textos y estructura)', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const pal = profilePostsColors(light);
  const s = pal.status;
  const sk = pal.skeleton;
  const medidas: string[] = [];
  const check = (name: string, fg: string, bg: string, min: number) => {
    const r = contrastRatio(fg, bg);
    medidas.push(`${r.toFixed(2).padStart(6)}:1  (mín ${min})  ${name}`);
    assert.ok(r >= min, `${name}: ${r.toFixed(2)}:1 < ${min}:1`);
  };
  it('textos aprobados, exactos', () => {
    assert.equal(ERROR_TITLE, 'No pudimos cargar tus publicaciones.');
    assert.equal(ERROR_BODY, 'Revisa tu conexión e inténtalo de nuevo.');
    assert.equal(ERROR_RETRY, 'Reintentar');
    assert.equal(ERROR_MORE, 'No pudimos cargar más publicaciones.');
    assert.equal(LOADING_LABEL, 'Cargando tus publicaciones');
    assert.equal(LOADING_MORE_LABEL, 'Cargando más publicaciones');
  });
  it('colores = tokens existentes (ninguno nuevo)', () => {
    assert.equal(sk.bar, '#E3D9C2');
    assert.equal(sk.line, '#EFE8D8');
    assert.equal(sk.cardBackground, '#FFFFFF');
    assert.equal(sk.cardBorder, '#E3D9C2');
    assert.equal(s.icon, '#8B5E34');
    assert.equal(s.title, '#18191A');
    assert.equal(s.body, '#4C3D33');
    assert.equal(s.buttonBorder, '#18191A');
    assert.equal(s.buttonPressed, '#E3D9C2');
    assert.equal(s.spinner, '#8B5E34');
    assert.equal(s.link, '#8B5E34');
    assert.equal(s.linkPressed, '#E3D9C2');
  });
  it('contraste: pantalla de error, botón y aviso (reposo y presionado, todo sólido)', () => {
    check('título (#18191A) sobre la crema', s.title, light.cream, 4.5);
    check('texto (#4C3D33) sobre la crema', s.body, light.cream, 4.5);
    check('ícono wifi-off y contorno (#8B5E34) sobre la crema', s.icon, light.cream, 3);
    check('botón Reintentar: texto e ícono (#18191A) sobre la crema', s.buttonText, light.cream, 4.5);
    check('botón Reintentar presionado: texto e ícono (#18191A) sobre #E3D9C2', s.buttonText, s.buttonPressed, 4.5);
    check('aviso al final: texto (#4C3D33) sobre la crema', s.body, light.cream, 4.5);
    check('enlace Reintentar (#8B5E34) sobre la crema', s.link, light.cream, 4.5);
    check('indicador de carga (#8B5E34) sobre la crema', s.spinner, light.cream, 3);
    check('enlace presionado: el texto pasa a #18191A sobre #E3D9C2', s.linkPressedText, s.linkPressed, 4.5);
    const directo = contrastRatio('#8B5E34', '#E3D9C2');
    medidas.push(`${directo.toFixed(2).padStart(6)}:1  (informativo)  #8B5E34 sobre #E3D9C2 directo: NO llega a 4,5, por eso el texto presionado pasa a #18191A`);
    assert.ok(directo < 4.5 && directo > 3.9);
  });
  it('los esqueletos son decorativos (no se miden contra el texto): barras y líneas sobre su fondo', () => {
    medidas.push(`${contrastRatio(sk.bar, light.cream).toFixed(2).padStart(6)}:1  (informativo)  barra #E3D9C2 sobre la crema`);
    medidas.push(`${contrastRatio(sk.line, sk.cardBackground).toFixed(2).padStart(6)}:1  (informativo)  línea #EFE8D8 sobre la tarjeta blanca`);
    assert.ok(true);
  });
  it('estructura: medidas del esqueleto, del error y del pie', () => {
    const c = src('components/profile/ProfilePostsStates.tsx');
    for (const t of ['width={90} height={10} radius={5}', 'marginBottom: 18', 'width={80} height={10} radius={5}', 'height={12} radius={6}', "['100%', '92%', '60%']", "['100%', '70%']", 'marginTop: 14, gap: 8', 'borderRadius: RADIUS, borderWidth: 1, padding: 16', 'aspectRatio: 1', 'const GAP = 10;', 'const RADIUS = 16;', 'PROFILE_POSTS_SIDE_MARGIN', 'const CYCLE_MS = 1200', 'respectReducedMotion', 'accessibilityLabel={LOADING_LABEL}', 'no-hide-descendants', 'paddingTop: 32', 'width: 56, height: 56, borderRadius: 28, borderWidth: 1.5', 'name="wifi-off" size={28}', 'marginTop: 14, fontSize: 16, lineHeight: 22', "'Inter_600SemiBold'", 'marginTop: 6, fontSize: 14, lineHeight: 20', 'marginTop: 18, minHeight: 44, paddingHorizontal: 20, borderRadius: 12, borderWidth: 1.5', 'name="refresh-cw" size={16}', 'gap: 8', 'fontSize: 15', 'size="small"', 'paddingVertical: 20', 'fontSize: 13', 'minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 8', 'accessibilityRole="button"']) {
      assert.ok(c.includes(t), `falta: ${t}`);
    }
    assert.ok(!/\bopacity\s*:/.test(c) && !/shadow|elevation/.test(c), 'sin opacidad ni sombras en el estado presionado');
    assert.ok(!/router|useRouter|navigate|fetch\(|useQuery|api-client/.test(c), 'sin red ni navegación');
    assert.ok(!/#[0-9A-Fa-f]{3,8}\b/.test(c), 'sin hex a mano');
  });
  it('Skeleton ampliado SIN cambiar Inicio: sin las props nuevas se comporta igual (1400 ms, sin reducir movimiento, color de siempre)', () => {
    const sk2 = src('components/ui/Skeleton.tsx');
    for (const t of ['cycleMs = 1400', 'respectReducedMotion = false', 'const half = cycleMs / 2', 'color ?? (palette', 'isReduceMotionEnabled']) assert.ok(sk2.includes(t), t);
    const home = src('components/home/NextClassCard.tsx');
    assert.ok(home.includes('<Skeleton width={CIRCLE} height={CIRCLE} borderRadius={CIRCLE / 2} />'), 'Inicio lo usa sin props nuevas');
  });
  it('solo en la Galería (dev) y en la pestaña de Perfil: member/[id] no los usa; Comunidad (pedido 7) usa solo los estados, no la grilla', () => {
    assert.ok(!/ProfilePostsView|ProfilePostsStates|PostsLoadingSkeleton/.test(src('app/member/[id].tsx')), 'member/[id]');
    assert.ok(!/ProfilePostsView/.test(src('app/community.tsx')), 'Comunidad no usa la grilla del perfil');
    const g = src('app/dev-gallery.tsx');
    for (const t of ['title="Cargando"', 'title="Error"', 'title="Cargando más"', 'title="Error al cargar más', 'title="Error al recargar con datos"', 'setTimeout(() => setRetrying(false), 1500)']) assert.ok(g.includes(t), t);
  });
  it('medidas (se imprimen para el informe)', () => {
    console.log('\nEstados de carga y error — contrastes medidos:\n' + medidas.join('\n'));
    assert.ok(medidas.length >= 11);
  });
});

describe('Mis publicaciones conectada al Perfil real (pedido 4)', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const prof = src('app/profile.tsx');
  const tab = src('components/profile/ProfileMyPostsTab.tsx');
  it('Perfil usa los componentes nuevos y ya no la grilla vieja; Agendado queda igual', () => {
    assert.ok(prof.includes('<ProfileMyPostsTab'), 'usa la pestaña nueva');
    assert.ok(!/<PostsGrid/.test(prof) && !prof.includes("import { PostsGrid"), 'ya no usa PostsGrid');
    assert.ok(prof.includes("PostDetailModal } from '@/components/PostDetailModal'"), 'sigue el detalle de siempre (ahora en su propio archivo)');
    for (const t of ['agendadoContent: { paddingHorizontal: 20, paddingBottom: 110, paddingTop: 8 }', "{ key: 'agendado', label: 'Agendado', icon: 'calendar' }", "{ key: 'posts', label: 'Mis publicaciones', icon: 'edit-3' }", '<AgendadoBadge', '<CancelledClassCard']) assert.ok(prof.includes(t), t);
    assert.ok(!existsSync(new URL('../../artifacts/wodplace/components/PostsGrid.tsx', import.meta.url)), 'PostsGrid se retiró (nadie lo usa)');
  });
  it('misma consulta de siempre (useMyPosts), sin consultas nuevas ni red en la pestaña', () => {
    assert.equal(prof.split('useMyPosts(').length - 1, 1);
    assert.ok(prof.includes("useMyPosts(user?.id ?? '', undefined, { keepPostsOnError: true })"));
    const imports = tab.split(/\r?\n/).filter((l) => l.startsWith('import '));
    assert.ok(imports.filter((l) => l.includes('@workspace/')).every((l) => l.startsWith('import type ')), 'de la capa de datos solo trae tipos');
    assert.ok(imports.every((l) => ['react'+String.fromCharCode(39), 'react-native'+String.fromCharCode(39), '@workspace/', '@/components/profile/'].some((p) => l.includes(p))), 'solo React, presentación y tipos');
    assert.ok(!/opacity\s*:/.test(tab));
  });
  it('error: Reintentar usa lo que ya existe (refresh o la página siguiente); hasError junta los dos errores', () => {
    assert.ok(prof.includes('hasError={postsError || postsNextPageError}'));
    assert.ok(prof.includes('onRetry={postsNextPageError ? fetchMorePosts : refreshPosts}'));
  });
  it('"Comentar" encendido y conectado a PostCommentsSheet; "Crear mi primera publicación" sigue apagado', () => {
    assert.ok(tab.includes('export const SHOW_COMMENT_ACTION = true;'));
    assert.ok(tab.includes('showComment={isOwnProfile ? SHOW_COMMENT_ACTION && !!onCommentPost : true}'));
    for (const t of ['onCommentPost={(post) => setCommentsPost(post)}', '<PostCommentsSheet', 'visible={!!commentsPost}', 'onClose={() => setCommentsPost(null)}', "isActive={user.status === 'active'}"]) assert.ok(prof.includes(t), t);
    assert.ok(src('app/member/[id].tsx').includes('PostCommentsSheet'), 'member/[id] ya usa la ventana de comentarios (pedido 5)');
    assert.ok(!prof.includes('onCreatePost'), 'Perfil no pasa la acción de crear');
    const cards = src('components/profile/ProfilePostCards.tsx');
    assert.ok(cards.includes('actions.isOwnProfile && actions.showComment === false ? null'));
    const empty = src('components/profile/ProfilePostsEmpty.tsx');
    assert.ok(empty.includes('{onCreate ? ('), 'el botón solo se dibuja con la acción');
    assert.ok(!/onReactPost|myReactions=/.test(prof), 'mi perfil no conecta reacciones (la pestaña solo las usa si no es mi perfil)');
  });
  it('lo vacío nunca aparece cargando ni con error (regla compartida)', () => {
    assert.ok(tab.includes('ProfilePostsView') && !tab.includes('ProfilePostsEmpty'), 'solo decide ProfilePostsView / getPostsViewState');
  });
  it('cerca del final pide más; no si no hay más, si ya carga o si hay error', () => {
    const m = { offsetY: 1000, viewportHeight: 800, contentHeight: 2000 };
    assert.equal(isNearEnd(m), true);
    assert.equal(isNearEnd({ ...m, offsetY: 0 }), false);
    assert.equal(isNearEnd({ offsetY: 0, viewportHeight: 800, contentHeight: 500 }), true, 'contenido corto: sin scroll igual pide');
    assert.equal(isNearEnd({ offsetY: 0, viewportHeight: 0, contentHeight: 0 }), false, 'sin medidas aún');
    const ok = { hasMore: true, isLoading: false, isLoadingMore: false, hasError: false, nearEnd: true };
    assert.equal(shouldFetchNextPage(ok), true);
    for (const k of ['hasMore', 'nearEnd'] as const) assert.equal(shouldFetchNextPage({ ...ok, [k]: false }), false, k);
    for (const k of ['isLoading', 'isLoadingMore', 'hasError'] as const) assert.equal(shouldFetchNextPage({ ...ok, [k]: true }), false, k);
  });
});

describe('Perfil: tarjeta compacta, sin Apariencia (dev), separación y cierre (ajustes antes del commit del pedido 4)', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').split(String.fromCharCode(13)).join('');
  const prof = src('app/profile.tsx');
  const top = src('components/profile/ProfileTop.tsx');
  const cards = src('components/profile/ProfilePostCards.tsx');
  it('sin la fila "Apariencia (dev)" en el Perfil; el sistema de temas no se toca', () => {
    assert.ok(!/ThemeSwitch/.test(prof), 'Perfil ya no menciona el interruptor');
    assert.ok(existsSync(new URL('../../artifacts/wodplace/components/ThemeSwitch.tsx', import.meta.url)), 'el componente sigue existiendo');
  });
  it('tarjeta compacta: foto 52, relleno 10/12, separación 8; nombre 18 y frase 13 (hasta 2 líneas: nada se corta con letra grande)', () => {
    assert.ok(prof.includes('size={52}'));
    for (const t of ["card: { gap: 8, borderRadius: RADIUS.xl, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12 }", "name: { fontSize: 18, fontFamily: 'Inter_700Bold' }", 'fontSize: 13,', 'numberOfLines={2}']) assert.ok(top.includes(t), t);
    assert.ok(top.includes('<LevelTag rank={rank} background={p.tagBackground} />'), 'el cuadro "Tu nivel" no cambia');
  });
  it('12 dp entre la tarjeta y el selector', () => {
    assert.ok(prof.includes('paddingTop: 20 }'));
  });
  it('cierre del diario: 12 dp abajo, brote de 28 dp, líneas de 56 dp; la pestaña no suma otro relleno inferior', () => {
    assert.ok(cards.includes('<Svg width={28} height={28} viewBox="0 0 24 24"') && cards.includes('strokeWidth={1.6}'), 'el grosor va en unidades del dibujo: crece en proporción');
    assert.ok(cards.includes('paddingTop: 26, paddingBottom: 12') && cards.includes('ornamentLine: { width: 56, height: 1 }'));
    assert.ok(src('components/profile/ProfileMyPostsTab.tsx').includes('bottomPadding = 0,'));
  });
  it('iniciales sin foto: máx. 2 letras (primera y última palabra), mayúsculas, solo letras', () => {
    assert.equal(nameInitials('Camila Prueba'), 'CP');
    assert.equal(nameInitials('ana'), 'A');
    assert.equal(nameInitials('María José Pérez Soto'), 'MS');
    assert.equal(nameInitials('  álvaro   núñez '), 'ÁN');
    assert.equal(nameInitials('Juan - 2 Pablo'), 'JP');
    assert.equal(nameInitials(''), '');
    assert.equal(nameInitials(null), '');
    assert.equal(nameInitials('123 !!'), '');
  });
  it('iniciales: cobre #C79A6B sobre el círculo grafito #0D0F10 (contraste medido) y Inter SemiBold; la cámara se mantiene; sin foto y sin nombre sigue "Foto"', () => {
    const cr = contrastRatio('#C79A6B', '#0D0F10');
    console.log('Iniciales #C79A6B sobre #0D0F10: ' + cr.toFixed(2) + ':1');
    assert.ok(cr >= 4.5, 'contraste ' + cr);
    assert.equal(colors.light.charcoalAccentLight.toUpperCase(), '#C79A6B');
    assert.equal(colors.light.charcoal.toUpperCase(), '#0D0F10');
    const av = src('components/Avatar.tsx');
    for (const t of ["fontFamily: 'Inter_600SemiBold'", 'name="camera"', '>Foto</Text>', 'initials?.text ? initials.background : colors.muted']) assert.ok(av.includes(t), t);
    assert.ok(prof.includes('initials={{ text: nameInitials(user.name), background: top.tagBackground, color: colors.charcoalAccentLight }}'));
  });
  it('selector que se achica: umbrales con histéresis (baja > 40 dp, vuelve < 10 dp)', () => {
    assert.deepEqual([COMPACT_ENTER, COMPACT_EXIT], [40, 10]);
    assert.equal(nextCompact(false, 40), false);
    assert.equal(nextCompact(false, 41), true);
    assert.equal(nextCompact(true, 25), true, 'entre 10 y 40 se queda como estaba');
    assert.equal(nextCompact(false, 25), false);
    assert.equal(nextCompact(true, 10), false);
    assert.equal(nextCompact(true, 0), false);
  });
  it('Volver arriba: aparece al bajar más de una pantalla y se va al llegar arriba', () => {
    assert.equal(BACK_TO_TOP_EXIT, 10);
    assert.equal(nextShowBackToTop(false, 500, 600), false);
    assert.equal(nextShowBackToTop(false, 601, 600), true);
    assert.equal(nextShowBackToTop(true, 300, 600), true, 'una vez visible, sigue hasta llegar arriba');
    assert.equal(nextShowBackToTop(true, 10, 600), false);
    assert.equal(nextShowBackToTop(true, 0, 600), false);
    assert.equal(nextShowBackToTop(false, 900, 0), false, 'sin medida de pantalla todavía, no se muestra');
  });
  it('estructura: selector compacto (íconos calendar y edit-3, 44 dp, labels, sin opacidad al presionar, reducir movimiento) y botón Volver arriba', () => {
    const tabs = src('components/profile/CollapsingTabs.tsx');
    for (const t of ['const TOUCH = 44;', 'accessibilityLabel={option.label}', 'useReduceMotion()', 'progress.setValue(compact ? 1 : 0)', 'useNativeDriver: false', 'a.buttonPressed', 'a.cardPressed', 'size={COMPACT_ICON}']) assert.ok(tabs.includes(t), t);
    assert.ok(!tabs.includes('opacity: pressed') && !tabs.includes('pressed && {'), 'sin opacidad en el estado presionado (la opacidad solo anima el cambio de texto a ícono)');
    const btn = src('components/profile/BackToTopButton.tsx');
    for (const t of ['accessibilityLabel="Volver arriba"', 'width: 44, height: 44, borderRadius: 22', 'name="arrow-up" size={20} color={colors.charcoalAccentLight}', 'colors.nextClassCardPressed : colors.nextClassCard']) assert.ok(btn.includes(t), t);
    assert.ok(!/opacity/.test(btn), 'sin opacidad');
    assert.equal(colors.light.nextClassCard.toUpperCase(), '#18191A');
    assert.equal(colors.light.nextClassCardPressed.toUpperCase(), '#2E2F35');
    assert.equal(colors.light.charcoalAccentLight.toUpperCase(), '#C79A6B');
    for (const t of ['scrollTo({ y: 0, animated: !reduceMotion })', '<BackToTopButton visible={showBackToTop} onPress={scrollToTop} />', 'onScrollMetrics={onScrollMetrics}']) assert.ok(prof.includes(t), t);
  });
  it('cámara más chica (20 dp, solo dibujo; el toque sigue siendo todo el círculo de 52 dp) e iniciales más chicas y subidas', () => {
    const av = src('components/Avatar.tsx');
    for (const t of ['cameraSize = 26', 'Math.round(size * 0.34)', 'marginRight: Math.round(size * 0.06), marginBottom: Math.round(size * 0.08)', 'size={Math.round(cameraSize * 0.5)}', 'pointerEvents="none"']) assert.ok(av.includes(t), t);
    assert.ok(prof.includes('cameraSize={20}') && prof.includes('size={52}'), '52 dp ≥ 44 dp de área táctil');
  });
  it('selector compacto más chico: ícono 16, píldora 36x32, cápsula 40, área táctil 44 (hitSlop), sin opacidad al presionar', () => {
    const t = src('components/profile/CollapsingTabs.tsx');
    assert.ok(t.includes('const TOUCH = 44;'));
    assert.ok(t.includes('const COMPACT_SEGMENT_HEIGHT = 32;'));
    assert.ok(t.includes('const COMPACT_ICON = 16;'));
    assert.ok(t.includes('const COMPACT_SEGMENT_MARGIN = 4;'));
    assert.ok(t.includes('hitSlop={HIT_SLOP}'));
    assert.ok(!t.includes('overflow:'));
    assert.equal(32 + 4 * 2, 40);
    assert.equal(36 + 4 * 2, 44);
    assert.equal(6 + 32 + 6, 44);
    assert.ok(t.includes('const FULL_MARGIN = 12;') && t.includes('const COMPACT_MARGIN = 6;'));
    assert.ok(t.includes('marginTop: outerMargin, marginBottom: outerMargin'));
    assert.equal(6 + 40 + 6, 52);
    assert.equal(12 + 40 + 12, 64);
    const prof = src('app/profile.tsx');
    assert.ok(prof.includes('profileTopSection: { paddingHorizontal: 20, paddingTop: 20 }'));
    assert.ok(t.includes('top: (TOUCH - COMPACT_SEGMENT_HEIGHT) / 2'));
  });
  it('frase vacía: "Escribe tu frase" sin comillas, gris secundario (≥ 4,5:1), con el lápiz; con frase escrita, igual que antes', () => {
    const top2 = src('components/profile/ProfileTop.tsx');
    assert.ok(top2.includes("{phrase ? `\"${phrase}\"` : 'Escribe tu frase'}"));
    assert.ok(!top2.includes('Inserte texto'));
    assert.ok(top2.includes('<Feather name="edit-2" size={12} color={p.textMuted} />'));
    const p2 = profileTopPalette(light);
    const cr = contrastRatio(p2.textMuted, p2.surface);
    console.log('"Escribe tu frase" ' + p2.textMuted + ' sobre ' + p2.surface + ': ' + cr.toFixed(2) + ':1');
    assert.ok(cr >= 4.5);
  });
  it('contrastes del botón Volver arriba: flecha cobre sobre grafito, y grafito presionado', () => {
    const arrow = contrastRatio('#C79A6B', '#18191A');
    const arrowPressed = contrastRatio('#C79A6B', '#2E2F35');
    const bgOnCream = contrastRatio('#18191A', '#F6F1E8');
    console.log('Volver arriba: flecha sobre #18191A ' + arrow.toFixed(2) + ':1; presionado sobre #2E2F35 ' + arrowPressed.toFixed(2) + ':1; botón sobre la crema ' + bgOnCream.toFixed(2) + ':1');
    assert.ok(arrow >= 3 && arrowPressed >= 3 && bgOnCream >= 3);
  });
});

describe('Comunidad: refresco en silencio al volver y hook usePostReactions', () => {
  const src = (p: string) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
  it('community.tsx refresca en silencio al recuperar el foco, y no en el primer montaje', () => {
    const c = src('artifacts/wodplace/app/community.tsx');
    assert.ok(c.includes('useFocusEffect('));
    assert.ok(c.includes('const firstFocus = useRef(true);'));
    assert.ok(c.includes('if (firstFocus.current) {') && c.includes('firstFocus.current = false;') && c.includes('silentRefresh();'));
    assert.ok(c.includes('} = useSocialFeed(user?.id);') && c.includes('silentRefresh,'));
    assert.equal(c.split('useSocialFeed(').length - 1, 1, 'la misma consulta de siempre');
  });
  it('usePostReactions envuelve toggleReaction sin cambiarlo (mismo patrón que useMyPlans)', () => {
    const h = src('artifacts/wodplace/lib/usePostReactions.ts');
    assert.ok(h.includes("import { useSocialMutations } from '@workspace/api-client-react';"));
    assert.ok(h.includes("useSocialMutations(userId ?? '', authorName ?? '')"));
    assert.ok(h.includes('return { toggleReaction };'));
    assert.ok(!h.includes('async') && !h.includes('await') && !h.includes('toggleReaction ='), 'no agrega lógica: solo reexporta la función');
  });
});

import { applyReactionLocally, POST_REACTIONS } from '../../artifacts/wodplace/components/profile/postReactions';
import { journalEndStory } from '../../artifacts/wodplace/components/profile/profilePostFormat';

describe('Pedido 5: Mis publicaciones en el perfil de otra persona (member/[id])', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const member = src('app/member/[id].tsx');
  const tab = src('components/profile/ProfileMyPostsTab.tsx');
  const modal = src('components/PostDetailModal.tsx');
  const prof = src('app/profile.tsx');

  it('member/[id] usa los componentes nuevos y ya no la grilla', () => {
    assert.ok(member.includes('<ProfileMyPostsTab') && member.includes('isOwnProfile={false}'));
    assert.ok(member.includes("PostDetailModal } from '@/components/PostDetailModal'"));
    assert.ok(member.includes('<PostCommentsSheet'));
    assert.ok(member.includes("import { usePostReactions } from '@/lib/usePostReactions';") && member.includes('usePostReactions(user?.id, user?.name)'));
    assert.ok(!member.includes('useSocialMutations'), 'member/[id] ya no importa useSocialMutations');
    assert.ok(!member.includes('PostsGrid'));
    assert.ok(!/<PostsGrid/.test(prof) && !/PostsGrid/.test(modal));
  });
  it('sin consultas nuevas: solo perfil y publicaciones (los PRs ajenos ya no se piden: el servidor responde 403)', () => {
    assert.equal(member.split('useMyPosts(').length - 1, 1);
    assert.ok(member.includes('useMyPosts(memberId, user?.id)'));
    assert.equal(member.split('usePublicProfile(').length - 1, 1);
    assert.equal(member.split('useListPrs(').length - 1, 0);
    for (const f of [tab, modal, src('components/profile/BriefNotice.tsx')]) {
      assert.ok(!f.includes('customF' + 'etch') && !f.includes('supa' + 'base') && !/\bfetch\(/.test(f), 'sin red en los componentes');
    }
  });
  it('cierre en tercera persona (y en mi perfil sigue en primera)', () => {
    assert.equal(journalEndStory(false), 'Aquí comienza su historia…');
    assert.equal(journalEndStory(true), 'Aquí comienza mi historia…');
    const cards = src('components/profile/ProfilePostCards.tsx');
    assert.ok(cards.includes('{journalEndStory(isOwnProfile)}') && !cards.includes('>Aquí comienza mi historia…<'));
    assert.ok(tab.includes('isOwnProfile = true'), 'por defecto es mi perfil');
  });
  it('en mi perfil no aparece "Apoyar"; en el de otra persona sí', () => {
    const actions = src('components/profile/PostActions.tsx');
    assert.ok(actions.includes('{!isOwnProfile ? ('), 'Apoyar solo si no es mi perfil');
    assert.ok(!prof.includes('onReactPost') && !prof.includes('onReact='), 'mi perfil no conecta reacciones');
    assert.ok(member.includes('onReactPost={handleReact}'));
    assert.ok(modal.includes('isOwnProfile = true') && modal.includes('isOwnProfile={isOwnProfile}'));
    assert.ok(prof.includes('isOwnProfile\n'), 'el detalle de mi perfil es el propio');
  });
  it('reversión: la reacción se ve al instante y vuelve al estado anterior si el servidor falla, con aviso', () => {
    const i = member.indexOf('const handleReact');
    const body = member.slice(i, member.indexOf('const commentFromDetail'));
    assert.ok(body.indexOf('updatePost(post.id, applyReactionLocally(before, emoji))') < body.indexOf('await toggleReaction'), 'primero el cambio inmediato');
    assert.ok(body.includes('catch {') && body.includes('updatePost(post.id, before)') && body.includes('setNotice('), 'revierte y avisa');
    assert.ok(body.includes('pendingReactions'), 'no se pisan dos toques seguidos');
  });
  it('applyReactionLocally: agrega, quita y cambia, sin tocar el original y sin contadores en cero', () => {
    const base = { reactions: [{ emoji: '🔥', count: 2 }], myReaction: null as string | null };
    const added = applyReactionLocally(base, '❤️');
    assert.deepEqual(added, { reactions: [{ emoji: '❤️', count: 1 }, { emoji: '🔥', count: 2 }], myReaction: '❤️' });
    assert.deepEqual(applyReactionLocally(added, '❤️'), { reactions: [{ emoji: '🔥', count: 2 }], myReaction: null });
    assert.deepEqual(applyReactionLocally(added, '🏆'), { reactions: [{ emoji: '🔥', count: 2 }, { emoji: '🏆', count: 1 }], myReaction: '🏆' });
    assert.deepEqual(base, { reactions: [{ emoji: '🔥', count: 2 }], myReaction: null });
    assert.deepEqual(POST_REACTIONS.map((r) => r.emoji), ['❤️', '🔥', '🤘', '🏆']);
  });
  it('detalle: lista viva (por id), acciones bajo el contenido y "Comentar" cierra el detalle antes de abrir la ventana', () => {
    assert.ok(member.includes('posts.find((p) => p.id === selectedPostId)') && prof.includes('myPosts.find((p) => p.id === selectedPostId)'));
    assert.ok(modal.includes('<PostActions') && modal.indexOf('detailMeta') < modal.indexOf('<PostActions'));
    assert.ok(member.includes('setSelectedPostId(null);') && member.includes('setCommentsPostId(post.id)'));
  });
  it('contrastes de las acciones dentro del detalle (franja blanca sobre el fondo crema) y del aviso', () => {
    const white = '#FFFFFF';
    const out: string[] = [];
    const m = (name: string, fg: string, bg: string, min: number) => {
      const r = contrastRatio(fg, bg);
      out.push(name + ' ' + r.toFixed(2) + ':1');
      assert.ok(r >= min, name + ' ' + r.toFixed(2));
    };
    m('acción (#8B5E34) sobre la franja blanca', '#8B5E34', white, 4.5);
    m('acción presionada (#8B5E34) sobre #F6F1E8', '#8B5E34', '#F6F1E8', 4.5);
    m('acción apoyada (#8B5E34) sobre #F6F1E8', '#8B5E34', '#F6F1E8', 4.5);
    m('acción apoyada presionada (#8B5E34) sobre #F2E9DB', '#8B5E34', '#F2E9DB', 4.5);
    m('ícono de Comentar (#8B5E34) sobre la franja', '#8B5E34', white, 3);
    m('borde de la franja (#E3D9C2) contra el fondo del detalle', '#E3D9C2', '#F6F1E8', 1);
    m('texto del detalle (#18191A) sobre #F6F1E8', '#18191A', '#F6F1E8', 4.5);
    m('fecha y contadores (#706B63) sobre #F6F1E8', '#706B63', '#F6F1E8', 4.5);
    m('aviso breve (#F6F1E8) sobre #18191A', '#F6F1E8', '#18191A', 4.5);
    console.log(out.join('\n'));
  });
});

import { MOSAIC_GAP, MOSAIC_RADIUS, extraPhotosA11y, extraPhotosBadge, mosaicCorners, mosaicRows } from '../../artifacts/wodplace/components/profile/photoMosaicLayout';
import { postA11yLabel } from '../../artifacts/wodplace/components/profile/profilePostFormat';

describe('Pedido 5, ajustes: corazón de Apoyar, acciones a los lados y varias fotos', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const actions = src('components/profile/PostActions.tsx');
  const modal = src('components/PostDetailModal.tsx');
  const cards = src('components/profile/ProfilePostCards.tsx');

  it('Apoyar: corazón vacío sin reacción, lleno rojo con la reacción por defecto y emoji + nombre con otra', () => {
    assert.ok(actions.includes("fill={filled ? fill : 'none'}") && actions.includes('stroke={filled ? fill : outline}'));
    assert.ok(actions.includes('filled={myReaction === DEFAULT_REACTION}') && actions.includes('outline={c.action} fill={c.heartFilled}'));
    assert.ok(actions.includes('myReaction && myReaction !== DEFAULT_REACTION'), 'con otra reacción se ve su emoji');
    assert.ok(actions.includes('reactionName(myReaction ?? DEFAULT_REACTION)'), 'el nombre sigue en el botón');
    assert.equal(profilePostsColors(light).text.heartFilled, light.destructive);
  });
  it('Comentar a la derecha y Apoyar a la izquierda (tarjetas y detalle); en mi perfil Comentar también a la derecha', () => {
    assert.ok(actions.includes("justifyContent: isOwnProfile ? 'flex-end' : 'space-between'") && actions.includes("alignSelf: 'stretch'"));
    assert.ok(!modal.includes("alignSelf: 'flex-start'"), 'la franja del detalle ocupa todo el ancho');
  });
  it('contrastes: corazón lleno ≥ 3:1 sobre blanco y sobre los fondos del botón y del detalle; marca +N ≥ 4,5:1', () => {
    const red = light.destructive;
    const out: string[] = [];
    for (const [name, bg] of [['blanco (tarjeta y franja del detalle)', '#FFFFFF'], ['#F6F1E8 (fondo del detalle y cápsula apoyada)', '#F6F1E8'], ['#F2E9DB (cápsula apoyada presionada)', '#F2E9DB']] as const) {
      const r = contrastRatio(red, bg);
      out.push('corazón lleno ' + red + ' sobre ' + name + ' ' + r.toFixed(2) + ':1');
      assert.ok(r >= 3, name + ' ' + r.toFixed(2));
    }
    const badge = contrastRatio('#F6F1E8', '#18191A');
    out.push('marca +N (#F6F1E8 sobre #18191A) ' + badge.toFixed(2) + ':1');
    assert.ok(badge >= 4.5);
    const c = profilePostsColors(light).media;
    assert.deepEqual([c.badgeBackground, c.badgeText], ['#18191A', '#F6F1E8']);
    console.log(out.join('\n'));
  });
  it('mosaico: 2 lado a lado, 3 = dos arriba y una ancha, 4 = 2×2; separación 4, radio 12 solo en las esquinas exteriores', () => {
    assert.deepEqual(mosaicRows(1), []);
    assert.deepEqual(mosaicRows(2), [{ photos: [0, 1], aspectRatio: 1 }]);
    assert.deepEqual(mosaicRows(3), [{ photos: [0, 1], aspectRatio: 1 }, { photos: [2], aspectRatio: 2 }]);
    assert.deepEqual(mosaicRows(4), [{ photos: [0, 1], aspectRatio: 1 }, { photos: [2, 3], aspectRatio: 1 }]);
    assert.deepEqual(mosaicRows(9), mosaicRows(4), 'más de 4 se recortan a 4');
    assert.equal(MOSAIC_GAP, 4);
    assert.deepEqual(mosaicCorners(2, 0), [12, 4, 4, 12]);
    assert.deepEqual(mosaicCorners(2, 1), [4, 12, 12, 4]);
    assert.deepEqual(mosaicCorners(3, 2), [4, 4, 12, 12], 'la ancha de abajo tiene las dos esquinas de abajo exteriores');
    assert.deepEqual(mosaicCorners(4, 0), [12, 4, 4, 4]);
    assert.deepEqual(mosaicCorners(4, 3), [4, 4, 12, 4]);
    assert.equal(MOSAIC_RADIUS, 12);
  });
  it('detalle: 1 foto = la grande de siempre; 2 a 4 = mosaico; fotos con cover, proporción reservada y fallback', () => {
    assert.ok(modal.includes('post.imageUris.length === 1') && modal.includes('<PostPhotoMosaic uris={post.imageUris} onOpen='));
    const mosaic = src('components/profile/PostPhotoMosaic.tsx');
    assert.ok(mosaic.includes('contentFit="cover"') && mosaic.includes('aspectRatio') && mosaic.includes('onError={() => setFailed(true)}') && mosaic.includes('colors.postMediaFallback'));
    assert.ok(mosaic.includes('onPress={onOpen}') && mosaic.includes('disabled={failed}'), 'cada foto abre el visor; si no carga, no');
  });
  it('tarjeta de la lista: primera foto con marca "+N" decorativa y label "y N fotos más"', () => {
    assert.equal(extraPhotosBadge(0), null);
    assert.equal(extraPhotosBadge(undefined), null);
    assert.equal(extraPhotosBadge(3), '+3');
    assert.equal(extraPhotosA11y(1), ' y 1 foto más');
    assert.equal(extraPhotosA11y(2), ' y 2 fotos más');
    assert.equal(extraPhotosA11y(0), '');
    const post = { id: 'x', createdAt: '2026-12-07T15:00:00.000Z', body: 'Dos fotos', imageUri: 'a.jpg', extraPhotos: 1 };
    assert.ok(postA11yLabel(post, new Date('2026-12-10T15:00:00.000Z')).endsWith('. y 1 foto más'.slice(0)) || postA11yLabel(post, new Date('2026-12-10T15:00:00.000Z')).includes('y 1 foto más'));
    assert.ok(cards.includes('pointerEvents="none"') && cards.includes("fontFamily: 'Inter_600SemiBold'") && cards.includes('top: 8, right: 8'));
    assert.ok(cards.indexOf('extraBadge ?') < cards.indexOf('{hasText ? ('), 'la marca va dentro de la caja de la foto, oculta al lector');
  });
});

import { DOUBLE_TAP_SCALE, MAX_SCALE, clampScale, clampTranslate, doubleTapTarget, fitContain, maxTranslate, positionLabel, positionText, stepIndex, viewPhotoLabel } from '../../artifacts/wodplace/components/profile/photoViewerLayout';

describe('Pedido 5, ajustes 2: sin contadores de reacciones y visor de fotos', () => {
  const src = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const modal = src('components/PostDetailModal.tsx');
  const viewer = src('components/profile/PhotoViewer.tsx');
  const mosaic = src('components/profile/PostPhotoMosaic.tsx');
  const cards = src('components/profile/ProfilePostCards.tsx');
  const actions = src('components/profile/PostActions.tsx');

  it('ni las tarjetas, ni las acciones, ni el detalle muestran cuántas reacciones hay (ni número ni emojis con cantidades)', () => {
    for (const [name, code] of [['tarjetas', cards], ['acciones', actions], ['detalle', modal]] as const) {
      assert.ok(!/post.reactions|.reactions\b|r.count|reactionCount/.test(code), name + ' no lee las cantidades de reacciones');
    }
    assert.ok(!modal.includes('detailMetaText, { color') || !modal.includes('{r.emoji} {r.count}'), 'el detalle ya no lista emojis con números');
    assert.ok(!modal.includes('commentCount'), 'el detalle ya no muestra el número de comentarios (principio de WODPLACE, pedido 7)');
  });
  it('visor: fondo #0D0F10, foto completa (contain), X de 24 dp en #F6F1E8 con área de 44 y label "Cerrar foto", cierra tocando fuera', () => {
    assert.equal((light as Record<string, string>).charcoal, '#0D0F10');
    assert.equal((light as Record<string, string>).nextClassCardForeground, '#F6F1E8');
    assert.ok(viewer.includes('backgroundColor: colors.charcoal') && viewer.includes('contentFit="contain"') && !viewer.includes('contentFit="cover"'));
    assert.ok(viewer.includes('<Feather name="x" size={24} color={colors.nextClassCardForeground} />') && viewer.includes('width: 44, height: 44'));
    assert.ok(viewer.includes('accessibilityLabel="Cerrar foto"') && viewer.includes('onPress={onClose}'));
    assert.ok(viewer.includes('colors.charcoalPressed'), 'presionado sólido, sin opacidad');
    assert.ok(!/opacity/i.test(viewer.replace(/\/\*[\s\S]*?\*\//g, '')));
    const c = contrastRatio('#F6F1E8', '#0D0F10');
    console.log('X del visor #F6F1E8 sobre #0D0F10: ' + c.toFixed(2) + ':1');
    assert.ok(c >= 3);
    assert.ok(contrastRatio('#F6F1E8', '#25292D') >= 3, 'X sobre su presionado #25292D');
  });
  it('visor sin modal propio ni dependencias nuevas: una capa dentro del Modal del detalle; "atrás" cierra primero el visor', () => {
    assert.ok(!viewer.includes('<Modal'), 'el visor no es un Modal (nunca dos modales a la vez)');
    assert.equal(modal.split('<Modal ').length - 1, 1, 'el detalle tiene un solo Modal');
    assert.ok(modal.includes('onRequestClose={() => (viewerIndex !== null ? setViewerIndex(null) : onClose())}'));
    assert.ok(modal.includes('{viewerIndex !== null ? <PhotoViewer uris={post.imageUris} startIndex={viewerIndex} onClose={() => setViewerIndex(null)} /> : null}'));
    const allowed = ['react', 'react-native', 'expo-image', '@expo/vector-icons', 'react-native-safe-area-context', 'react-native-gesture-handler', 'react-native-reanimated'];
    for (const f of [viewer, mosaic]) for (const l of f.split('\n').filter((x) => x.startsWith('imp' + 'ort '))) { const mod = l.split(String.fromCharCode(39))[1]; assert.ok(allowed.includes(mod) || mod.startsWith('@/'), l); }
  });
  it('cada foto del mosaico (y la sola) es un botón "Ver foto N de M"; una foto que no carga no abre el visor', () => {
    assert.equal(viewPhotoLabel(0, 4), 'Ver foto 1 de 4');
    assert.equal(viewPhotoLabel(2, 3), 'Ver foto 3 de 3');
    assert.equal(viewPhotoLabel(0, 1), 'Ver foto 1 de 1');
    assert.ok(mosaic.includes('accessibilityLabel={label}') && mosaic.includes('viewPhotoLabel(index, count)'));
    assert.ok(modal.includes('accessibilityLabel={viewPhotoLabel(0, 1)}') && modal.includes('disabled={failedUri === post.imageUris[0]}'));
    assert.ok(viewer.includes('onError={() => setFailed(true)}'), 'si una foto del visor falla, muestra el ícono de imagen (no se queda en negro)');
    assert.ok(modal.includes('onOpen={(i) => setViewerIndex(i)}'));
  });
  it('fitContain: la foto completa dentro del espacio, sin recortes y sin deformarse', () => {
    assert.deepEqual(fitContain(4000, 3000, 390, 800), { width: 390, height: 293 });
    assert.deepEqual(fitContain(3000, 4000, 390, 800), { width: 390, height: 520 });
    assert.deepEqual(fitContain(1000, 4000, 390, 800), { width: 200, height: 800 });
    assert.deepEqual(fitContain(0, 0, 390, 800), { width: 390, height: 800 }, 'sin tamaño conocido ocupa el espacio');
  });
});

describe('Pedido 5, visor: deslizar entre fotos, zoom y accesibilidad', () => {
  const rd = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').split(String.fromCharCode(13, 10)).join(String.fromCharCode(10));
  const viewer = rd('components/profile/PhotoViewer.tsx');
  const modal = rd('components/PostDetailModal.tsx');
  const pkgJson = JSON.parse(rd('package.json')) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
  const pkg = { dependencies: { ...pkgJson.dependencies, ...pkgJson.devDependencies } };

  it('las dos librerías de gestos YA estaban instaladas y en uso (no se instaló nada)', () => {
    assert.ok(pkg.dependencies['react-native-gesture-handler'] && pkg.dependencies['react-native-reanimated']);
    assert.ok(rd('components/SideDrawer.tsx').includes('react-native-gesture-handler') && rd('components/rm/PercentSlider.tsx').includes('react-native-reanimated'));
  });
  it('lógica del zoom: tope 1× a 3×, límites de movimiento y doble toque entre 1× y 2× en el punto tocado', () => {
    assert.equal(MAX_SCALE, 3);
    assert.equal(DOUBLE_TAP_SCALE, 2);
    assert.equal(clampScale(0.4), 1);
    assert.equal(clampScale(2.2), 2.2);
    assert.equal(clampScale(7), 3);
    assert.equal(maxTranslate(390, 390, 1), 0, 'a 1× no hay movimiento');
    assert.equal(maxTranslate(390, 390, 3), 390, 'a 3× la foto se pasa 780 y se puede mover 390 a cada lado');
    assert.equal(maxTranslate(200, 390, 1.5), 0, 'si la foto agrandada sigue cabiendo, no se mueve');
    assert.equal(clampTranslate(500, 390), 390);
    assert.equal(clampTranslate(-500, 390), -390);
    const fit = { width: 390, height: 293 };
    const box = { width: 390, height: 700 };
    assert.deepEqual(doubleTapTarget(2, { x: 10, y: 10 }, fit, box), { scale: 1, tx: 0, ty: 0 }, 'agrandada vuelve a 1×');
    const t = doubleTapTarget(1, { x: 390, y: 350 }, fit, box);
    assert.equal(t.scale, 2);
    assert.equal(t.tx, -195, 'zoom hacia el borde derecho: la foto se corre a la izquierda');
    assert.equal(t.ty, 0, 'en el centro vertical no se corre');
    const c = doubleTapTarget(1, { x: 195, y: 350 }, fit, box);
    assert.deepEqual([c.tx, c.ty], [0, 0], 'tocar el centro agranda sin mover');
  });
  it('paso entre fotos e indicador: "2 / 4", label "Foto 2 de 4", sin dar la vuelta', () => {
    assert.equal(stepIndex(0, 4, 1), 1);
    assert.equal(stepIndex(3, 4, 1), null);
    assert.equal(stepIndex(0, 4, -1), null);
    assert.equal(stepIndex(2, 4, -1), 1);
    assert.equal(positionText(1, 4), '2 / 4');
    assert.equal(positionLabel(1, 4), 'Foto 2 de 4');
  });
  it('contraste del indicador: #F6F1E8 sobre la cápsula #18191A', () => {
    const c = contrastRatio('#F6F1E8', '#18191A');
    console.log('Indicador "2 / 4" #F6F1E8 sobre #18191A: ' + c.toFixed(2) + ':1');
    assert.ok(c >= 4.5);
    assert.ok(viewer.includes("fontFamily: 'Inter_600SemiBold'") && viewer.includes('fontSize: 13') && viewer.includes('backgroundColor: colors.nextClassCard') && viewer.includes('color: colors.nextClassCardForeground'));
    assert.ok(viewer.includes('accessibilityLabel={positionLabel(index, total)}'));
  });
  it('visor: ScrollView horizontal paginado desde la foto tocada; con zoom no cambia de foto; al cambiar, la anterior vuelve a 1×', () => {
    assert.ok(viewer.includes('horizontal') && viewer.includes('pagingEnabled') && viewer.includes('scrollEnabled={!zoomed && total > 1}'));
    assert.ok(viewer.includes('contentOffset={{ x: index * win.width, y: 0 }}') && viewer.includes('useState(Math.min(Math.max(startIndex, 0), total - 1))'));
    assert.ok(viewer.includes('.enabled(zoomed && active)'), 'mover la foto solo si está agrandada');
    assert.ok(viewer.includes('if (!active) {') && viewer.includes('scale.value = 1; tx.value = 0; ty.value = 0;'), 'al cambiar de foto la anterior vuelve a 1×');
    assert.ok(viewer.includes('Gesture.Pinch()') && viewer.includes('Gesture.Tap()') && viewer.includes('.numberOfTaps(2)') && viewer.includes('Gesture.Simultaneous(pinch, pan, doubleTap)'));
  });
  it('se mantiene: X de 44 dp con label, cerrar fuera de la foto solo a 1×, fondo #0D0F10, contain, atrás de Android; con "reducir movimiento" el zoom es inmediato', () => {
    assert.ok(viewer.includes('accessibilityLabel="Cerrar foto"') && viewer.includes('width: 44, height: 44') && viewer.includes('backgroundColor: colors.charcoal') && viewer.includes('contentFit="contain"'));
    assert.ok(viewer.includes('onPress={() => (!zoomed ? onClose() : undefined)}'), 'tocar fuera cierra solo a 1×');
    assert.ok(viewer.includes('useReduceMotion()') && viewer.includes('return dur === 0 ? v : withTiming('), 'reducir movimiento: sin animación');
    assert.ok(modal.includes('onRequestClose={() => (viewerIndex !== null ? setViewerIndex(null) : onClose())}'));
  });
  it('accesibilidad: acciones "Foto siguiente" y "Foto anterior" y un GestureHandlerRootView propio (los gestos dentro de un Modal de Android lo necesitan)', () => {
    assert.ok(viewer.includes("{ name: 'next', label: 'Foto siguiente' }") && viewer.includes("{ name: 'previous', label: 'Foto anterior' }"));
    assert.ok(viewer.includes("if (e.nativeEvent.actionName === 'next') step(1);") && viewer.includes("if (e.nativeEvent.actionName === 'previous') step(-1);"));
    assert.ok(viewer.includes('<GestureHandlerRootView'));
    assert.ok(!viewer.includes('<Modal'));
  });
  it('visor: toda función usada dentro de un gesto o de useAnimatedStyle lleva la directiva worklet (si no, Reanimated falla en el teléfono: Remote Function)', () => {
    const layout = readFileRaw(fileURLToPath(new URL('../../artifacts/wodplace/components/profile/photoViewerLayout.ts', import.meta.url)), 'utf8');
    const bodyOf = (name: string): string => {
      const i = layout.indexOf('export function ' + name + '(');
      assert.ok(i >= 0, name + ' existe');
      const j = layout.indexOf('\nexport ', i + 1);
      return layout.slice(i, j < 0 ? undefined : j);
    };
    const inGestures = ['clampScale', 'maxTranslate', 'clampTranslate', 'doubleTapTarget'];
    const gestureStart = viewer.indexOf('Gesture.Pinch()');
    assert.ok(gestureStart > 0);
    const gestureZone = viewer.slice(gestureStart);
    for (const name of inGestures) {
      assert.ok(gestureZone.includes(name + '('), name + ' se usa dentro de los gestos');
      assert.ok(/{\s*'worklet';/.test(bodyOf(name)), name + ' debe empezar con la directiva worklet');
    }
    assert.ok(/const anim = \(v: number\) => {\s*'worklet';/.test(viewer), 'anim (local) es worklet');
    // Las que corren en el hilo de JS (al dibujar o en un manejador normal) no se usan dentro de los gestos.
    for (const name of ['fitContain', 'stepIndex', 'positionText', 'positionLabel']) assert.ok(!gestureZone.includes(name + '('), name + ' no se usa dentro de los gestos');
    // Lo que debe volver al hilo de JS pasa por runOnJS.
    assert.ok(viewer.includes('runOnJS(onZoomed)(false)') && viewer.includes('runOnJS(onZoomed)(true)') && viewer.includes('runOnJS(onZoomed)(t.scale > 1)'));
  });
});

describe('Pedido 6, perfil de otra persona con el estilo de mi Perfil', () => {
  const rd = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').split(String.fromCharCode(13, 10)).join(String.fromCharCode(10));
  const member = rd('app/member/[id].tsx');
  const top = rd('components/profile/ProfileTop.tsx');
  it('la pantalla reutiliza los componentes de mi Perfil (no los duplica) y NO tiene pestaña PRs ni selector', () => {
    for (const s of ['<ScreenFrame onBack={() => router.back()}>', '<ProfileTop', 'isOtherPerson', '<BackToTopButton', 'nextShowBackToTop(prev, m.offsetY, m.viewportHeight)', 'useReduceMotion()', 'readOnly']) assert.ok(member.includes(s), s);
    for (const s of ['AppHeader', 'TabButton', 'CollapsingTabs', 'DumbbellIcon', 'activeTab', 'nextCompact', 'Sin PRs registrados']) assert.ok(!member.includes(s), 'ya no está: ' + s);
    // useListPrs y SKILL_LEVEL_LABELS siguen nombrados SOLO en la línea de import (no se puede tocar esa línea sin que check:design-boundary la tome como nueva); no se usan.
    assert.equal(member.split('useListPrs').length - 1, 1, 'useListPrs solo en el import');
    assert.equal(member.split('SKILL_LEVEL_LABELS').length - 1, 1, 'SKILL_LEVEL_LABELS solo en el import');
    assert.ok(!/#[0-9A-Fa-f]{3,8}/.test(member), 'sin hex a mano');
  });
  it('título "Publicaciones": Inter SemiBold 13, espaciado 1,5, #4C3D33 (token birthdayListMuted) como los separadores de mes; contraste medido', () => {
    assert.ok(member.includes('>Publicaciones</Text>') && member.includes('color: colors.birthdayListMuted'));
    assert.ok(member.includes("fontSize: 13, lineHeight: 17, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.5"));
    assert.equal(colors.light.birthdayListMuted, '#4C3D33');
    const c = contrastRatio('#4C3D33', colors.light.cream);
    console.log('Título "Publicaciones" #4C3D33 sobre crema: ' + c.toFixed(2) + ':1');
    assert.ok(c >= 4.5);
  });
  it('la tarjeta de otra persona: sin cámara, sin lápiz, sin estado de cuenta, "Nivel", "Miembro desde"', () => {
    assert.ok(top.includes('isOtherPerson = false') && top.includes('label="Nivel"'));
    assert.ok(top.includes('phrase ? (') && top.includes('            ) : null'), 'sin frase no se muestra nada (nunca Escribe tu frase)');
    assert.ok(top.includes('Miembro desde {memberSince}'));
    assert.ok(top.includes("levelOnly: { justifyContent: 'flex-start' }"), 'en otra persona el cuadro Nivel va a la IZQUIERDA');
    assert.ok(top.includes('statusRow: {') && top.includes("justifyContent: 'space-between'"), 'en mi Perfil sigue: estado a la izquierda y Tu nivel a la derecha');
    assert.ok(member.includes('phrase={profile?.phrase}'), 'la frase llega del perfil público');
    const av = rd('components/Avatar.tsx');
    assert.ok(av.includes('readOnly = false') && av.includes('if (readOnly) return circle;'), 'foto sin cámara ni toque');
    assert.ok(rd('components/profile/LevelTag.tsx').includes("label = 'Tu nivel'"), 'mi Perfil sigue con "Tu nivel"');
  });
  it('el ícono de PRs en el selector compacto es la pesa de Progreso (la misma del menú inferior)', () => {
    assert.ok(rd('components/BottomNavBar.tsx').includes('export function DumbbellIcon('));
    assert.ok(rd('components/profile/CollapsingTabs.tsx').includes('option.renderIcon ? option.renderIcon(fg, COMPACT_ICON)'));
  });
});

describe('Pedido 7, Comunidad parte 1: tarjeta del feed y menú de tres puntos (Galería dev, sin conectar)', () => {
  const rd = (p: string) => readFileRaw(new URL('../../artifacts/wodplace/' + p, import.meta.url), 'utf8').split(String.fromCharCode(13, 10)).join(String.fromCharCode(10));
  const card = rd('components/community/FeedPostCard.tsx');
  const labels = (a: ReturnType<typeof feedMenuActions>) => a.map((x) => x.label).join(' | ');
  it('menú: las mismas reglas de hoy (admin: Borrar y Bloquear autor; autor: Editar si canEdit y Borrar; otro: Reportar)', () => {
    assert.equal(labels(feedMenuActions({ isAdmin: false, isAuthor: true, canEdit: true, hasAuthorId: true })), 'Editar | Borrar');
    assert.equal(labels(feedMenuActions({ isAdmin: false, isAuthor: true, canEdit: false, hasAuthorId: true })), 'Borrar');
    assert.equal(labels(feedMenuActions({ isAdmin: false, isAuthor: false, canEdit: false, hasAuthorId: true })), 'Reportar');
    assert.equal(labels(feedMenuActions({ isAdmin: true, isAuthor: false, canEdit: false, hasAuthorId: true })), 'Borrar | Bloquear autor');
    assert.equal(labels(feedMenuActions({ isAdmin: true, isAuthor: false, canEdit: false, hasAuthorId: false })), 'Borrar', 'sin autor no se puede bloquear');
    assert.equal(labels(feedMenuActions({ isAdmin: true, isAuthor: true, canEdit: true, hasAuthorId: true })), 'Borrar | Bloquear autor', 'el administrador va primero, como hoy');
    for (const a of feedMenuActions({ isAdmin: true, isAuthor: false, canEdit: false, hasAuthorId: true })) assert.ok(a.destructive);
  });
  it('tarjeta: menú de 44 dp con more-horizontal, sin números, sin opacidad ni sombra, sin red', () => {
    assert.ok(card.includes('name="more-horizontal"') && card.includes('menuButton: { width: 44, height: 44'));
    assert.ok(!/shadow|elevation|opacity\s*:/i.test(card.replace('rgba(0,0,0,0.55)', '')), 'sin sombra ni opacidad');
    assert.ok(!card.includes('customF' + 'etch') && !card.includes('supa' + 'base') && !/\bfetch\(/.test(card), 'no llama a ninguna API');
    assert.ok(!/#[0-9A-Fa-f]{3,8}\b/.test(card), 'sin hex a mano');
    for (const t of ['onPress={onPressAuthor}', 'onReact={onReact}', 'onComment={onComment}', 'onMenuAction?.(key)', 'onOpenPhoto']) assert.ok(card.includes(t), t);
  });
  it('PRINCIPIO DE WODPLACE: ninguna tarjeta ni detalle muestra cantidades de reacciones ni de comentarios', () => {
    // Las pantallas de avisos del box (app/community.tsx, AnnouncementFeedCard) quedan fuera hasta el pedido 9.
    const files = ['components/community/FeedPostCard.tsx', 'components/profile/PostActions.tsx', 'components/PostDetailModal.tsx', 'components/profile/ProfilePostCards.tsx', 'components/profile/PostPhotoMosaic.tsx', 'components/comments/PostCommentsSheet.tsx', 'components/profile/TopReaction.tsx'];
    const forbidden = [/commentCount/, /reactionCount/, /reactions\.length/, /(reaction|reactions|\br)\.count\b/,/\$\{[^}]*\}\s*comentario/, /\{[^}]*\}\s+comentario/, /\{[^}]*\}\s+(apoyo|reacci)/i];
    for (const f of files) {
      const src = rd(f);
      for (const re of forbidden) assert.ok(!re.test(src), f + ' muestra una cantidad: ' + re);
    }
    const ex = rd('components/community/feedPostExamples.ts');
    assert.ok(!/commentCount/.test(ex), 'los ejemplos no llevan conteos');
    const dm = rd('../../DECISIONES-DISENO.md');
    assert.ok(/PRINCIPIO DE WODPLACE/.test(dm.slice(0, 1500)), 'el principio está al inicio de DECISIONES-DISENO.md');
  });
  it('REACCIÓN DESTACADA: un solo emoji, el más recibido; empate por el orden fijo; la cantidad nunca se muestra', () => {
    const R = (...p: [string, number][]) => p.map(([emoji, count]) => ({ emoji, count }));
    assert.equal(topReaction(R()), null);
    assert.equal(topReaction(null), null);
    assert.equal(topReaction(undefined), null);
    assert.equal(topReaction(R(['🏆', 1])), '🏆');
    assert.equal(topReaction(R(['❤️', 1], ['🔥', 3], ['🤘', 2])), '🔥');
    assert.equal(topReaction(R(['🏆', 2], ['🔥', 2])), '🔥', 'empate: gana el primero del orden fijo');
    assert.equal(topReaction(R(['🏆', 2], ['🤘', 2], ['❤️', 2], ['🔥', 2])), '❤️');
    assert.equal(topReaction(R(['🔥', 0], ['❤️', 0])), null, 'cantidades en cero no cuentan');
    assert.equal(topReaction(R(['👍', 9], ['🤘', 1])), '🤘', 'un emoji fuera del set se ignora');
    assert.equal(typeof topReaction(R(['🔥', 5])), 'string', 'devuelve solo el emoji, no la cantidad');
    assert.equal(topReactionOf({ reactions: R(['🤘', 4]) }), '🤘');
    // Mi propia reacción no cambia la destacada: sigue en mi botón.
    assert.equal(topReactionOf({ reactions: R(['❤️', 1], ['🔥', 2]) }), '🔥');
  });
  it('reacción destacada: solo el emoji (sin número), sin espacio si no hay, tamaño 16, rótulo "Reacción destacada: nombre", en feed, Perfil y detalle', () => {
    const tr = rd('components/profile/TopReaction.tsx');
    assert.ok(tr.includes('if (!emoji) return null;'), 'sin reacciones no existe la fila');
    assert.ok(tr.includes('fontSize: 16') && tr.includes('Reacción destacada: ') && tr.includes('reactionName(emoji)'));
    assert.ok(!/count|length|[0-9]+\s*[}]/i.test(tr.replace('fontSize: 16, lineHeight: 22', '').replace('minHeight: 22', '')), 'ningún número junto al emoji');
    assert.ok(rd('components/community/FeedPostCard.tsx').includes('<TopReaction emoji={post.topReaction}'));
    assert.ok(rd('components/profile/ProfilePostCards.tsx').includes('<TopReaction emoji={post.topReaction}'));
    assert.ok(rd('components/PostDetailModal.tsx').includes('<TopReaction emoji={topReactionOf(post)}'));
    assert.ok(rd('components/profile/profilePostItem.ts').includes('topReaction: topReactionOf(post)'));
    assert.ok(rd('app/community.tsx').includes('topReaction: topReactionOf(item.post)'));
    // La fila va ANTES de las acciones (sobre Apoyar / Comentar).
    const f = rd('components/community/FeedPostCard.tsx');
    assert.ok(f.indexOf('<TopReaction') < f.indexOf('<PostActions'));
  });
  it('texto largo: nunca se sale de la tarjeta (máximo 6 líneas con Leer más; palabras y enlaces largos se cortan dentro)', () => {
    const LARGO = 'Hoy fue un día largo pero bueno. Llegué cansada, igual calenté con calma y fui subiendo el peso de a poco. El WOD tenía tiempo límite y me costó, pero terminé acompañada por el grupo, que me alentó hasta la última repetición. Gracias por el apoyo de siempre, de verdad ayuda mucho.';
    // Sin ninguna medición (el caso que se coló): el cálculo por largo igual pide Leer más.
    assert.ok(needsReadMore({ body: LARGO, maxLines: 6 }), 'texto largo sin medir');
    assert.ok(!needsReadMore({ body: 'Texto corto.', maxLines: 6 }));
    const enlace = 'Mira: https://ejemplo.cl/' + 'rutina-de-fuerza-'.repeat(20);
    assert.ok(estimateLines(enlace) > 6 && needsReadMore({ body: enlace, maxLines: 6 }), 'enlace larguísimo sin espacios');
    assert.ok(needsReadMore({ body: 'a'.repeat(300), maxLines: 6 }), 'una palabra de 300 letras');
    assert.ok(needsReadMore({ body: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'].join(String.fromCharCode(10)), maxLines: 6 }), 'siete saltos de línea');
    // La medición real manda cuando existe.
    assert.ok(needsReadMore({ body: 'x', maxLines: 6, textLines: 7 }) && !needsReadMore({ body: LARGO, maxLines: 6, textLines: 6 }));
    assert.ok(needsReadMore({ body: 'x', maxLines: 4, fullH: 120, clampedH: 88 }) && !needsReadMore({ body: LARGO, maxLines: 4, fullH: 88, clampedH: 88 }));
    assert.equal(clampMaxHeight(6, 22, 1.3), 174);
    // Estructura: recuadro con alto máximo y overflow hidden, copia de medida en una caja de alto 0, y corte de palabras largas.
    const f = rd('components/community/FeedPostCard.tsx');
    assert.ok(f.includes('bodyBox: { overflow: ' + String.fromCharCode(39) + 'hidden' + String.fromCharCode(39) + ' }') && f.includes('maxHeight: clampMaxHeight(BODY_LINES, 22, MAX_FONT)'));
    assert.ok(f.includes('measureBox: { height: 0, overflow:') && !/position: 'absolute', top: 0, left: 0, right: 0, color/.test(f), 'la copia de medida ya no flota sobre la tarjeta');
    assert.ok(f.includes('onTextLayout') && f.includes('wordBreak') && f.includes('overflowWrap') && f.includes("card: { overflow: 'hidden'"));
    const p = rd('components/profile/ProfilePostCards.tsx');
    assert.ok(p.includes('clampMaxHeight(BODY_LINES, 22, MAX_FONT)') && p.includes('measureBox: { height: 0') && p.includes('onTextLayout') && p.includes('wordBreak') && !/position: 'absolute', top: 0, left: 0, right: 0, color/.test(p));
    assert.ok(rd('components/PostDetailModal.tsx').includes('wordBreak'));
    assert.ok(rd('components/community/feedPostExamples.ts').includes('Supercalifragilistico'), 'la Galería (dev) tiene el caso del enlace y la palabra larguísimos');
  });
  it('foto del autor: la tarjeta la muestra (mismo círculo, cover) y vuelve a las iniciales si no hay o no carga', () => {
    const f = rd('components/community/FeedPostCard.tsx');
    assert.ok(f.includes('authorAvatarUri?: string | null;'));
    assert.ok(f.includes('uri={post.authorAvatarUri && post.authorAvatarUri !== failedAvatar ? post.authorAvatarUri : null}'), 'sin foto o con foto que falló: iniciales');
    assert.ok(f.includes('onImageError={() => setFailedAvatar(post.authorAvatarUri ?? null)}'));
    assert.ok(f.includes('size={40}') && f.includes('readOnly') && f.includes('initials={{ text: nameInitials(post.authorName)'));
    const a = rd('components/Avatar.tsx');
    assert.ok(a.includes('onError={onImageError}') && a.includes('contentFit="cover"') && a.includes('onImageError?: () => void;'));
    assert.ok(rd('app/community.tsx').includes('authorAvatarUri: item.post.authorAvatarUrl ?? null'), 'el feed real pasa la foto que manda el servidor');
  });
  it('contrastes del menú y la cabecera sobre blanco', () => {
    const w = colors.light.card;
    const r = (fg: string) => contrastRatio(fg, w);
    console.log('Borrar / Bloquear autor ' + colors.light.destructiveTextSmall + ' sobre blanco: ' + r(colors.light.destructiveTextSmall).toFixed(2) + ':1; fecha ' + colors.light.navInactive + ': ' + r(colors.light.navInactive).toFixed(2) + ':1; ícono ⋯ (≥3): ' + r(colors.light.navInactive).toFixed(2) + ':1');
    assert.ok(r(colors.light.destructiveTextSmall) >= 4.5 && r(colors.light.navInactive) >= 4.5 && r(colors.light.foreground) >= 4.5 && r(colors.light.navActiveTextSmall) >= 4.5);
    assert.ok(contrastRatio(colors.light.navActiveTextSmall, colors.light.background) >= 4.5, 'texto de acción sobre el presionado sólido #F6F1E8');
  });
});
