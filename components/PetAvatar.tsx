import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { PawPrint } from 'lucide-react-native';
import { DemoDogAvatar, DemoDogBreed } from '@/components/DemoDogAvatar';
import { PawlyColors } from '@/constants/theme';

interface PetAvatarProps {
  avatarUri?: string;
  presetAvatar?: DemoDogBreed;
  accentColor: string;
  size?: number;
  ringWidth?: number;
  lostMode?: boolean;
}

export function PetAvatar({
  avatarUri,
  presetAvatar,
  accentColor,
  size = 56,
  ringWidth = 2.5,
  lostMode = false,
}: PetAvatarProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (lostMode) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.35, { duration: 650 }),
          withTiming(1, { duration: 650 })
        ),
        -1,
        true
      );
    } else {
      pulse.value = 1;
    }
  }, [lostMode, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const innerSize = size - ringWidth * 2;

  return (
    <View style={[styles.root, { width: size, height: size }]}>
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: ringWidth,
            borderColor: lostMode ? PawlyColors.lostBorder : accentColor,
          },
        ]}
      >
        {avatarUri ? (
          <Image
            source={{ uri: avatarUri }}
            style={{
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
            }}
            resizeMode="cover"
          />
        ) : presetAvatar ? (
          <DemoDogAvatar breed={presetAvatar} size={innerSize} />
        ) : (
          <View
            style={[
              styles.fallback,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                backgroundColor: `${accentColor}22`,
              },
            ]}
          >
            <PawPrint size={innerSize * 0.48} color={accentColor} />
          </View>
        )}
      </View>

      {lostMode && (
        <Animated.View
          style={[
            styles.lostDot,
            {
              width: Math.max(10, size * 0.22),
              height: Math.max(10, size * 0.22),
              borderRadius: Math.max(5, size * 0.11),
            },
            pulseStyle,
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: PawlyColors.surface,
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    backgroundColor: PawlyColors.lostBorder,
    borderWidth: 2,
    borderColor: PawlyColors.surface,
  },
});

export default PetAvatar;
