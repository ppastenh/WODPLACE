import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useTheme } from '@/context/ThemeContext';
import { statusBarStyleFor } from '@/lib/theme';
import { useNotifications } from '@/context/NotificationsContext';
import { SPACING } from '@/constants/spacing';
import { RADIUS } from '@/constants/radius';

/**
 * CABECERA DE CARBÓN de las pantallas internas (decisión de Pía, 2026-12-07): la misma barra de Inicio (carbón #0D0F10 sólido que cubre
 * también la zona de la barra de estado, logo WODPLACE en Anton crema al centro, botones de 48 dp con presionado SÓLIDO en charcoalPressed,
 * punto de cobre claro en la campana). Menú o flecha atrás a la izquierda, campana opcional a la derecha. Mientras la pantalla está
 * enfocada los íconos de la barra de estado son claros (la barra es oscura) y al salir vuelven a los de siempre.
 * No hace consultas: el número de avisos sin leer lo lee del contexto de notificaciones, como el AppHeader.
 */
export const CHARCOAL_BAR_H = 48;
const BUTTON = 48;

interface CharcoalHeaderProps {
  onMenu?: () => void;
  menuOpen?: boolean;
  onBack?: () => void;
  showBell?: boolean;
}

function BarButton({
  icon,
  label,
  onPress,
  dot,
  expanded,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  onPress?: () => void;
  dot?: boolean;
  expanded?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.button, { backgroundColor: pressed ? colors.charcoalPressed : 'transparent' }]}
    >
      <Feather name={icon} size={24} color={colors.cream} />
      {dot ? <View style={[styles.dot, { backgroundColor: colors.charcoalAccentLight, borderColor: colors.charcoal }]} /> : null}
    </Pressable>
  );
}

export function CharcoalHeader({ onMenu, menuOpen, onBack, showBell }: CharcoalHeaderProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { unreadCount } = useNotifications();
  const { mode } = useTheme();

  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle(statusBarStyleFor(true, mode), false);
      return () => StatusBar.setStyle(statusBarStyleFor(false, mode), false);
    }, [mode]),
  );

  return (
    <View style={[styles.bar, { backgroundColor: colors.charcoal, paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.side}>
          {onBack ? (
            <BarButton icon="arrow-left" label="Volver" onPress={onBack} />
          ) : onMenu ? (
            <BarButton icon={menuOpen ? 'x' : 'menu'} label="Menú" onPress={onMenu} expanded={!!menuOpen} />
          ) : null}
        </View>
        {/* El logo va en un View con pointerEvents="none" (en Android esa propiedad se ignora en un Text). */}
        <View pointerEvents="none" style={styles.logoWrap}>
          <Text style={[styles.logo, { color: colors.cream }]} accessibilityRole="header" maxFontSizeMultiplier={1.2}>
            WODPLACE
          </Text>
        </View>
        <View style={styles.side}>
          {showBell ? (
            <BarButton
              icon="bell"
              label={unreadCount > 0 ? `Notificaciones, ${unreadCount} sin leer` : 'Notificaciones'}
              onPress={() => router.push('/notifications')}
              dot={unreadCount > 0}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { zIndex: 10 },
  row: {
    height: CHARCOAL_BAR_H,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.sm,
  },
  side: { width: BUTTON, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  logo: { textAlign: 'center', fontSize: 22, letterSpacing: 1.5, fontFamily: 'Anton_400Regular' },
  button: { width: BUTTON, height: BUTTON, borderRadius: RADIUS.full, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 9, right: 9, width: 11, height: 11, borderRadius: RADIUS.full, borderWidth: 2 },
});
