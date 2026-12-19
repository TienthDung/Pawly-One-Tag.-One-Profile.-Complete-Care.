import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getPawlyPalette } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

/**
 * Apple HIG Clean Semantic Grouped Background.
 * Replaces decorative web CSS blur spots with iOS systemGroupedBackground.
 */
export function PawlyAmbientBackground() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View
      style={[styles.layer, { backgroundColor: palette.background }]}
      pointerEvents="none"
    />
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});

export default PawlyAmbientBackground;
