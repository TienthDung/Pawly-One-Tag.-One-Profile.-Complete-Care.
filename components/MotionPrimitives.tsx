import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { HapticKind, triggerHaptic } from '@/utils/haptics';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

interface SpringPressableProps extends PressableProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  /** Enable elastic water-droplet squash & jelly rebound physics */
  droplet?: boolean;
  /** Fire tactile haptic feedback on long press */
  hapticOnLongPress?: boolean;
  hapticKind?: HapticKind;
}

export function SpringPressable({
  children,
  style,
  scaleTo = 0.96,
  droplet = true,
  hapticOnLongPress = true,
  hapticKind = 'medium',
  delayLongPress = 280,
  onPressIn,
  onPressOut,
  onLongPress,
  ...rest
}: SpringPressableProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressableBase
      {...rest}
      delayLongPress={delayLongPress}
      onPressIn={(e) => {
        const targetScale = droplet ? Math.max(scaleTo, 0.975) : scaleTo;
        scale.value = withTiming(targetScale, {
          duration: 90,
          easing: Easing.out(Easing.cubic),
        });
        opacity.value = withTiming(0.88, {
          duration: 90,
          easing: Easing.out(Easing.cubic),
        });
        onPressIn?.(e);
      }}
      onLongPress={(e) => {
        if (hapticOnLongPress) {
          triggerHaptic(hapticKind);
        }
        onLongPress?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withTiming(1, {
          duration: 120,
          easing: Easing.out(Easing.cubic),
        });
        opacity.value = withTiming(1, {
          duration: 120,
          easing: Easing.out(Easing.cubic),
        });
        onPressOut?.(e);
      }}
      style={[
        animatedStyle,
        Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
        style,
      ]}
    >
      {children}
    </AnimatedPressableBase>
  );
}

/**
 * Water-droplet elastic button/card wrapper with jelly rebound and long-press haptic feedback.
 */
export function DropletPressable(props: Omit<SpringPressableProps, 'droplet'>) {
  return <SpringPressable {...props} droplet />;
}

interface StaggerCardProps {
  children: React.ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
}

export function StaggerCard({ children, index = 0, style }: StaggerCardProps) {
  if (Platform.OS === 'android') {
    return <View style={style}>{children}</View>;
  }
  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index * 25, 100)).duration(160)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export interface PillTabOption<T extends string> {
  key: T;
  label: string;
}

interface SlidingPillTabsProps<T extends string> {
  options: PillTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Apple HIG Segmented Pill Tabs with smooth non-bouncy slide.
 */
export function SlidingPillTabs<T extends string>({
  options,
  value,
  onChange,
  style,
}: SlidingPillTabsProps<T>) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.key === value)
  );
  const padding = 5;
  const tabWidth = containerWidth > 0 ? (containerWidth - padding * 2) / options.length : 0;

  const translateX = useSharedValue(0);

  useEffect(() => {
    if (tabWidth > 0) {
      translateX.value = withTiming(activeIndex * tabWidth, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [activeIndex, tabWidth, translateX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    width: tabWidth,
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const isDark = palette.mode === 'dark';

  return (
    <View
      style={[
        styles.pillContainer,
        {
          backgroundColor: isDark ? palette.surface : '#FFFFFF',
          borderColor: palette.border,
        },
        style,
      ]}
      onLayout={handleLayout}
    >
      {tabWidth > 0 && (
        <Animated.View
          style={[
            styles.activePill,
            PawlyShadow.card,
            { backgroundColor: PawlyColors.primary },
            pillStyle,
          ]}
        />
      )}
      {options.map((opt) => {
        const isActive = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => {
              triggerHaptic('selection');
              onChange(opt.key);
            }}
            style={[
              styles.pillTab,
              Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[
                styles.pillLabel,
                { color: palette.textSecondary },
                isActive && styles.pillLabelActive,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pillContainer: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: 5,
  },
  activePill: {
    position: 'absolute',
    left: 5,
    top: 5,
    bottom: 5,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
  },
  pillTab: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: PawlyRadius.pill,
    zIndex: 1,
  },
  pillLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: PawlyColors.textSecondary,
  },
  pillLabelActive: {
    color: PawlyColors.primaryTextOn,
  },
});
