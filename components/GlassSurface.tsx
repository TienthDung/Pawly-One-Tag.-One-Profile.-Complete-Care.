import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export type GlassVariant = 'card' | 'pill' | 'onOrange' | 'sheet';

interface GlassSurfaceProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  intensity?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  borderRadius?: number;
  bordered?: boolean;
}

/**
 * Frosted Blur Glass Surface supporting both Native (expo-blur BlurView)
 * and Web (CSS backdrop-filter blur + saturate + specular edge highlight).
 */
export function GlassSurface({
  children,
  variant = 'card',
  intensity,
  style,
  contentStyle,
  borderRadius,
  bordered = true,
}: GlassSurfaceProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';

  const resolvedRadius =
    borderRadius ??
    (variant === 'pill'
      ? PawlyRadius.pill
      : variant === 'onOrange'
      ? 21
      : variant === 'sheet'
      ? 28
      : 20);

  const blurPx =
    variant === 'onOrange'
      ? 16
      : variant === 'sheet'
      ? 26
      : variant === 'pill'
      ? 18
      : 20;

  const nativeIntensity =
    intensity ??
    (variant === 'onOrange'
      ? 36
      : variant === 'sheet'
      ? 72
      : variant === 'pill'
      ? 52
      : 58);

  const webGlassStyle: object =
    variant === 'onOrange'
      ? {
          backgroundImage:
            'linear-gradient(135deg, rgba(255, 255, 255, 0.36), rgba(255, 255, 255, 0.14))',
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.56)',
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(165%)`,
          backdropFilter: `blur(${blurPx}px) saturate(165%)`,
          boxShadow:
            '0px 8px 20px rgba(120, 48, 8, 0.16), inset 0px 1px 0px rgba(255, 255, 255, 0.65)',
        }
      : variant === 'sheet'
      ? {
          backgroundImage: isDark
            ? 'linear-gradient(160deg, rgba(32, 32, 40, 0.86), rgba(22, 22, 28, 0.92))'
            : 'linear-gradient(160deg, rgba(255, 255, 255, 0.88), rgba(255, 255, 255, 0.76))',
          borderTopWidth: 1,
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(255, 255, 255, 0.95)',
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(185%)`,
          backdropFilter: `blur(${blurPx}px) saturate(185%)`,
          boxShadow: isDark
            ? '0px -12px 32px rgba(0, 0, 0, 0.45), inset 0px 1px 0px rgba(255, 255, 255, 0.12)'
            : '0px -10px 30px rgba(30, 29, 32, 0.08), inset 0px 1px 0px rgba(255, 255, 255, 0.95)',
        }
      : variant === 'pill'
      ? {
          backgroundImage: isDark
            ? 'linear-gradient(135deg, rgba(34, 34, 42, 0.78), rgba(24, 24, 30, 0.72))'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.82), rgba(255, 255, 255, 0.66))',
          borderWidth: 1,
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(255, 255, 255, 0.92)',
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(180%)`,
          backdropFilter: `blur(${blurPx}px) saturate(180%)`,
          boxShadow: isDark
            ? '0px 8px 22px rgba(0, 0, 0, 0.34), inset 0px 1px 0px rgba(255, 255, 255, 0.12)'
            : '0px 6px 20px rgba(30, 29, 32, 0.06), inset 0px 1px 0px rgba(255, 255, 255, 0.95)',
        }
      : {
          backgroundImage: isDark
            ? 'linear-gradient(155deg, rgba(32, 32, 40, 0.80), rgba(26, 26, 33, 0.72))'
            : 'linear-gradient(155deg, rgba(255, 255, 255, 0.78), rgba(255, 255, 255, 0.62))',
          borderWidth: 1,
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.13)'
            : 'rgba(255, 255, 255, 0.92)',
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(185%)`,
          backdropFilter: `blur(${blurPx}px) saturate(185%)`,
          boxShadow: isDark
            ? '0px 10px 26px rgba(0, 0, 0, 0.36), inset 0px 1px 0px rgba(255, 255, 255, 0.1)'
            : '0px 8px 24px rgba(30, 29, 32, 0.06), inset 0px 1px 0px rgba(255, 255, 255, 0.95)',
        };

  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          {
            borderRadius: resolvedRadius,
            overflow: 'hidden',
          },
          webGlassStyle,
          !bordered && { borderWidth: 0 },
          style,
          contentStyle,
        ]}
      >
        {children}
      </View>
    );
  }

  const nativeTint =
    variant === 'onOrange'
      ? 'light'
      : isDark
      ? 'dark'
      : 'light';

  const nativeOverlayBg =
    variant === 'onOrange'
      ? 'rgba(255, 255, 255, 0.18)'
      : isDark
      ? 'rgba(23, 23, 28, 0.62)'
      : 'rgba(255, 255, 255, 0.62)';

  const nativeBorderColor =
    variant === 'onOrange'
      ? 'rgba(255, 255, 255, 0.52)'
      : isDark
      ? 'rgba(255, 255, 255, 0.14)'
      : 'rgba(255, 255, 255, 0.88)';

  return (
    <View
      style={[
        styles.nativeShell,
        PawlyShadow.card,
        {
          borderRadius: resolvedRadius,
          borderColor: nativeBorderColor,
          borderWidth: bordered ? 1 : 0,
        },
        style,
      ]}
    >
      <BlurView
        intensity={nativeIntensity}
        tint={nativeTint}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: nativeOverlayBg },
        ]}
        pointerEvents="none"
      />
      {/* Top specular highlight line */}
      <View
        style={[
          styles.specularEdge,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.12)'
              : 'rgba(255,255,255,0.75)',
          },
        ]}
        pointerEvents="none"
      />
      <View style={contentStyle}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeShell: {
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  specularEdge: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1,
    borderRadius: 1,
  },
});

export default GlassSurface;
