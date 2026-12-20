import { PawlyLogo } from '@/components/PawlyLogo';
import { PawlyColors, PawlyLayout, PawlyTypography } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

const SMOOTH_EASE = Easing.bezier(0.16, 1, 0.3, 1);

const PAW_SCATTER: {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  size: number;
  rotate: string;
  opacity: number;
}[] = [
  { top: 44, left: 24, size: 34, rotate: '-22deg', opacity: 0.16 },
  { top: 68, right: 26, size: 52, rotate: '18deg', opacity: 0.2 },
  { top: 132, left: 108, size: 24, rotate: '12deg', opacity: 0.12 },
  { top: 158, right: 98, size: 30, rotate: '-14deg', opacity: 0.14 },
  { top: 214, left: 16, size: 42, rotate: '28deg', opacity: 0.18 },
  { top: 248, right: 18, size: 36, rotate: '-26deg', opacity: 0.16 },
  { top: 324, left: 54, size: 26, rotate: '-10deg', opacity: 0.12 },
  { top: 338, right: 48, size: 28, rotate: '24deg', opacity: 0.13 },
  { bottom: 265, left: 24, size: 44, rotate: '-16deg', opacity: 0.18 },
  { bottom: 245, right: 28, size: 46, rotate: '14deg', opacity: 0.17 },
  { bottom: 185, left: 144, size: 24, rotate: '22deg', opacity: 0.12 },
  { bottom: 145, right: 90, size: 32, rotate: '-18deg', opacity: 0.15 },
  { bottom: 72, right: 22, size: 52, rotate: '16deg', opacity: 0.2 },
  { bottom: 32, right: 120, size: 28, rotate: '-24deg', opacity: 0.13 },
];

function WatermarkPaw({
  size = 46,
  rotate = '12deg',
  opacity = 0.2,
  style,
}: {
  size?: number;
  rotate?: string;
  opacity?: number;
  style?: object;
}) {
  const fill = `rgba(255,255,255,${opacity})`;
  return (
    <View style={[{ transform: [{ rotate }] }, style]} pointerEvents="none">
      <Svg width={size} height={size * 0.88} viewBox="0 0 40 36">
        <Circle cx="10" cy="11" r="4" fill={fill} />
        <Circle cx="20" cy="7.5" r="4.2" fill={fill} />
        <Circle cx="30" cy="11" r="4" fill={fill} />
        <Ellipse cx="20" cy="23" rx="9" ry="7" fill={fill} />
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
          fill="rgba(255,255,255,0.48)"
        />
      </Svg>
    </View>
  );
}

function CorgiFallbackArtwork() {
  return (
    <View style={styles.dogArtwork} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 240 240">
        <Path d="M62 96 L44 38 L94 74 Z" fill="#D97224" />
        <Path d="M178 96 L196 38 L146 74 Z" fill="#D97224" />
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
          stroke="#C25E17"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        <Circle
          cx="120"
          cy="198"
          r="13"
          fill="#FFFFFF"
          stroke="#C25E17"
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
 * Full-Orange Pawly Splash / Loading Screen:
 * - Full warm Pawly orange gradient scattered with dog & cat paw prints
 * - Keeps logo centered and steady here so Login performs one single crisp
 *   shrink-and-slide transition (no double jump)
 */
export default function PawlySplashScreen() {
  const isAuthenticated = usePetStore((s) => s.isAuthenticated);
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  const navigatedRef = useRef(false);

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
  const dogY = useSharedValue(28);
  const dogOpacity = useSharedValue(0);

  const navigateNext = () => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    if (isAuthenticated) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(auth)/login');
    }
  };

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 420, easing: SMOOTH_EASE });
    logoScale.value = withTiming(1, { duration: 420, easing: SMOOTH_EASE });
    sloganOpacity.value = withDelay(180, withTiming(1, { duration: 360 }));
    sloganY.value = withDelay(180, withTiming(0, { duration: 360, easing: SMOOTH_EASE }));
    dogOpacity.value = withDelay(140, withTiming(1, { duration: 400 }));
    dogY.value = withDelay(140, withTiming(0, { duration: 400, easing: SMOOTH_EASE }));

    const fadeDogTimer = setTimeout(() => {
      dogOpacity.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) });
    }, 1720);

    const navTimer = setTimeout(navigateNext, 1980);
    return () => {
      clearTimeout(fadeDogTimer);
      clearTimeout(navTimer);
    };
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
          colors={['#E67C32', '#F59245', '#F8A463']}
          locations={[0, 0.48, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Rich scattering of dog & cat paw prints */}
        {PAW_SCATTER.map((paw, idx) => (
          <WatermarkPaw
            key={idx}
            size={paw.size}
            rotate={paw.rotate}
            opacity={paw.opacity}
            style={{
              position: 'absolute',
              top: paw.top,
              bottom: paw.bottom,
              left: paw.left,
              right: paw.right,
            }}
          />
        ))}
        <SparkleStar size={14} style={styles.star1} />
        <SparkleStar size={11} style={styles.star2} />
        <SparkleStar size={16} style={styles.star3} />
        <SparkleStar size={12} style={styles.star4} />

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
          <Animated.View style={[styles.logoCluster, logoStyle]}>
            <PawlyLogo size="lg" color="#FFFFFF" />
            <Animated.View style={sloganStyle}>
              <Text style={styles.slogan}>Smarter care for your best friend.</Text>
            </Animated.View>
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
  },
  logoCluster: {
    alignItems: 'center',
    gap: 8,
  },
  slogan: {
    ...PawlyTypography.callout,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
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
  star4: {
    position: 'absolute',
    bottom: 290,
    left: 112,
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
