import React, { ComponentProps, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  LayoutChangeEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
type TabKey = 'care' | 'health' | 'home' | 'safety' | 'profile';

const TAB_LIST: { key: TabKey; label: string }[] = [
  { key: 'care', label: 'Care' },
  { key: 'health', label: 'Health' },
  { key: 'home', label: 'Home' },
  { key: 'safety', label: 'Safety' },
  { key: 'profile', label: 'Profile' },
];

const BAR_PADDING = 6;
const BAR_HEIGHT = 64;

/**
 * Pure react-native-svg icons with explicit stroke/fill on every child shape
 * so Android, iOS, and Web render crisply with zero black-fill glitches.
 */
function TabIcon({
  name,
  filled,
  color,
  size = 21,
}: {
  name: TabKey;
  filled: boolean;
  color: string;
  size?: number;
}) {
  const sw = filled ? 2.1 : 1.85;

  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          {filled ? (
            <>
              <Path
                d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-4v-7a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v7H5a2 2 0 0 1-2-2v-9z"
                fill={color}
                stroke={color}
                strokeWidth={1.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M9.5 21v-6.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5V21"
                fill="none"
                stroke={PawlyColors.primary}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <Path
                d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </Svg>
      );

    case 'care':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          {filled ? (
            <>
              <Path
                d="M8 2v4M16 2v4"
                fill="none"
                stroke={color}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <Rect x={3} y={5} width={18} height={16} rx={3} fill={color} />
              <Path
                d="M9 13.5l2 2 4-4"
                fill="none"
                stroke={PawlyColors.primary}
                strokeWidth={2.3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <Path
                d="M8 2v4M16 2v4"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
              />
              <Rect
                x={3}
                y={4}
                width={18}
                height={18}
                rx={2.5}
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M3 10h18M9.5 15.2l1.8 1.8 3.5-3.6"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </Svg>
      );

    case 'health':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          {filled ? (
            <>
              <Path
                d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                fill={color}
              />
              <Path
                d="M12 9.5v5M9.5 12h5"
                fill="none"
                stroke={PawlyColors.primary}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <Path
                d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M12 9.5v5M9.5 12h5"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
              />
            </>
          )}
        </Svg>
      );

    case 'safety':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
            fill={filled ? color : 'none'}
            stroke={color}
            strokeWidth={filled ? 1.5 : sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'profile':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          {filled ? (
            <>
              <Circle cx={12} cy={8} r={4.2} fill={color} />
              <Path d="M4.5 20.5a7.5 7.5 0 0 1 15 0z" fill={color} />
            </>
          ) : (
            <>
              <Circle
                cx={12}
                cy={8}
                r={4}
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M5 20a7 7 0 0 1 14 0"
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </Svg>
      );
  }
}

/**
 * Apple HIG Floating Pill Tab Bar (Navigation Layer).
 * - 100% pure React Native + Reanimated (zero HTML/CSS/Lucian code)
 * - >= 44pt touch targets, sliding active orange pill, press-and-hold drag scrub
 * - Liquid Glass BlurView on iOS; clean elevated chrome on Android & Web
 * - Centered tablet-friendly maxWidth + safe area bottom inset
 */
export function PawlyTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const lostCount = usePetStore(
    (s) => s.pets.filter((p) => p.lostMode && !p.archived).length
  );
  const palette = getPawlyPalette(themeMode);

  const [barWidth, setBarWidth] = useState(0);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeRouteKey = state.routes[state.index]?.key;
  const visibleTabs = useMemo(
    () =>
      TAB_LIST.map((t) => ({
        ...t,
        route: state.routes.find((r) => r.name === t.key),
      })).filter(
        (
          x
        ): x is {
          key: TabKey;
          label: string;
          route: NonNullable<typeof x.route>;
        } => Boolean(x.route)
      ),
    [state.routes]
  );

  const activeIndex = Math.max(
    0,
    visibleTabs.findIndex((item) => item.route.key === activeRouteKey)
  );
  const visualIndex = dragIdx ?? activeIndex;

  const innerWidth = Math.max(0, barWidth - BAR_PADDING * 2);
  const slotWidth = visibleTabs.length > 0 ? innerWidth / visibleTabs.length : 0;

  const pillX = useSharedValue(0);
  const slotWidthRef = useRef(slotWidth);
  const activeIdxRef = useRef(activeIndex);
  const dragIdxRef = useRef<number | null>(null);
  const startXRef = useRef(0);
  const visibleTabsRef = useRef(visibleTabs);

  slotWidthRef.current = slotWidth;
  activeIdxRef.current = activeIndex;
  visibleTabsRef.current = visibleTabs;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (slotWidth <= 0 || dragIdxRef.current !== null) return;
    const target = activeIndex * slotWidth;
    if (reducedMotion) {
      pillX.value = target;
    } else {
      pillX.value = withTiming(target, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [activeIndex, slotWidth, reducedMotion, pillX]);

  const navigateToIndex = (idx: number) => {
    const item = visibleTabsRef.current[idx];
    if (!item) return;
    const event = emitter.emit({
      type: 'tabPress',
      target: item.route.key,
      canPreventDefault: true,
    });
    if (idx !== activeIdxRef.current && !event.defaultPrevented) {
      navigateToTab(item.route.key);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) =>
          Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderGrant: () => {
          const sw = slotWidthRef.current;
          startXRef.current = activeIdxRef.current * sw;
          dragIdxRef.current = activeIdxRef.current;
          setDragIdx(activeIdxRef.current);
        },
        onPanResponderMove: (_evt, g) => {
          const sw = slotWidthRef.current;
          const count = visibleTabsRef.current.length;
          if (sw <= 0 || count === 0) return;
          const maxX = sw * (count - 1);
          const nextX = Math.max(0, Math.min(maxX, startXRef.current + g.dx));
          pillX.value = nextX;
          const hovered = Math.max(0, Math.min(count - 1, Math.round(nextX / sw)));
          if (hovered !== dragIdxRef.current) {
            dragIdxRef.current = hovered;
            setDragIdx(hovered);
            triggerHaptic('selection');
          }
        },
        onPanResponderRelease: () => {
          const sw = slotWidthRef.current;
          const targetIdx = dragIdxRef.current ?? activeIdxRef.current;
          dragIdxRef.current = null;
          setDragIdx(null);
          if (sw > 0) {
            pillX.value = withTiming(targetIdx * sw, {
              duration: 160,
              easing: Easing.out(Easing.cubic),
            });
          }
          if (targetIdx !== activeIdxRef.current) {
            navigateToIndex(targetIdx);
          }
        },
        onPanResponderTerminate: () => {
          const sw = slotWidthRef.current;
          dragIdxRef.current = null;
          setDragIdx(null);
          if (sw > 0) {
            pillX.value = withTiming(activeIdxRef.current * sw, {
              duration: 160,
              easing: Easing.out(Easing.cubic),
            });
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pillX, navigateToTab]
  );

  const pillAnimStyle = useAnimatedStyle(() => ({
    width: slotWidth,
    transform: [{ translateX: pillX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  const isTablet = winW >= PawlyLayout.tabletBreakpoint;
  const bottomOffset = Math.max(insets.bottom, 10);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outerWrap,
        {
          paddingBottom: bottomOffset,
          paddingHorizontal: isTablet ? 24 : 14,
        },
      ]}
    >
      <View
        {...panResponder.panHandlers}
        onLayout={handleLayout}
        style={[
          styles.pillShell,
          PawlyShadow.floating,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        {slotWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activePill,
              { backgroundColor: PawlyColors.primary },
              pillAnimStyle,
            ]}
          />
        ) : null}

        <View style={styles.tabsRow}>
          {visibleTabs.map((item, idx) => {
            const isSelected = idx === visualIndex;
            const showBadge = item.key === 'safety' && lostCount > 0;
            const iconColor = isSelected ? '#FFFFFF' : palette.textMuted;
            const labelColor = isSelected ? '#FFFFFF' : palette.textSecondary;

            return (
              <Pressable
                key={item.route.key}
                onPress={() => {
                  triggerHaptic('selection');
                  navigateToIndex(idx);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: idx === activeIndex }}
                accessibilityLabel={item.label}
                style={styles.tabButton}
              >
                <View style={styles.iconWrap}>
                  <TabIcon
                    name={item.key}
                    filled={isSelected}
                    color={iconColor}
                    size={21}
                  />
                  {showBadge ? (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: isSelected ? '#FFFFFF' : palette.lostBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: isSelected ? palette.lostBorder : '#FFFFFF' },
                        ]}
                      >
                        {lostCount}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    { color: labelColor },
                    isSelected && styles.tabLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </Pressable>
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
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  pillShell: {
    width: '100%',
    maxWidth: 460,
    height: BAR_HEIGHT,
    borderRadius: PawlyRadius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    padding: BAR_PADDING,
    justifyContent: 'center',
  },
  activePill: {
    position: 'absolute',
    left: BAR_PADDING,
    top: BAR_PADDING,
    bottom: BAR_PADDING,
    borderRadius: PawlyRadius.pill,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    minHeight: PawlyLayout.minTouchTarget,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10.5,
    lineHeight: 12,
    fontWeight: '500',
    letterSpacing: 0.05,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
});

export default PawlyTabBar;
