/* Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 */
import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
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
  withSpring,
} from 'react-native-reanimated';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

interface SpringPressableProps extends PressableProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
}

export function SpringPressable({
  children,
  style,
  scaleTo = 0.96,
  onPressIn,
  onPressOut,
  ...rest
}: SpringPressableProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressableBase
      {...rest}
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, { damping: 18, stiffness: 320 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, { damping: 16, stiffness: 280 });
        onPressOut?.(e);
      }}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressableBase>
  );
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

  return (
    <View
      style={[
        styles.pillContainer,
        { backgroundColor: palette.surface, borderColor: palette.border },
        style,
      ]}
      onLayout={handleLayout}
    >
      {tabWidth > 0 && (
        <Animated.View
          style={[
            styles.activePill,
            PawlyShadow.card,
            { backgroundColor: palette.mode === 'dark' ? PawlyColors.primary : PawlyColors.textPrimary },
            pillStyle,
          ]}
        />
      )}
      {options.map((opt) => {
        const isActive = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={styles.pillTab}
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
    backgroundColor: PawlyColors.textPrimary,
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
