import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import type { UpcomingBirthday } from '@workspace/api-client-react';
import {
  BANDERIN_DATA,
  BANDERIN_VIEWBOX,
  DESTELLOS_DATA,
  DESTELLOS_VIEWBOX,
  GLOBOS_DATA,
  GLOBOS_VIEWBOX,
  TORTA_BANDERIN_DATA,
  TORTA_BANDERIN_VIEWBOX,
} from '@/components/home/birthdayV3ArtData';
import {
  AVATAR_RING,
  AVATAR_SIZE,
  AVATAR_TEXT_SIZE,
  BALLOONS_OFFSET,
  BALLOONS_OPACITY,
  BALLOONS_SIZE,
  BALLOONS_TONE,
  DATE_SIZE,
  DATE_SPACING,
  FLAG_ICON_OFFSET,
  FLAG_ICON_SIZE,
  FLAG_LEFT,
  FLAG_SIZE,
  FLAG_TOP,
  HEAD_MIN_HEIGHT,
  HEAD_SUBTITLE_GAP,
  HEAD_SUBTITLE_LINE,
  HEAD_SUBTITLE_SIZE,
  HEAD_TEXT_LEFT,
  HEAD_TEXT_RIGHT,
  HEAD_TEXT_TOP,
  HEAD_TITLE_LINE,
  HEAD_TITLE_SIZE,
  LIST_BORDER_WIDTH,
  LIST_PADDING_BOTTOM,
  LIST_RADIUS,
  LIST_SUBTITLE,
  LIST_TITLE,
  NAME_SIZE,
  OWN_BORDER_ALPHA,
  OWN_BORDER_WIDTH,
  OWN_ICON_BOX,
  OWN_ICON_BOX_BORDER,
  OWN_ICON_BOX_RADIUS,
  OWN_ICON_SIZE,
  OWN_MIN_HEIGHT,
  OWN_PADDING,
  OWN_RADIUS,
  OWN_SUBTITLE_LINE,
  OWN_SUBTITLE_SIZE,
  OWN_TITLE_LINE,
  OWN_TITLE_SIZE,
  ROW_GAP,
  ROW_MIN_HEIGHT,
  ROW_PADDING_H,
  SEPARATOR_LEFT,
  SEPARATOR_RIGHT,
  SEPARATOR_WIDTH,
  SPARKLES_OFFSET,
  SPARKLES_SIZE,
  TODAY_GAP,
  TODAY_HEIGHT,
  TODAY_ICON_SIZE,
  TODAY_PADDING_H,
  TODAY_RADIUS,
  TODAY_TEXT_SIZE,
  V3_TOKENS as T,
  birthdayRowA11yLabel,
  dayLabelOf,
  fullNameOf,
  hexWithAlpha,
  initialsOf,
} from '@/components/home/birthdayV3Spec';
import { NOTICE_BODY_COLOR } from '@/components/ui/noticeBannerSpec';
import { useColors } from '@/hooks/useColors';

/**
 * CUMPLEAÑOS V3 (pedidos 54 a 57), en el estilo de Inicio de claro fijo. Conectados a Inicio real (pedido 59; HomeView) con las mismas condiciones y datos de antes, y también en "Estados de Inicio (dev)" → "Ver avisos" y "Todos los avisos". Reemplazan a BirthdayCardsNew.tsx, que se retiró.
 * Mismos datos de siempre (nombre y día/mes; nunca edad ni año; los menores llegan del servidor solo con su primer nombre). Sin botones y sin sombras. El avatar usa iniciales: UpcomingBirthday no trae foto.
 * Todos los dibujos (globos, banderín, torta del banderín y destellos) son decorativos: no los lee el lector de pantalla y van dentro de un contenedor con pointerEvents="none".
 */

/** Globos decorativos de FONDO (104 x 78 dp, opacidad pareja BALLOONS_OPACITY, detrás del texto), copiados a datos desde el diseño propio (birthdayV3ArtData.ts). */
function Balloons() {
  const d = GLOBOS_DATA;
  const gradId = d.gradient.id;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.balloons}>
      <Svg width={BALLOONS_SIZE.w} height={BALLOONS_SIZE.h} viewBox={`0 0 ${GLOBOS_VIEWBOX.w} ${GLOBOS_VIEWBOX.h}`}>
        <Defs>
          <RadialGradient id={gradId} cx={d.gradient.cx} cy={d.gradient.cy} r={d.gradient.r}>
            {d.gradient.stops.map((s, i) => (
              <Stop key={s.offset} offset={s.offset} stopColor={BALLOONS_TONE.stops[i]} />
            ))}
          </RadialGradient>
        </Defs>
        <G opacity={BALLOONS_OPACITY}>
        <G fill="none" stroke={d.threads.stroke} strokeOpacity={d.threads.strokeOpacity} strokeWidth={d.threads.strokeWidth} strokeLinecap="round">
          {d.threads.paths.map((p) => (
            <Path key={p} d={p} />
          ))}
        </G>
        <G fill={`url(#${gradId})`}>
          {d.balloons.map((b) => (
            <React.Fragment key={b.knot}>
              <Ellipse cx={b.ellipse.cx} cy={b.ellipse.cy} rx={b.ellipse.rx} ry={b.ellipse.ry} />
              <Path d={b.knot} />
            </React.Fragment>
          ))}
        </G>
        <G fill={d.shines.fill} fillOpacity={BALLOONS_TONE.shineOpacity}>
          {d.shines.items.map((s) => (
            <Ellipse key={`${s.cx}-${s.cy}`} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} transform={`rotate(${s.rot} ${s.cx} ${s.cy})`} />
          ))}
        </G>
        <G fill={d.sparkles.fill} fillOpacity={d.sparkles.fillOpacity}>
          {d.sparkles.circles.map((c) => (
            <Circle key={`${c.cx}-${c.cy}`} cx={c.cx} cy={c.cy} r={c.r} />
          ))}
          <Path d={d.sparkles.star} />
        </G>
        </G>
      </Svg>
    </View>
  );
}

/** Tarjeta de celebración del cumpleaños propio: grafito #18191A con borde cobre al 40 % (no es un botón). */
export function OwnBirthdayCardV3({ name }: { name: string }) {
  const colors = useColors();
  const c = colors as unknown as Record<string, string>;
  const title = `¡Feliz cumpleaños, ${fullNameOf(name)}!`;
  const subtitle = 'Que tengas un gran entrenamiento hoy';
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${title} ${subtitle}`}
      style={[styles.ownCard, { backgroundColor: c[T.ownBackground], borderColor: hexWithAlpha(c[T.ownBorder]!, OWN_BORDER_ALPHA) }]}
    >
      <Balloons />
      <View style={[styles.ownIconBox, { borderColor: c[T.ownIconBorder] }]} importantForAccessibility="no-hide-descendants">
        <Feather name="gift" size={OWN_ICON_SIZE} color={c[T.ownIcon]} />
      </View>
      <View style={styles.ownTextCol} importantForAccessibility="no-hide-descendants">
        <Text style={[styles.ownTitle, { color: c[T.ownTitle] }]} maxFontSizeMultiplier={1.3}>
          {title}
        </Text>
        <Text style={[styles.ownSubtitle, { color: NOTICE_BODY_COLOR }]} maxFontSizeMultiplier={1.3}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

/** Banderín decorativo (40 x 56 dp, corte en V abajo, degradado vertical) con la torta crema de 26 x 30 dp dentro, copiados a datos desde el diseño propio. Toca el borde superior de la tarjeta. */
function Flag() {
  const d = BANDERIN_DATA;
  const t = TORTA_BANDERIN_DATA;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.flag}>
      <Svg width={FLAG_SIZE.w} height={FLAG_SIZE.h} viewBox={`0 0 ${BANDERIN_VIEWBOX.w} ${BANDERIN_VIEWBOX.h}`}>
        <Defs>
          <LinearGradient id={d.gradient.id} x1={d.gradient.x1} y1={d.gradient.y1} x2={d.gradient.x2} y2={d.gradient.y2}>
            {d.gradient.stops.map((s) => (
              <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </LinearGradient>
        </Defs>
        <Path d={d.path} fill={`url(#${d.gradient.id})`} />
      </Svg>
      <Svg width={FLAG_ICON_SIZE.w} height={FLAG_ICON_SIZE.h} viewBox={`0 0 ${TORTA_BANDERIN_VIEWBOX.w} ${TORTA_BANDERIN_VIEWBOX.h}`} style={styles.flagIcon}>
        <G fill="none" stroke={t.stroke} strokeWidth={t.strokeWidth} strokeLinecap="round" strokeLinejoin="round">
          {t.lines.map((p) => (
            <Path key={p} d={p} />
          ))}
        </G>
        <G fill={t.sparkleFill}>
          {t.sparkles.map((p) => (
            <Path key={p} d={p} />
          ))}
        </G>
      </Svg>
    </View>
  );
}

/** Cuatro destellos de 4 puntas (#B98250 al 45 %) arriba a la derecha, DETRÁS del texto. */
function Sparkles() {
  const d = DESTELLOS_DATA;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.sparkles}>
      <Svg width={SPARKLES_SIZE.w} height={SPARKLES_SIZE.h} viewBox={`0 0 ${DESTELLOS_VIEWBOX.w} ${DESTELLOS_VIEWBOX.h}`}>
        <G fill={d.fill} fillOpacity={d.fillOpacity}>
          {d.paths.map((p) => (
            <Path key={p} d={p} />
          ))}
        </G>
      </Svg>
    </View>
  );
}

/** Sección "Próximos cumpleaños": tarjeta durazno con banderín, encabezado y filas (sin botones). Los nombres se muestran completos; el separador va solo ENTRE filas. */
export function UpcomingBirthdaysSectionV3({ birthdays }: { birthdays: UpcomingBirthday[] }) {
  const colors = useColors();
  const c = colors as unknown as Record<string, string>;
  return (
    <View style={[styles.list, { backgroundColor: c[T.listBackground], borderColor: c[T.listBorder] }]}>
      <Sparkles />
      <Flag />
      <View style={styles.head}>
        <Text style={[styles.headTitle, { color: c[T.headTitle] }]} maxFontSizeMultiplier={1.3}>
          {LIST_TITLE}
        </Text>
        <Text style={[styles.headSubtitle, { color: c[T.headSubtitle] }]} maxFontSizeMultiplier={1.3}>
          {LIST_SUBTITLE}
        </Text>
      </View>
      {birthdays.map((birthday, i) => {
        const isToday = birthday.daysUntil === 0;
        return (
          <React.Fragment key={`${birthday.name}-${birthday.month}-${birthday.day}`}>
            {i > 0 ? <View style={[styles.separator, { backgroundColor: c[T.separator] }]} importantForAccessibility="no-hide-descendants" /> : null}
            <View accessible accessibilityRole="text" accessibilityLabel={birthdayRowA11yLabel(birthday)} style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: c[T.avatarBackground], borderColor: c[T.avatarRing] }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Text style={[styles.avatarText, { color: c[T.avatarText] }]} maxFontSizeMultiplier={1.3}>
                  {initialsOf(birthday.name)}
                </Text>
              </View>
              <Text style={[styles.name, { color: c[T.name] }]} numberOfLines={1} ellipsizeMode="tail" maxFontSizeMultiplier={1.3}>
                {birthday.name}
              </Text>
              {isToday ? (
                <View style={[styles.todayChip, { backgroundColor: c[T.todayBackground] }]}>
                  <Feather name="calendar" size={TODAY_ICON_SIZE} color={c[T.todayContent]} />
                  <Text style={[styles.todayText, { color: c[T.todayContent] }]} maxFontSizeMultiplier={1.3}>
                    Hoy
                  </Text>
                </View>
              ) : (
                <Text style={[styles.date, { color: c[T.date] }]} maxFontSizeMultiplier={1.3}>
                  {dayLabelOf(birthday.month, birthday.day)}
                </Text>
              )}
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ownCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: OWN_RADIUS, padding: OWN_PADDING, minHeight: OWN_MIN_HEIGHT, borderWidth: OWN_BORDER_WIDTH, overflow: 'hidden' },
  balloons: { position: 'absolute', right: BALLOONS_OFFSET.right, top: BALLOONS_OFFSET.top, width: BALLOONS_SIZE.w, height: BALLOONS_SIZE.h },
  ownIconBox: { width: OWN_ICON_BOX, height: OWN_ICON_BOX, borderRadius: OWN_ICON_BOX_RADIUS, borderWidth: OWN_ICON_BOX_BORDER, alignItems: 'center', justifyContent: 'center' },
  ownTextCol: { flex: 1, gap: 2 },
  ownTitle: { fontSize: OWN_TITLE_SIZE, lineHeight: OWN_TITLE_LINE, fontFamily: 'Inter_700Bold' },
  ownSubtitle: { fontSize: OWN_SUBTITLE_SIZE, lineHeight: OWN_SUBTITLE_LINE, fontFamily: 'Inter_400Regular' },

  list: { borderRadius: LIST_RADIUS, borderWidth: LIST_BORDER_WIDTH, overflow: 'hidden', paddingBottom: LIST_PADDING_BOTTOM },
  flag: { position: 'absolute', left: FLAG_LEFT, top: FLAG_TOP, width: FLAG_SIZE.w, height: FLAG_SIZE.h },
  flagIcon: { position: 'absolute', left: FLAG_ICON_OFFSET.left, top: FLAG_ICON_OFFSET.top },
  sparkles: { position: 'absolute', right: SPARKLES_OFFSET.right, top: SPARKLES_OFFSET.top, width: SPARKLES_SIZE.w, height: SPARKLES_SIZE.h },
  head: { minHeight: HEAD_MIN_HEIGHT, paddingTop: HEAD_TEXT_TOP, paddingLeft: HEAD_TEXT_LEFT, paddingRight: HEAD_TEXT_RIGHT },
  headTitle: { fontSize: HEAD_TITLE_SIZE, lineHeight: HEAD_TITLE_LINE, fontFamily: 'Inter_700Bold' },
  headSubtitle: { marginTop: HEAD_SUBTITLE_GAP, fontSize: HEAD_SUBTITLE_SIZE, lineHeight: HEAD_SUBTITLE_LINE, fontFamily: 'Inter_400Regular' },
  row: { flexDirection: 'row', alignItems: 'center', gap: ROW_GAP, minHeight: ROW_MIN_HEIGHT, paddingHorizontal: ROW_PADDING_H },
  separator: { height: SEPARATOR_WIDTH, marginLeft: SEPARATOR_LEFT, marginRight: SEPARATOR_RIGHT },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, borderWidth: AVATAR_RING, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: AVATAR_TEXT_SIZE, fontFamily: 'Inter_600SemiBold' },
  name: { flex: 1, minWidth: 0, fontSize: NAME_SIZE, fontFamily: 'Inter_600SemiBold' },
  date: { fontSize: DATE_SIZE, letterSpacing: DATE_SPACING, fontFamily: 'Inter_500Medium' },
  todayChip: { flexDirection: 'row', alignItems: 'center', gap: TODAY_GAP, height: TODAY_HEIGHT, borderRadius: TODAY_RADIUS, paddingHorizontal: TODAY_PADDING_H },
  todayText: { fontSize: TODAY_TEXT_SIZE, fontFamily: 'Inter_600SemiBold' },
});
