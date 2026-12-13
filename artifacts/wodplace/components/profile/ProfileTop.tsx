import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LevelTag } from '@/components/profile/LevelTag';
import { accountStatusLabel, profileTopPalette } from '@/components/profile/profileColors';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { useColors } from '@/hooks/useColors';
import { RADIUS } from '@/constants/radius';

/**
 * Parte de arriba de Perfil (foto, nombre, frase, estado de la cuenta y nivel): tarjeta de grafito tipo Inicio (opción B, elegida por Pía
 * el 2026-12-08). Solo dibuja: la foto llega ya armada (con su subida) y el toque de la frase es un callback, así que no cambia cómo se
 * sube la foto ni cómo se edita la frase. No lleva botón de agendar: Agenda ya está en el menú inferior.
 */
interface ProfileTopProps {
  avatar: React.ReactNode;
  name: string;
  phrase: string | null | undefined;
  /** Solo mi Perfil: estado de la cuenta. Con `isOtherPerson` no se dibuja. */
  status?: string | null | undefined;
  /** Sin nivel (p. ej. mientras carga) no se dibuja el cuadro de nivel. */
  rank: string | null | undefined;
  /** Solo mi Perfil: toque de la frase. */
  onEditPhrase?: () => void;
  /**
   * Falso (por defecto) = mi Perfil. Verdadero = perfil de otra persona: frase solo de lectura (sin lápiz; si no hay, no se muestra nada), "Miembro desde …"
   * en texto secundario, cuadro "Nivel" (no "Tu nivel") y SIN estado de la cuenta.
   */
  isOtherPerson?: boolean;
  memberSince?: string | null;
}

export function ProfileTop({ avatar, name, phrase, status, rank, onEditPhrase, isOtherPerson = false, memberSince }: ProfileTopProps) {
  const other = isOtherPerson;
  const colors = useColors();
  const a = useAgendaColors();
  const p = profileTopPalette(colors);
  const account = accountStatusLabel(status);

  return (
    <View style={[styles.card, { backgroundColor: p.surface, borderColor: a.cardBorder }]}>
      <View style={styles.row}>
        {avatar}
        <View style={styles.info}>
          <Text style={[styles.name, { color: p.text }]} numberOfLines={2}>
            {name}
          </Text>
          {other ? (
            phrase ? (
              <Text style={[styles.phrase, { color: p.textMuted }]} numberOfLines={2}>
                {`"${phrase}"`}
              </Text>
            ) : null
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={phrase ? `Editar frase: ${phrase}` : 'Escribir tu frase'}
              onPress={onEditPhrase}
              hitSlop={6}
              style={({ pressed }) => [styles.phraseRow, { backgroundColor: pressed ? a.cardPressed : 'transparent' }]}
            >
              <Text style={[styles.phrase, !phrase && styles.phraseEmpty, { color: p.textMuted }]} numberOfLines={2}>
                {phrase ? `"${phrase}"` : 'Escribe tu frase'}
              </Text>
              <Feather name="edit-2" size={12} color={p.textMuted} />
            </Pressable>
          )}
          {other && memberSince ? <Text style={[styles.memberSince, { color: p.textMuted }]}>Miembro desde {memberSince}</Text> : null}
        </View>
      </View>

      {other ? (
        rank ? (
          <View style={[styles.statusRow, styles.levelOnly]}>
            <LevelTag rank={rank} background={p.tagBackground} label="Nivel" />
          </View>
        ) : null
      ) : (
        <View style={styles.statusRow}>
          <View style={styles.status} accessible accessibilityLabel={account.label}>
            <View pointerEvents="none" style={[styles.dot, { backgroundColor: account.active ? p.dotActive : p.dotInactive }]} />
            <Text style={[styles.statusText, { color: p.text }]}>{account.label}</Text>
          </View>
          <LevelTag rank={rank} background={p.tagBackground} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8, borderRadius: RADIUS.xl, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  phraseRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: 8, paddingVertical: 2, paddingRight: 6 },
  phrase: { flexShrink: 1, fontSize: 13, fontFamily: 'Inter_400Regular', fontStyle: 'italic' },
  phraseEmpty: { fontStyle: 'normal' },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 8, columnGap: 12 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  levelOnly: { justifyContent: 'flex-start' },
  memberSince: { fontSize: 12, lineHeight: 16, fontFamily: "Inter_400Regular" },
  statusText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
