import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PawlyColors } from '@/constants/theme';

interface PawlySwitchProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  activeColor?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
}

const TRACK_W = 50;
const TRACK_H = 30;
const KNOB_SIZE = 24;
const KNOB_PAD = 3;
const MAX_X = TRACK_W - KNOB_SIZE - KNOB_PAD * 2; // 20

/**
 * Apple HIG Switch Control (>= 44pt touch area, smooth withTiming thumb glide).
 */
export function PawlySwitch({
  value,
  onValueChange,
  activeColor = PawlyColors.primary,
  accessibilityLabel,
  disabled = false,
}: PawlySwitchProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const progress = useSharedValue(value ? 1 : 0);
  const pressScaleX = useSharedValue(1);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      progress.value = withTiming(value ? 1 : 0, { duration: 10 });
    } else {
      progress.value = withTiming(value ? 1 : 0, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [value, reducedMotion, progress]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [PawlyColors.neutral30, activeColor]
    ),
  }));

  const knobStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: progress.value * MAX_X },
      { scaleX: pressScaleX.value },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      onPressIn={() => {
        if (!reducedMotion) {
          pressScaleX.value = withTiming(1.16, { duration: 120 });
        }
      }}
      onPressOut={() => {
        if (!reducedMotion) {
          pressScaleX.value = withTiming(1, {
            duration: 140,
            easing: Easing.out(Easing.cubic),
          });
        }
      }}
      style={[styles.hitWrap, disabled && { opacity: 0.5 }]}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitWrap: {
    paddingVertical: 2,
  },
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    padding: KNOB_PAD,
    justifyContent: 'center',
  },
  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1E1D20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2,
  },
});

export default PawlySwitch;
