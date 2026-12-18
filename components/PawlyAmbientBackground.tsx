import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { usePetStore } from '@/store/usePetStore';

/**
 * Nearly-white luminous backdrop with ultra-light diffused orange ambient spots
 * so pure white frosted blur-glass components float with subtle warm depth.
 */
export function PawlyAmbientBackground() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const isDark = themeMode === 'dark';

  return (
    <View
      style={[
        styles.layer,
        { backgroundColor: isDark ? '#101014' : '#FFFEFD' },
      ]}
      pointerEvents="none"
    >
      {/* Top-right soft orange glow */}
      <View
        style={[
          styles.orbTopRight,
          {
            backgroundColor: isDark
              ? 'rgba(247, 164, 100, 0.08)'
              : 'rgba(247, 164, 100, 0.14)',
          },
          Platform.OS === 'web' && ({ filter: 'blur(68px)' } as object),
        ]}
      />
      {/* Mid-left ultra-light peach-orange spot */}
      <View
        style={[
          styles.orbMidLeft,
          {
            backgroundColor: isDark
              ? 'rgba(245, 146, 69, 0.06)'
              : 'rgba(250, 201, 162, 0.18)',
          },
          Platform.OS === 'web' && ({ filter: 'blur(72px)' } as object),
        ]}
      />
      {/* Lower-right whisper-light orange glow */}
      <View
        style={[
          styles.orbBottomRight,
          {
            backgroundColor: isDark
              ? 'rgba(247, 164, 100, 0.055)'
              : 'rgba(245, 146, 69, 0.10)',
          },
          Platform.OS === 'web' && ({ filter: 'blur(76px)' } as object),
        ]}
      />
      {/* Bottom-left subtle warm wash */}
      <View
        style={[
          styles.orbBottomLeft,
          {
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.03)'
              : 'rgba(252, 219, 193, 0.16)',
          },
          Platform.OS === 'web' && ({ filter: 'blur(66px)' } as object),
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  orbTopRight: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    top: 48,
    right: -75,
  },
  orbMidLeft: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    top: '36%',
    left: -85,
  },
  orbBottomRight: {
    position: 'absolute',
    width: 270,
    height: 270,
    borderRadius: 135,
    bottom: 96,
    right: -80,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    bottom: -24,
    left: -40,
  },
});

export default PawlyAmbientBackground;
