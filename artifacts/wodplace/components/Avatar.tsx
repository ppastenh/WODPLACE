import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { FONT_SIZE } from '@/constants/typography';

interface AvatarProps {
  uri: string | null;
  size?: number;
  onChange: (uri: string) => void;
  /** Colores de la cámara (círculo, ícono y borde). Sin esto se ve como siempre; Perfil los pasa en cobre. */
  cameraColors?: { background: string; icon: string; border: string };
  /** Sin foto: si llegan `initials` se dibujan en vez de "Foto" (Perfil). `colors` pinta el círculo y las letras; sin él, los de siempre. */
  initials?: { text: string; background: string; color: string };
  /** Tamaño de la insignia de la cámara (por defecto 26). Es solo dibujo: el toque es todo el círculo de la foto (≥ 44 dp). */
  cameraSize?: number;
  /** Perfil de OTRA persona: solo se ve (foto o iniciales), sin cámara y sin ningún toque. */
  readOnly?: boolean;
  /** Si la foto no carga, avisa (quien lo usa puede mostrar las iniciales). Sin esto no cambia nada. */
  onImageError?: () => void;
}

export function Avatar({ uri, size = 88, onChange, cameraColors, initials, cameraSize = 26, readOnly = false, onImageError }: AvatarProps) {
  const colors = useColors();

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permiso necesario',
        'Activa el acceso a tus fotos para cambiar tu imagen de perfil.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      onChange(result.assets[0].uri);
    }
  };

  const circle = (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: !uri && initials?.text ? initials.background : colors.muted,
        },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          contentFit="cover"
          onError={onImageError}
        />
      ) : initials?.text ? (
        <Text
          maxFontSizeMultiplier={1.3}
          accessible={false}
          style={{ color: initials.color, fontFamily: 'Inter_600SemiBold', fontSize: Math.round(size * 0.34), marginRight: Math.round(size * 0.06), marginBottom: Math.round(size * 0.08) }}
        >
          {initials.text}
        </Text>
      ) : (
        <Text style={[styles.placeholder, { color: colors.mutedForeground }]}>Foto</Text>
      )}
    </View>
  );
  // Sin cámara ni toque: solo la foto o las iniciales.
  if (readOnly) return circle;

  return (
    <Pressable
      onPress={pickImage}
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.95 : 1 }] }]}
    >
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: !uri && initials?.text ? initials.background : colors.muted,
          },
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            contentFit="cover"
          />
        ) : initials?.text ? (
          <Text
            maxFontSizeMultiplier={1.3}
            accessible={false}
            style={{ color: initials.color, fontFamily: 'Inter_600SemiBold', fontSize: Math.round(size * 0.34), marginRight: Math.round(size * 0.06), marginBottom: Math.round(size * 0.08) }}
          >
            {initials.text}
          </Text>
        ) : (
          <Text style={[styles.placeholder, { color: colors.mutedForeground }]}>Foto</Text>
        )}
      </View>
      <View
        pointerEvents="none"
        style={[styles.badge, { width: cameraSize, height: cameraSize, borderRadius: cameraSize / 2, right: cameraSize < 26 ? -4 : -2, bottom: cameraSize < 26 ? -4 : -2, backgroundColor: cameraColors?.background ?? colors.primary, borderColor: cameraColors?.border ?? colors.background }]}
      >
        <Feather name="camera" size={Math.round(cameraSize * 0.5)} color={cameraColors?.icon ?? colors.primaryForeground} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  placeholder: {
    fontFamily: 'Inter_500Medium',
    // Fase 1 (tokens): fontSize calza exacto (FONT_SIZE.base). El
    // borderRadius:13 de abajo no calza con ningún token -- ver la
    // propuesta de Fase 2 antes de moverlo.
    fontSize: FONT_SIZE.base,
  },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
});
