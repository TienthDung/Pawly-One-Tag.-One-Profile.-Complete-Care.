import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { getPawlyPalette, PawlyRadius, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export type GlassVariant = 'card' | 'pill' | 'onOrange' | 'sheet';

interface GlassSurfaceProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  bordered?: boolean;
  /** Kept for API compatibility with screens migrating in Clusters 2–4 */
  intensity?: number;
}

/**
 * Apple HIG Material-Aware Surface Wrapper.
 * - Content layer (`card`, `pill`, `sheet`): crisp opaque semantic surface (never blur glass).
 * - Overlay on brand orange (`onOrange`): clean translucent white pill without shadow bleed.
 */
export function GlassSurface({
  children,
  variant = 'card',
  borderRadius,
  style,
  contentStyle,
  bordered = false,
}: GlassSurfaceProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const resolvedRadius =
    borderRadius ??
    (variant === 'pill'
      ? PawlyRadius.pill
      : variant === 'sheet'
      ? PawlyRadius.sheet
      : PawlyRadius.card);

  const backgroundColor =
    variant === 'onOrange'
      ? 'rgba(255, 255, 255, 0.22)'
      : palette.surface;

  const borderColor =
    variant === 'onOrange'
      ? 'rgba(255, 255, 255, 0.42)'
      : palette.border;

  const shadowStyle =
    variant === 'onOrange'
      ? undefined
      : variant === 'sheet'
      ? PawlyShadow.floating
      : PawlyShadow.card;

  return (
    <View
      style={[
        styles.shell,
        shadowStyle,
        {
          borderRadius: resolvedRadius,
          backgroundColor,
          borderColor,
          borderWidth: bordered ? StyleSheet.hairlineWidth : 0,
        },
        style,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    overflow: 'hidden',
  },
});

export default GlassSurface;
