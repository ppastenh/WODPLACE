import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { MOSAIC_GAP, mosaicCorners, mosaicRows } from '@/components/profile/photoMosaicLayout';
import { viewPhotoLabel } from '@/components/profile/photoViewerLayout';
import { useColors } from '@/hooks/useColors';

/**
 * Mosaico de 2 a 4 fotos del detalle de una publicación (ver `photoMosaicLayout.ts`). Cada foto reserva su proporción mientras carga (fondo
 * del fallback) y, si no carga, queda ese fondo con el ícono de imagen. Cada foto es un botón "Ver foto N de M" que avisa con `onOpen` (el detalle abre
 * el visor); una foto que no carga no es tocable.
 */
export function PostPhotoMosaic({ uris, onOpen }: { uris: readonly string[]; onOpen?: (index: number) => void }) {
  const colors = useColors();
  const count = Math.min(uris.length, 4);
  const rows = mosaicRows(count);
  return (
    <View style={styles.wrap}>
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.photos.map((index) => {
            const [tl, tr, br, bl] = mosaicCorners(count, index);
            return (
              <Tile
                key={index}
                uri={uris[index]}
                aspectRatio={row.aspectRatio}
                label={viewPhotoLabel(index, count)}
                onOpen={() => onOpen?.(index)}
                radii={{ borderTopLeftRadius: tl, borderTopRightRadius: tr, borderBottomRightRadius: br, borderBottomLeftRadius: bl }}
                fallbackBackground={colors.postMediaFallback}
                fallbackIcon={colors.noticeBodyGray}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function Tile({ uri, aspectRatio, label, onOpen, radii, fallbackBackground, fallbackIcon }: { uri: string; aspectRatio: number; label: string; onOpen: () => void; radii: object; fallbackBackground: string; fallbackIcon: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={failed}
      onPress={onOpen}
      style={[styles.tile, radii, { aspectRatio, backgroundColor: fallbackBackground }]}
    >
      {failed ? (
        <View style={styles.fallback}>
          <Feather name="image" size={24} color={fallbackIcon} />
        </View>
      ) : (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} onError={() => setFailed(true)} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 16, gap: MOSAIC_GAP },
  row: { flexDirection: 'row', gap: MOSAIC_GAP },
  tile: { flex: 1, overflow: 'hidden' },
  fallback: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
