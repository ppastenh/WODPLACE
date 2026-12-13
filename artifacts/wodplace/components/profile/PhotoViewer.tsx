import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clampScale, clampTranslate, doubleTapTarget, fitContain, maxTranslate, positionLabel, positionText, stepIndex } from '@/components/profile/photoViewerLayout';
import { useReduceMotion } from '@/components/profile/useReduceMotion';
import { useColors } from '@/hooks/useColors';

/**
 * Visor de fotos a pantalla completa: fondo #0D0F10, foto COMPLETA (contain). Con varias fotos se desliza a los lados (empieza en la tocada) y
 * abajo al centro dice "2 / 4". Pellizcar agranda (hasta 3×) y, agrandada, se mueve; dos toques rápidos alternan 1× / 2× en el punto tocado.
 * Agrandada, deslizar mueve la foto (no cambia de foto); a 1× se puede pasar a la siguiente; al cambiar de foto la anterior vuelve a 1×.
 * Se cierra con la X (44 dp, "Cerrar foto") o tocando fuera de la foto (solo a 1×). Con "reducir movimiento" el zoom es inmediato. Acciones
 * accesibles "Foto siguiente" / "Foto anterior". NO es un Modal: es una capa dentro del Modal del detalle (nunca dos modales a la vez); por eso
 * lleva su propio `GestureHandlerRootView` (los gestos no funcionan dentro de un Modal en Android sin él).
 */
export function PhotoViewer({ uris, startIndex, onClose }: { uris: readonly string[]; startIndex: number; onClose: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const total = uris.length;
  const [index, setIndex] = useState(Math.min(Math.max(startIndex, 0), total - 1));
  const [zoomed, setZoomed] = useState(false);
  const scroller = useRef<ScrollView>(null);
  const reduce = useReduceMotion();

  const goTo = useCallback(
    (i: number) => {
      setIndex(i);
      setZoomed(false);
      scroller.current?.scrollTo({ x: i * win.width, animated: !reduce });
    },
    [win.width, reduce],
  );
  const step = (dir: 1 | -1) => {
    const n = stepIndex(index, total, dir);
    if (n !== null) goTo(n);
  };
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / win.width);
    if (i !== index && i >= 0 && i < total) {
      setIndex(i);
      setZoomed(false);
    }
  };
  const bottom = insets.bottom + 16;

  return (
    <GestureHandlerRootView style={[StyleSheet.absoluteFill, styles.root, { backgroundColor: colors.charcoal }]}>
      <View
        style={styles.fill}
        accessible={total > 1}
        accessibilityViewIsModal
        accessibilityLabel={total > 1 ? positionLabel(index, total) : undefined}
        accessibilityActions={total > 1 ? [{ name: 'next', label: 'Foto siguiente' }, { name: 'previous', label: 'Foto anterior' }] : undefined}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'next') step(1);
          if (e.nativeEvent.actionName === 'previous') step(-1);
        }}
      >
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed && total > 1}
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: index * win.width, y: 0 }}
          onScroll={onEnd}
          scrollEventThrottle={16}
          onMomentumScrollEnd={onEnd}
          onLayout={() => scroller.current?.scrollTo({ x: index * win.width, animated: false })}
          style={styles.fill}
        >
          {uris.map((uri, i) => (
            <ZoomablePhoto
              key={uri + i}
              uri={uri}
              width={win.width}
              height={win.height}
              insetTop={insets.top}
              insetBottom={insets.bottom}
              active={i === index}
              reduce={reduce}
              zoomed={zoomed}
              onZoomed={setZoomed}
              onClose={onClose}
            />
          ))}
        </ScrollView>
      </View>
      {total > 1 ? (
        <View pointerEvents="none" style={[styles.indicatorWrap, { bottom }]}>
          <View accessible accessibilityLabel={positionLabel(index, total)} style={[styles.indicator, { backgroundColor: colors.nextClassCard }]}>
            <Text maxFontSizeMultiplier={1.3} style={[styles.indicatorText, { color: colors.nextClassCardForeground }]}>{positionText(index, total)}</Text>
          </View>
        </View>
      ) : null}
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Cerrar foto"
        style={({ pressed }) => [styles.close, { top: insets.top + 8, backgroundColor: pressed ? colors.charcoalPressed : 'transparent' }]}
      >
        <Feather name="x" size={24} color={colors.nextClassCardForeground} />
      </Pressable>
    </GestureHandlerRootView>
  );
}

function ZoomablePhoto({
  uri, width, height, insetTop, insetBottom, active, reduce, zoomed, onZoomed, onClose,
}: {
  uri: string; width: number; height: number; insetTop: number; insetBottom: number; active: boolean; reduce: boolean; zoomed: boolean; onZoomed: (z: boolean) => void; onClose: () => void;
}) {
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const colors = useColors();
  const areaH = height - insetTop - insetBottom;
  const fitted = fitContain(natural?.w ?? 0, natural?.h ?? 0, width, areaH);
  const scale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedScale = useSharedValue(1);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);
  const dur = reduce ? 0 : 200;
  const anim = (v: number) => {
    'worklet';
    return dur === 0 ? v : withTiming(v, { duration: dur, easing: Easing.out(Easing.cubic) });
  };

  // Al cambiar de foto, la que queda atrás vuelve a 1× (inmediato: ya no se ve).
  useEffect(() => {
    if (!active) {
      scale.value = 1; tx.value = 0; ty.value = 0; savedScale.value = 1; savedTx.value = 0; savedTy.value = 0;
    }
  }, [active, scale, tx, ty, savedScale, savedTx, savedTy]);

  const fw = fitted.width;
  const fh = fitted.height;
  const pinch = Gesture.Pinch()
    .onStart(() => {
      savedScale.value = scale.value;
    })
    .onUpdate((e) => {
      scale.value = clampScale(savedScale.value * e.scale);
      tx.value = clampTranslate(tx.value, maxTranslate(fw, width, scale.value));
      ty.value = clampTranslate(ty.value, maxTranslate(fh, areaH, scale.value));
    })
    .onEnd(() => {
      if (scale.value < 1.05) {
        scale.value = anim(1); tx.value = anim(0); ty.value = anim(0);
        runOnJS(onZoomed)(false);
      } else {
        runOnJS(onZoomed)(true);
      }
    });
  const pan = Gesture.Pan()
    .enabled(zoomed && active)
    .minPointers(1)
    .onStart(() => {
      savedTx.value = tx.value; savedTy.value = ty.value;
    })
    .onUpdate((e) => {
      tx.value = clampTranslate(savedTx.value + e.translationX, maxTranslate(fw, width, scale.value));
      ty.value = clampTranslate(savedTy.value + e.translationY, maxTranslate(fh, areaH, scale.value));
    });
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(250)
    .onEnd((e, success) => {
      if (!success) return;
      const t = doubleTapTarget(scale.value, { x: e.x + (width - fw) / 2, y: e.y + (areaH - fh) / 2 }, { width: fw, height: fh }, { width, height: areaH });
      scale.value = anim(t.scale); tx.value = anim(t.tx); ty.value = anim(t.ty);
      runOnJS(onZoomed)(t.scale > 1);
    });
  const gesture = Gesture.Simultaneous(pinch, pan, doubleTap);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }] }));

  return (
    <View style={{ width, height }}>
      {/* Tocar fuera de la foto cierra (solo a 1×); la foto misma no cierra. */}
      <Pressable style={[StyleSheet.absoluteFill, styles.center, { paddingTop: insetTop, paddingBottom: insetBottom }]} onPress={() => (!zoomed ? onClose() : undefined)} accessible={false}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[natural ? { width: fw, height: fh } : { width, height: areaH }, style]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} accessible={false}>
            {failed ? (
              <View style={styles.center}>
                <Feather name="image" size={32} color={colors.noticeBodyGray} />
              </View>
            ) : (
              <Image
                source={{ uri }}
                style={StyleSheet.absoluteFill}
                contentFit="contain"
                onLoad={(e) => setNatural({ w: e.source.width, h: e.source.height })}
                onError={() => setFailed(true)}
              />
            )}
            </Pressable>
          </Animated.View>
        </GestureDetector>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { zIndex: 10, elevation: 10 },
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  close: { position: 'absolute', right: 8, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  indicatorWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  indicator: { borderRadius: 999, paddingVertical: 4, paddingHorizontal: 12 },
  indicatorText: { fontSize: 13, lineHeight: 18, fontFamily: 'Inter_600SemiBold' },
});
