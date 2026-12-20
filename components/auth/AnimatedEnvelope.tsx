import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

/**
 * Animated 3D-styled vector envelope for Email OTP Verification:
 * - Gentle floating/hovering loop
 * - Open flap with rising verification letter & orange-gold checkmark badge
 * - Subtle wind motion trails and twinkling sparkle stars
 */
export function AnimatedEnvelope() {
  const floatY = useSharedValue(0);
  const letterY = useSharedValue(16);
  const letterOpacity = useSharedValue(0);
  const sparkle1 = useSharedValue(0.4);
  const sparkle2 = useSharedValue(0.9);
  const trailShift = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-7, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    letterOpacity.value = withDelay(120, withTiming(1, { duration: 360 }));
    letterY.value = withDelay(
      120,
      withTiming(0, { duration: 480, easing: Easing.bezier(0.16, 1, 0.3, 1) })
    );

    sparkle1.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 950, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: 950, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    sparkle2.value = withRepeat(
      withSequence(
        withTiming(0.35, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    trailShift.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [floatY, letterY, letterOpacity, sparkle1, sparkle2, trailShift]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const letterStyle = useAnimatedStyle(() => ({
    opacity: letterOpacity.value,
    transform: [{ translateY: letterY.value }],
  }));

  const sparkleLeftStyle = useAnimatedStyle(() => ({
    opacity: sparkle1.value,
    transform: [{ scale: 0.8 + sparkle1.value * 0.28 }],
  }));

  const sparkleRightStyle = useAnimatedStyle(() => ({
    opacity: sparkle2.value,
    transform: [{ scale: 0.8 + sparkle2.value * 0.28 }],
  }));

  const trailsStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: trailShift.value }],
  }));

  return (
    <View style={styles.root} pointerEvents="none">
      {/* Warm soft halo */}
      <View style={styles.halo} />

      {/* Motion wind trails */}
      <Animated.View style={[styles.trailsWrap, trailsStyle]}>
        <Svg width={44} height={32} viewBox="0 0 44 32">
          <Path
            d="M4 10 Q16 8 28 12"
            stroke="rgba(255, 122, 47, 0.32)"
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M10 19 Q22 18 36 22"
            stroke="rgba(255, 160, 102, 0.28)"
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M2 25 Q12 26 22 28"
            stroke="rgba(255, 122, 47, 0.2)"
            strokeWidth={1.8}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>

      {/* Twinkling Sparkles */}
      <Animated.View style={[styles.sparkleTopLeft, sparkleLeftStyle]}>
        <Svg width={16} height={16} viewBox="0 0 24 24">
          <Path
            d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
            fill="#FFB36B"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.sparkleTopRight, sparkleRightStyle]}>
        <Svg width={18} height={18} viewBox="0 0 24 24">
          <Path
            d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
            fill="#FF7A2F"
          />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.sparkleBottomRight, sparkleLeftStyle]}>
        <Svg width={11} height={11} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={8} fill="#FFD09B" />
        </Svg>
      </Animated.View>

      {/* Floating Envelope Assembly */}
      <Animated.View style={[styles.envelopeWrap, containerStyle]}>
        {/* Back open flap + pocket */}
        <Svg width={132} height={106} viewBox="0 0 132 106">
          <Defs>
            <SvgLinearGradient id="flapGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#FFE1C4" />
              <Stop offset="100%" stopColor="#FFC08A" />
            </SvgLinearGradient>
            <SvgLinearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFF7F0" />
              <Stop offset="100%" stopColor="#FFEAD8" />
            </SvgLinearGradient>
          </Defs>

          {/* Open top flap behind letter */}
          <Path
            d="M16 42 L62 12 Q66 9 70 12 L116 42 Z"
            fill="url(#flapGrad)"
          />
          <Rect x={16} y={40} width={100} height={58} rx={12} fill="#F9D2B0" />
        </Svg>

        {/* Rising Verification Letter Card with Orange Checkmark */}
        <Animated.View style={[styles.letterCardPos, letterStyle]}>
          <Svg width={78} height={66} viewBox="0 0 78 66">
            <Rect
              x={2}
              y={2}
              width={74}
              height={62}
              rx={10}
              fill="#FFFFFF"
              stroke="#FFD8B8"
              strokeWidth={1.5}
            />
            {/* Checkmark Badge */}
            <Circle cx={39} cy={22} r={11.5} fill="#FF9A4D" />
            <Path
              d="M34 22.5 L37.5 26 L44.5 18.5"
              stroke="#FFFFFF"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {/* Subtle letter lines */}
            <Rect x={18} y={39} width={42} height={4} rx={2} fill="#FFE2C8" />
            <Rect x={24} y={47} width={30} height={4} rx={2} fill="#FFF0E3" />
          </Svg>
        </Animated.View>

        {/* Front Envelope Pocket */}
        <View style={styles.frontPocketPos}>
          <Svg width={132} height={64} viewBox="0 0 132 64">
            <Defs>
              <SvgLinearGradient id="frontGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#FFFFFF" />
                <Stop offset="100%" stopColor="#FFE6D0" />
              </SvgLinearGradient>
            </Defs>
            <Path
              d="M16 4 L66 36 L116 4 L116 50 Q116 60 106 60 L26 60 Q16 60 16 50 Z"
              fill="url(#frontGrad)"
              stroke="#F7C79E"
              strokeWidth={1.4}
            />
            <Path
              d="M18 56 L50 28 M114 56 L82 28"
              stroke="rgba(245, 146, 69, 0.25)"
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          </Svg>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: 190,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    position: 'relative',
  },
  halo: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255, 160, 102, 0.16)',
  },
  trailsWrap: {
    position: 'absolute',
    left: 4,
    bottom: 12,
  },
  sparkleTopLeft: {
    position: 'absolute',
    left: 16,
    top: 12,
  },
  sparkleTopRight: {
    position: 'absolute',
    right: 16,
    top: 8,
  },
  sparkleBottomRight: {
    position: 'absolute',
    right: 12,
    bottom: 18,
  },
  envelopeWrap: {
    width: 132,
    height: 106,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  letterCardPos: {
    position: 'absolute',
    top: 14,
  },
  frontPocketPos: {
    position: 'absolute',
    bottom: 4,
  },
});

export default AnimatedEnvelope;
