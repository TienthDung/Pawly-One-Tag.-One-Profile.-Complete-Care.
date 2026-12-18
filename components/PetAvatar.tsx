import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  Bone,
  Cat,
  Crown,
  Dog,
  Heart,
  PawPrint,
  Sparkles,
  Star,
} from 'lucide-react-native';
import { DemoDogAvatar, DemoDogBreed } from '@/components/DemoDogAvatar';
import { PawlyColors } from '@/constants/theme';

export type PetAvatarIconKey =
  | 'paw'
  | 'dog'
  | 'cat'
  | 'bone'
  | 'heart'
  | 'sparkles'
  | 'star'
  | 'crown';

export const PET_AVATAR_ICONS: { key: PetAvatarIconKey; label: string }[] = [
  { key: 'paw', label: 'Paw' },
  { key: 'dog', label: 'Dog' },
  { key: 'cat', label: 'Cat' },
  { key: 'bone', label: 'Bone' },
  { key: 'heart', label: 'Heart' },
  { key: 'sparkles', label: 'Spark' },
  { key: 'star', label: 'Star' },
  { key: 'crown', label: 'Crown' },
];

export const PET_COLOR_PALETTE: string[] = [
  '#F7A464',
  '#F59245',
  '#E56B6F',
  '#EC4899',
  '#8B5CF6',
  '#6366F1',
  '#3B82F6',
  '#1D9A8B',
  '#2B8A3E',
  '#1E1D20',
];

export function PetBadgeIcon({
  name = 'paw',
  size = 22,
  color = PawlyColors.primary,
}: {
  name?: PetAvatarIconKey;
  size?: number;
  color?: string;
}) {
  switch (name) {
    case 'dog':
      return <Dog size={size} color={color} strokeWidth={2} />;
    case 'cat':
      return <Cat size={size} color={color} strokeWidth={2} />;
    case 'bone':
      return <Bone size={size} color={color} strokeWidth={2} />;
    case 'heart':
      return <Heart size={size} color={color} strokeWidth={2} />;
    case 'sparkles':
      return <Sparkles size={size} color={color} strokeWidth={2} />;
    case 'star':
      return <Star size={size} color={color} strokeWidth={2} />;
    case 'crown':
      return <Crown size={size} color={color} strokeWidth={2} />;
    case 'paw':
    default:
      return <PawPrint size={size} color={color} strokeWidth={2} />;
  }
}

interface PetAvatarProps {
  avatarUri?: string;
  presetAvatar?: DemoDogBreed;
  avatarIcon?: PetAvatarIconKey;
  accentColor: string;
  iconColor?: string;
  size?: number;
  ringWidth?: number;
  lostMode?: boolean;
}

export function PetAvatar({
  avatarUri,
  presetAvatar,
  avatarIcon,
  accentColor,
  iconColor,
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
  const resolvedTint =
    iconColor ?? (accentColor === '#FFFFFF' ? PawlyColors.primaryPressed : accentColor);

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
        ) : avatarIcon ? (
          <View
            style={[
              styles.fallback,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                backgroundColor: `${resolvedTint}22`,
              },
            ]}
          >
            <PetBadgeIcon
              name={avatarIcon}
              size={innerSize * 0.48}
              color={resolvedTint}
            />
          </View>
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
                backgroundColor: `${resolvedTint}22`,
              },
            ]}
          >
            <PawPrint size={innerSize * 0.48} color={resolvedTint} />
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
