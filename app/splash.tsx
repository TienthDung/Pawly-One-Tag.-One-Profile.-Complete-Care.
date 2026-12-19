import React, { useEffect } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { PawlyLogo } from '@/components/PawlyLogo';
import { PawlyColors, PawlyLayout, PawlyTypography } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

function WatermarkPaw({
  size = 46,
  rotate = '12deg',
  style,
}: {
  size?: number;
  rotate?: string;
  style?: object;
}) {
  return (
    <View style={[{ transform: [{ rotate }] }, style]} pointerEvents="none">
      <Svg width={size} height={size * 0.88} viewBox="0 0 40 36">
        <Circle cx="10" cy="11" r="4" fill="rgba(255,255,255,0.22)" />
        <Circle cx="20" cy="7.5" r="4.2" fill="rgba(255,255,255,0.22)" />
        <Circle cx="30" cy="11" r="4" fill="rgba(255,255,255,0.22)" />
        <Ellipse cx="20" cy="23" rx="9" ry="7" fill="rgba(255,255,255,0.22)" />
      </Svg>
    </View>
  );
}

function SparkleStar({ size = 14, style }: { size?: number; style?: object }) {
  return (
    <View style={style} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
          fill="rgba(255,255,255,0.5)"
        />
      </Svg>
    </View>
  );
}

function CorgiFallbackArtwork() {
  return (
    <View style={styles.dogArtwork} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 240 240">
        <Path d="M62 96 L44 38 L94 74 Z" fill="#F59245" />
        <Path d="M178 96 L196 38 L146 74 Z" fill="#F59245" />
        <Path d="M66 88 L54 52 L86 76 Z" fill="#FDE1C9" />
        <Path d="M174 88 L186 52 L154 76 Z" fill="#FDE1C9" />
        <Ellipse cx="120" cy="126" rx="64" ry="54" fill="#F59245" />
        <Ellipse cx="120" cy="144" rx="44" ry="32" fill="#FFFBF5" />
        <Circle cx="95" cy="116" r="7" fill="#2A1F1A" />
        <Circle cx="145" cy="116" r="7" fill="#2A1F1A" />
        <Circle cx="97" cy="113.5" r="2.2" fill="#FFFFFF" />
        <Circle cx="147" cy="113.5" r="2.2" fill="#FFFFFF" />
        <Ellipse cx="120" cy="133" rx="8" ry="6" fill="#2A1F1A" />
        <Path
          d="M66 176 Q120 202 174 176"
          stroke="#E07A38"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <Circle
          cx="120"
          cy="198"
          r="13"
          fill="#FFFFFF"
          stroke="#E07A38"
          strokeWidth="3"
        />
      </Svg>
    </View>
  );
}

function getWebSplashVideoSrc(): string | undefined {
  try {
    const asset = require('@/assets/images/pawly-corgi-splash.webm');
    return typeof asset === 'string' ? asset : asset?.uri ?? asset?.default;
  } catch {
    return undefined;
  }
}

/**
 * Pawly Splash / Loading Screen:
 * - Combines Pawly-Logo.png + pawly-corgi-splash.webm (bottom-left peeking corgi)
 * - 9:16 locked aspect canvas on tablets so framing never breaks
 * - Pure React Native + Reanimated (no expo-av), tap-to-skip
 */
export default function PawlySplashScreen() {
  const isAuthenticated = usePetStore((s) => s.isAuthenticated);
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();

  const isTablet = winW >= PawlyLayout.tabletBreakpoint;
  const maxStageW = isTablet ? Math.min(winW - 64, 460) : winW;
  const maxStageH = isTablet
    ? Math.min(winH - insets.top - insets.bottom - 48, 820)
    : winH;
  const ratio = 9 / 16;
  const stageW = Math.min(maxStageW, maxStageH * ratio);
  const stageH = isTablet ? stageW / ratio : winH;

  const logoScale = useSharedValue(0.92);
  const logoOpacity = useSharedValue(0);
  const sloganOpacity = useSharedValue(0);
  const sloganY = useSharedValue(8);
  const dogY = useSharedValue(32);
  const dogOpacity = useSharedValue(0);

  const navigateNext = () => {
    if (isAuthenticated) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  useEffect(() => {
    logoOpacity.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
    logoScale.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
    sloganOpacity.value = withDelay(180, withTiming(1, { duration: 360 }));
    sloganY.value = withDelay(
      180,
      withTiming(0, { duration: 360, easing: Easing.out(Easing.cubic) })
    );
    dogOpacity.value = withDelay(140, withTiming(1, { duration: 400 }));
    dogY.value = withDelay(
      140,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) })
    );

    const timer = setTimeout(navigateNext, 2600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const sloganStyle = useAnimatedStyle(() => ({
    opacity: sloganOpacity.value,
    transform: [{ translateY: sloganY.value }],
  }));

  const dogStyle = useAnimatedStyle(() => ({
    opacity: dogOpacity.value,
    transform: [{ translateY: dogY.value }],
  }));

  const webVideoSrc = Platform.OS === 'web' ? getWebSplashVideoSrc() : undefined;

  return (
    <View style={styles.viewport}>
      <StatusBar style="light" />
      <Pressable
        onPress={navigateNext}
        accessibilityRole="button"
        accessibilityLabel="Continue to Pawly"
        style={[
          styles.stage,
          {
            width: isTablet ? stageW : '100%',
            height: isTablet ? stageH : '100%',
            borderRadius: isTablet ? 36 : 0,
          },
        ]}
      >
        <LinearGradient
          colors={['#F59245', '#F8B27A', '#FDE1C9', '#FFFFFF']}
          locations={[0, 0.38, 0.72, 1]}
          start={{ x: 0.08, y: 0 }}
          end={{ x: 0.88, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Watermark paws & sparkles */}
        <WatermarkPaw size={52} rotate="18deg" style={styles.pawTopRight} />
        <WatermarkPaw size={42} rotate="-14deg" style={styles.pawMidLeft} />
        <WatermarkPaw size={48} rotate="14deg" style={styles.pawBottomRight} />
        <SparkleStar size={14} style={styles.star1} />
        <SparkleStar size={11} style={styles.star2} />
        <SparkleStar size={16} style={styles.star3} />

        {/* Centered Pawly-Logo.png & Tagline */}
        <View
          style={[
            styles.centerBlock,
            {
              paddingTop: Math.max(insets.top, 24),
              paddingBottom: Math.max(insets.bottom, 24) + 60,
            },
          ]}
        >
          <Animated.View style={logoStyle}>
            <PawlyLogo size="lg" color="#FFFFFF" />
          </Animated.View>
          <Animated.View style={sloganStyle}>
            <Text style={styles.slogan}>Smarter care for your best friend.</Text>
          </Animated.View>
        </View>

        {/* Bottom-left peeking animated Corgi video (Web) / SVG mascot (Native) */}
        <Animated.View style={[styles.dogBottomLeft, dogStyle]} pointerEvents="none">
          {Platform.OS === 'web' && webVideoSrc ? (
            <video
              src={webVideoSrc}
              autoPlay
              loop
              muted
              playsInline
              style={{
                width: 296,
                height: 296,
                objectFit: 'contain',
                objectPosition: 'left bottom',
                display: 'block',
                backgroundColor: 'transparent',
                pointerEvents: 'none',
                clipPath: 'inset(0% 3% 0% 0%)',
              }}
            />
          ) : (
            <CorgiFallbackArtwork />
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    overflow: 'hidden',
    position: 'relative',
  },
  centerBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 8,
  },
  slogan: {
    ...PawlyTypography.callout,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
  pawTopRight: {
    position: 'absolute',
    top: 84,
    right: 26,
  },
  pawMidLeft: {
    position: 'absolute',
    bottom: 225,
    left: 24,
  },
  pawBottomRight: {
    position: 'absolute',
    bottom: 62,
    right: 26,
  },
  star1: {
    position: 'absolute',
    top: 150,
    left: 42,
  },
  star2: {
    position: 'absolute',
    top: 220,
    right: 54,
  },
  star3: {
    position: 'absolute',
    bottom: 136,
    right: 92,
  },
  dogBottomLeft: {
    position: 'absolute',
    left: -20,
    bottom: -44,
    width: 296,
    height: 296,
    overflow: 'hidden',
  },
  dogArtwork: {
    width: 248,
    height: 248,
    marginLeft: 10,
    marginTop: 18,
  },
});
