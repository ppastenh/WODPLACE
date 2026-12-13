import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

/** Aviso breve (se va solo a los 3 s): fondo grafito #18191A, texto crema #F6F1E8 (15,65:1). Sin opacidad. No toma toques. */
export const BRIEF_NOTICE_MS = 3000;

export function BriefNotice({ message, onDone }: { message: string | null; onDone: () => void }) {
  const colors = useColors();
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, BRIEF_NOTICE_MS);
    return () => clearTimeout(t);
  }, [message, onDone]);
  if (!message) return null;
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View accessibilityLiveRegion="polite" style={[styles.box, { backgroundColor: colors.nextClassCard }]}>
        <Text maxFontSizeMultiplier={1.3} style={[styles.text, { color: colors.nextClassCardForeground }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20, bottom: 24, alignItems: 'center' },
  box: { borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16 },
  text: { fontSize: 14, lineHeight: 20, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
});
