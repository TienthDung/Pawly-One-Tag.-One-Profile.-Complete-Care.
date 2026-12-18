import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ResizeMode, Video } from 'expo-av';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PawlyLogo } from '@/components/PawlyLogo';
import { usePetStore } from '@/store/usePetStore';

function WatermarkPaw({ size = 46, rotate = '12deg', style }: { size?: number; rotate?: string; style?: object }) {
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
          fill="rgba(255,255,255,0.48)"
        />
      </Svg>
    </View>
  );
}

export default function PawlySplashScreen() {
  const isAuthenticated = usePetStore((s) => s.isAuthenticated);

  const logoScale = useSharedValue(0.86);
  const logoOpacity = useSharedValue(0);
  const sloganOpacity = useSharedValue(0);
  const sloganY = useSharedValue(10);
  const dogY = useSharedValue(48);
  const dogOpacity = useSharedValue(0);

  const navigateNext = () => {
    if (isAuthenticated) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(auth)/welcome');
    }
  };

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) });
    logoScale.value = withSpring(1, { damping: 14, stiffness: 150 });
    sloganOpacity.value = withDelay(220, withTiming(1, { duration: 420 }));
    sloganY.value = withDelay(220, withSpring(0, { damping: 16, stiffness: 160 }));
    dogOpacity.value = withDelay(180, withTiming(1, { duration: 450 }));
    dogY.value = withDelay(180, withSpring(0, { damping: 15, stiffness: 140 }));

    const timer = setTimeout(navigateNext, 2800);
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

  return (
    <Pressable style={styles.root} onPress={navigateNext}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#F59245', '#F8B27A', '#FDE1C9', '#FFFFFF']}
        locations={[0, 0.44, 0.78, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={styles.gradient}
      >
        {/* Subtle decorative paw prints & sparkles */}
        <WatermarkPaw size={54} rotate="18deg" style={styles.pawTopRight} />
        <WatermarkPaw size={42} rotate="-16deg" style={styles.pawBottomLeft} />
        <WatermarkPaw size={48} rotate="14deg" style={styles.pawBottomRight} />

        <View style={[styles.dot, { top: '14%', left: '63%' }]} />
        <View style={[styles.dot, { top: '24%', right: '10%' }]} />
        <SparkleStar size={14} style={{ position: 'absolute', bottom: '28%', left: '34%' }} />
        <SparkleStar size={16} style={{ position: 'absolute', bottom: '18%', left: '50%' }} />
        <View style={[styles.dot, { bottom: '14%', left: '53%' }]} />

        {/* Centered Pawly Wordmark & Slogan */}
        <View style={styles.centerBlock}>
          <Animated.View style={[styles.logoShadow, logoStyle]}>
            <PawlyLogo size="lg" color="#FFFFFF" />
          </Animated.View>
          <Animated.View style={sloganStyle}>
            <Text style={styles.slogan}>Smarter care for your best friend.</Text>
          </Animated.View>
        </View>

        {/* Bottom-left Peeking Animated Corgi from Video (Alpha WebM) */}
        <Animated.View style={[styles.dogContainer, dogStyle]} pointerEvents="none">
          {Platform.OS === 'web' ? (
            React.createElement('video', {
              src: require('@/assets/images/pawly-corgi-splash.webm'),
              autoPlay: true,
              loop: true,
              muted: true,
              playsInline: true,
              style: {
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                backgroundColor: 'transparent',
                pointerEvents: 'none',
                // Trim only the thin dark artifact along the outermost right edge of the WebM frame
                clipPath: 'inset(0% 3% 0% 0%)',
              },
            })
          ) : (
            <Video
              source={require('@/assets/images/pawly-corgi-splash.webm')}
              shouldPlay
              isLooping
              isMuted
              resizeMode={ResizeMode.CONTAIN}
              style={styles.dogVideo}
            />
          )}
        </Animated.View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  centerBlock: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 90,
    paddingHorizontal: 24,
  },
  logoShadow: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        filter: 'drop-shadow(0px 6px 16px rgba(180, 92, 34, 0.16))',
      } as object,
      default: {},
    }),
  },
  slogan: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.15,
    marginTop: 4,
  },
  pawTopRight: {
    position: 'absolute',
    top: '13%',
    right: '11%',
  },
  pawBottomLeft: {
    position: 'absolute',
    bottom: '32%',
    left: '14%',
  },
  pawBottomRight: {
    position: 'absolute',
    bottom: '8%',
    right: '36%',
  },
  dot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dogContainer: {
    position: 'absolute',
    left: -20,
    bottom: -44,
    width: 296,
    height: 296,
    overflow: 'hidden',
  },
  dogVideo: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
});
