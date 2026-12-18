/* Lucian UX/UI Prompt #041 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#041 */
import React, { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  CalendarHeart,
  HeartPulse,
  Home,
  ShieldAlert,
  UserRound,
} from 'lucide-react-native';
import { PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_CONFIG: Record<string, { label: string; Icon: typeof Home }> = {
  home: { label: 'Today', Icon: Home },
  health: { label: 'Health', Icon: HeartPulse },
  care: { label: 'Care', Icon: CalendarHeart },
  safety: { label: 'Safety', Icon: ShieldAlert },
  profile: { label: 'Profile', Icon: UserRound },
};

const BAR_HEIGHT = 64;
const PILL_HEIGHT = 46;
const HORIZONTAL_PADDING = 8;

interface TabItemProps {
  routeName: string;
  isFocused: boolean;
  showLostDot: boolean;
  onPress: () => void;
}

function TabItem({ routeName, isFocused, showLostDot, onPress }: TabItemProps) {
  const cfg = TAB_CONFIG[routeName] ?? { label: routeName, Icon: Home };
  const Icon = cfg.Icon;

  const scale = useSharedValue(isFocused ? 1.06 : 1);
  const dotPulse = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.06 : 1, {
      damping: 16,
      stiffness: 220,
    });
  }, [isFocused, scale]);

  useEffect(() => {
    if (showLostDot) {
      dotPulse.value = withRepeat(
        withSequence(
          withTiming(1.35, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1,
        true
      );
    } else {
      dotPulse.value = 1;
    }
  }, [showLostDot, dotPulse]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotPulse.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabButton}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={cfg.label}
    >
      <Animated.View style={[styles.iconWrap, iconAnimatedStyle]}>
        <Icon
          size={20}
          color={isFocused ? '#FFFFFF' : PawlyColors.textSecondary}
          strokeWidth={isFocused ? 2.2 : 1.85}
        />
        {showLostDot && !isFocused && (
          <Animated.View style={[styles.lostDot, dotAnimatedStyle]} />
        )}
      </Animated.View>
      <Animated.Text
        style={[
          styles.tabLabel,
          isFocused && styles.tabLabelActive,
        ]}
        numberOfLines={1}
      >
        {cfg.label}
      </Animated.Text>
    </Pressable>
  );
}

/**
 * Clean floating pill bottom bar inspired by reference UIs (Images 1, 2, 3)
 * with spring-animated sliding capsule indicator (#041 motion).
 */
export function PawlyTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const anyLost = usePetStore((s) => s.pets.some((p) => p.lostMode && !p.archived));
  const [barWidth, setBarWidth] = useState(0);

  const visibleRoutes = state.routes.filter((r) => Boolean(TAB_CONFIG[r.name]));
  const activeIndex = Math.max(
    0,
    visibleRoutes.findIndex((r) => r.key === state.routes[state.index]?.key)
  );

  const innerWidth = Math.max(0, barWidth - HORIZONTAL_PADDING * 2);
  const slotWidth = visibleRoutes.length > 0 ? innerWidth / visibleRoutes.length : 0;
  const pillWidth = Math.max(54, slotWidth - 6);
  const pillTargetX =
    HORIZONTAL_PADDING + activeIndex * slotWidth + (slotWidth - pillWidth) / 2;

  const pillX = useSharedValue(0);

  useEffect(() => {
    if (slotWidth > 0) {
      pillX.value = withSpring(pillTargetX, {
        damping: 18,
        stiffness: 210,
        mass: 0.85,
      });
    }
  }, [pillTargetX, slotWidth, pillX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
    width: pillWidth,
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View pointerEvents="box-none" style={styles.outerWrap}>
      <View style={styles.barContainer} onLayout={handleLayout}>
        <View style={styles.glassShell}>
          {Platform.OS !== 'web' ? (
            <BlurView intensity={45} tint="light" style={StyleSheet.absoluteFill} />
          ) : null}
          <View style={styles.glassTint} />
        </View>

        {slotWidth > 0 && (
          <Animated.View style={[styles.activeCapsule, pillStyle]} pointerEvents="none" />
        )}

        <View style={styles.tabsRow}>
          {visibleRoutes.map((route, idx) => {
            const isFocused = idx === activeIndex;
            const onPress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            };

            return (
              <TabItem
                key={route.key}
                routeName={route.name}
                isFocused={isFocused}
                showLostDot={route.name === 'safety' && anyLost}
                onPress={onPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 20 : 14,
    alignItems: 'center',
  },
  barContainer: {
    width: '100%',
    maxWidth: 440,
    height: BAR_HEIGHT,
    position: 'relative',
    justifyContent: 'center',
  },
  glassShell: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PawlyColors.border,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(18px)',
        boxShadow: '0px 12px 30px rgba(30, 27, 24, 0.09)',
      } as object,
      default: {
        shadowColor: '#1E1B18',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.09,
        shadowRadius: 18,
        elevation: 6,
      },
    }),
  },
  glassTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  activeCapsule: {
    position: 'absolute',
    left: 0,
    top: (BAR_HEIGHT - PILL_HEIGHT) / 2,
    height: PILL_HEIGHT,
    borderRadius: 23,
    backgroundColor: PawlyColors.primary,
  },
  tabsRow: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
    paddingHorizontal: HORIZONTAL_PADDING,
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostDot: {
    position: 'absolute',
    top: -3,
    right: -6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PawlyColors.lostBorder,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: PawlyColors.textSecondary,
  },
  tabLabelActive: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default PawlyTabBar;
