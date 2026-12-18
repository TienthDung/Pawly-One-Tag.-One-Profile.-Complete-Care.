/* Lucian UX/UI Prompt #041 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#041 */
import React, { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { Tabs } from 'expo-router';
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
import { PawlyColors, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const MAIN_TAB_CONFIG: Record<string, { label: string; Icon: typeof Home }> = {
  home: { label: 'Home', Icon: Home },
  care: { label: 'Care', Icon: CalendarHeart },
  health: { label: 'Health', Icon: HeartPulse },
  safety: { label: 'Safety', Icon: ShieldAlert },
};

const BAR_HEIGHT = 64;
const INNER_PADDING = 5;
const INACTIVE_COLOR = '#68676B';

interface TabItemProps {
  label: string;
  Icon: typeof Home;
  isFocused: boolean;
  showLostDot: boolean;
  onPress: () => void;
}

function TabItem({ label, Icon, isFocused, showLostDot, onPress }: TabItemProps) {
  const scale = useSharedValue(isFocused ? 1.04 : 1);
  const dotPulse = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.04 : 1, {
      damping: 16,
      stiffness: 240,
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
      accessibilityLabel={label}
    >
      <Animated.View style={[styles.iconWrap, iconAnimatedStyle]}>
        <Icon
          size={20}
          color={isFocused ? '#FFFFFF' : INACTIVE_COLOR}
          fill={isFocused ? '#FFFFFF' : 'none'}
          strokeWidth={isFocused ? 2 : 1.85}
        />
        {showLostDot && !isFocused && (
          <Animated.View style={[styles.lostDot, dotAnimatedStyle]} />
        )}
      </Animated.View>
      <Text
        style={[
          styles.tabLabel,
          isFocused && styles.tabLabelActive,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Navigation Bar:
 * - Active tab: solid orange pill (#F59245) with filled white icon & white label
 * - Inactive tabs: muted dark gray-black (#68676B)
 * - Separate circular Profile button on the right
 */
export function PawlyTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const anyLost = usePetStore((s) => s.pets.some((p) => p.lostMode && !p.archived));
  const [pillWidth, setPillWidth] = useState(0);

  const activeRouteKey = state.routes[state.index]?.key;
  const mainRoutes = state.routes.filter((r) => Boolean(MAIN_TAB_CONFIG[r.name]));
  const profileRoute = state.routes.find((r) => r.name === 'profile');

  const activeMainIndex = mainRoutes.findIndex((r) => r.key === activeRouteKey);
  const isProfileActive = profileRoute?.key === activeRouteKey;

  const innerWidth = Math.max(0, pillWidth - INNER_PADDING * 2);
  const slotWidth = mainRoutes.length > 0 ? innerWidth / mainRoutes.length : 0;
  const lensTargetX = INNER_PADDING + Math.max(0, activeMainIndex) * slotWidth;

  const lensX = useSharedValue(0);
  const lensOpacity = useSharedValue(activeMainIndex >= 0 ? 1 : 0);

  useEffect(() => {
    if (slotWidth > 0 && activeMainIndex >= 0) {
      lensX.value = withSpring(lensTargetX, {
        damping: 18,
        stiffness: 220,
        mass: 0.85,
      });
    }
    lensOpacity.value = withTiming(activeMainIndex >= 0 ? 1 : 0, { duration: 160 });
  }, [activeMainIndex, lensTargetX, slotWidth, lensX, lensOpacity]);

  const lensStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lensX.value }],
    width: slotWidth,
    opacity: lensOpacity.value,
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setPillWidth(e.nativeEvent.layout.width);
  };

  const handlePressRoute = (routeKey: string, isFocused: boolean) => {
    const event = emitter.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    });
    if (!isFocused && !event.defaultPrevented) {
      navigateToTab(routeKey);
    }
  };

  return (
    <View pointerEvents="box-none" style={styles.outerWrap}>
      <View style={styles.dockRow}>
        {/* Main 4-tab Pill */}
        <View style={[styles.barContainer, PawlyShadow.card]} onLayout={handleLayout}>
          {slotWidth > 0 && (
            <Animated.View style={[styles.activePill, lensStyle]} pointerEvents="none" />
          )}

          <View style={styles.tabsRow}>
            {mainRoutes.map((route, idx) => {
              const cfg = MAIN_TAB_CONFIG[route.name] ?? {
                label: route.name,
                Icon: Home,
              };
              const isFocused = idx === activeMainIndex;

              return (
                <TabItem
                  key={route.key}
                  label={cfg.label}
                  Icon={cfg.Icon}
                  isFocused={isFocused}
                  showLostDot={route.name === 'safety' && anyLost}
                  onPress={() => handlePressRoute(route.key, isFocused)}
                />
              );
            })}
          </View>
        </View>

        {/* Separate Circular Profile Button */}
        {profileRoute && (
          <Pressable
            onPress={() => handlePressRoute(profileRoute.key, isProfileActive)}
            style={[
              styles.profileOrb,
              PawlyShadow.card,
              isProfileActive && styles.profileOrbActive,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isProfileActive }}
            accessibilityLabel="Profile"
          >
            <UserRound
              size={22}
              color={isProfileActive ? '#FFFFFF' : INACTIVE_COLOR}
              fill={isProfileActive ? '#FFFFFF' : 'none'}
              strokeWidth={isProfileActive ? 2 : 1.85}
            />
          </Pressable>
        )}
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
  dockRow: {
    width: '100%',
    maxWidth: 440,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barContainer: {
    flex: 1,
    height: BAR_HEIGHT,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  activePill: {
    position: 'absolute',
    left: 0,
    top: INNER_PADDING,
    bottom: INNER_PADDING,
    borderRadius: 27,
    backgroundColor: PawlyColors.primary,
  },
  tabsRow: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
    paddingHorizontal: INNER_PADDING,
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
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
    color: INACTIVE_COLOR,
  },
  tabLabelActive: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileOrb: {
    width: BAR_HEIGHT,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileOrbActive: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
});

export default PawlyTabBar;
