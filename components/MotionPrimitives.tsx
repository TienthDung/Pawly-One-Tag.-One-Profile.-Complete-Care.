/* Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 */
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
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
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
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: scaleX.value }, { scaleY: scaleY.value }],
  }));

  return (
    <AnimatedPressableBase
      {...rest}
      delayLongPress={delayLongPress}
      onPressIn={(e) => {
        if (droplet) {
          // Volume-conserving liquid droplet squash (wider X, flatter Y)
          scaleX.value = withSpring(1 + (1 - scaleTo) * 0.72, {
            damping: 14,
            stiffness: 340,
          });
          scaleY.value = withSpring(scaleTo - 0.015, {
            damping: 14,
            stiffness: 340,
          });
        } else {
          scaleX.value = withSpring(scaleTo, { damping: 18, stiffness: 320 });
          scaleY.value = withSpring(scaleTo, { damping: 18, stiffness: 320 });
        }
        onPressIn?.(e);
      }}
      onLongPress={(e) => {
        if (hapticOnLongPress) {
          triggerHaptic(hapticKind);
          // Juicy droplet swell pulse on long-press haptic cue
          scaleX.value = withSequence(
            withSpring(1.045, { damping: 10, stiffness: 360 }),
            withSpring(0.98, { damping: 12, stiffness: 280 })
          );
          scaleY.value = withSequence(
            withSpring(1.045, { damping: 10, stiffness: 360 }),
            withSpring(0.98, { damping: 12, stiffness: 280 })
          );
        }
        onLongPress?.(e);
      }}
      onPressOut={(e) => {
        if (droplet) {
          // Elastic water-droplet jelly rebound
          scaleX.value = withSpring(1, { damping: 9.5, stiffness: 310, mass: 0.72 });
          scaleY.value = withSpring(1, { damping: 9.5, stiffness: 310, mass: 0.72 });
        } else {
          scaleX.value = withSpring(1, { damping: 16, stiffness: 280 });
          scaleY.value = withSpring(1, { damping: 16, stiffness: 280 });
        }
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
  return (
    <Animated.View
      entering={FadeInDown.delay(index * 45).duration(340).springify().damping(18)}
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
 * Ported from Lucian UX/UI Prompt #039 (Sliding pill tabs)
 * Spring-animated pill stretches and glides to the active segment.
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
      translateX.value = withSpring(activeIndex * tabWidth, {
        damping: 18,
        stiffness: 220,
        mass: 0.85,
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
          backgroundColor: isDark
            ? 'rgba(30, 30, 38, 0.76)'
            : 'rgba(255, 255, 255, 0.82)',
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(255, 255, 255, 0.92)',
        },
        Platform.OS === 'web' &&
          ({
            WebkitBackdropFilter: 'blur(18px) saturate(165%)',
            backdropFilter: 'blur(18px) saturate(165%)',
            boxShadow: isDark
              ? '0px 8px 20px rgba(0, 0, 0, 0.32), inset 0px 1px 0px rgba(255, 255, 255, 0.1)'
              : '0px 6px 18px rgba(30, 29, 32, 0.06), inset 0px 1px 0px rgba(255, 255, 255, 0.9)',
          } as object),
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
