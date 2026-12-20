import React, { ComponentProps, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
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

const BAR_HEIGHT = 64;
const BUBBLE_SIZE = 54;
const BUBBLE_LIFT = 27; // Bubble center sits at y = 0 (top edge of bar)
const HORIZONTAL_PADDING = 10;

const ICON_RISE_PX = 27; // Bubble center is y=0; resting icon center is y=27 -> exact dead center

/**
 * Pure react-native-svg icons with explicit fill/stroke on every child shape
 * so Android, iOS, and Web render crisply with zero black-fill glitches.
 */
function TabIcon({
  name,
  filled,
  color,
  size = 22,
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
                strokeWidth={1.1}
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
            strokeWidth={filled ? 1.4 : sw}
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
 * Generates a double-width solid bar SVG path with a smooth curved concave notch
 * carved at its exact horizontal center (`cx = barWidth`).
 * Shifting the sheet horizontally via Reanimated `translateX = centerX - barWidth`
 * glides the real cutout across the bar at 60fps on iOS, Android, and Web.
 */
function buildNotchSheetPaths(barWidth: number, totalHeight: number) {
  const sheetW = barWidth * 2;
  const cx = barWidth;

  const topContour = [
    `M 0 0`,
    `L ${cx - 48} 0`,
    `C ${cx - 37} 0 ${cx - 35} 2 ${cx - 33} 10`,
    `C ${cx - 29} 26 ${cx - 16} 34 ${cx} 34`,
    `C ${cx + 16} 34 ${cx + 29} 26 ${cx + 33} 10`,
    `C ${cx + 35} 2 ${cx + 37} 0 ${cx + 48} 0`,
    `L ${sheetW} 0`,
  ].join(' ');

  const fillPath = `${topContour} L ${sheetW} ${totalHeight} L 0 ${totalHeight} Z`;

  return { sheetW, topContour, fillPath };
}

/**
 * Solid Bottom Notched Tab Bar (iOS, Android & Web).
 * - Pure react-native-svg + Reanimated (no CSS mask, no moving BlurView lag)
 * - Floating orange bubble with filled white active icon
 * - Compact labels tucked tight under icons; muted gray inactive icons
 * - Press-and-hold drag scrubbing across tabs; taps respond immediately
 */
export function PawlyTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const lostCount = usePetStore(
    (s) => s.pets.filter((p) => p.lostMode && !p.archived).length
  );
  const palette = getPawlyPalette(themeMode);
  const isDark = themeMode === 'dark';

  const [barWidth, setBarWidth] = useState(0);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const safeBottom = Math.max(insets.bottom, 0);
  const totalHeight = BAR_HEIGHT + safeBottom;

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

  const innerWidth = Math.max(0, barWidth - HORIZONTAL_PADDING * 2);
  const slotWidth = visibleTabs.length > 0 ? innerWidth / visibleTabs.length : 0;

  const centerForIndex = (idx: number) =>
    HORIZONTAL_PADDING + idx * slotWidth + slotWidth / 2;

  const notchCenterX = useSharedValue(0);
  const barWidthSV = useSharedValue(0);
  const initializedRef = useRef(false);
  const barWidthRef = useRef(0);
  const slotWidthRef = useRef(0);
  const activeIdxRef = useRef(activeIndex);
  const dragIdxRef = useRef<number | null>(null);
  const startCenterXRef = useRef(0);
  const visibleTabsRef = useRef(visibleTabs);

  barWidthRef.current = barWidth;
  slotWidthRef.current = slotWidth;
  activeIdxRef.current = activeIndex;
  visibleTabsRef.current = visibleTabs;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (barWidth <= 0 || slotWidth <= 0 || dragIdxRef.current !== null) return;
    const target = centerForIndex(activeIndex);
    if (!initializedRef.current || reducedMotion) {
      notchCenterX.value = target;
      initializedRef.current = true;
    } else {
      notchCenterX.value = withTiming(target, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barWidth, slotWidth, activeIndex, reducedMotion]);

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
          const idx = activeIdxRef.current;
          startCenterXRef.current = HORIZONTAL_PADDING + idx * sw + sw / 2;
          dragIdxRef.current = idx;
          setDragIdx(idx);
        },
        onPanResponderMove: (_evt, g) => {
          const sw = slotWidthRef.current;
          const count = visibleTabsRef.current.length;
          if (sw <= 0 || count === 0) return;
          const minC = HORIZONTAL_PADDING + sw / 2;
          const maxC = HORIZONTAL_PADDING + sw * (count - 0.5);
          const nextX = Math.max(minC, Math.min(maxC, startCenterXRef.current + g.dx));
          notchCenterX.value = nextX;

          const hovered = Math.max(
            0,
            Math.min(count - 1, Math.floor((nextX - HORIZONTAL_PADDING) / sw))
          );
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
            const targetX = HORIZONTAL_PADDING + targetIdx * sw + sw / 2;
            notchCenterX.value = withTiming(targetX, {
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
          const idx = activeIdxRef.current;
          dragIdxRef.current = null;
          setDragIdx(null);
          if (sw > 0) {
            const targetX = HORIZONTAL_PADDING + idx * sw + sw / 2;
            notchCenterX.value = withTiming(targetX, {
              duration: 160,
              easing: Easing.out(Easing.cubic),
            });
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [notchCenterX, navigateToTab]
  );

  const notchPaths = useMemo(
    () => (barWidth > 0 ? buildNotchSheetPaths(barWidth, totalHeight) : null),
    [barWidth, totalHeight]
  );

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: notchCenterX.value - barWidthSV.value }],
  }));

  const bubbleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: notchCenterX.value - BUBBLE_SIZE / 2 }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    barWidthSV.value = w;
    setBarWidth(w);
  };

  const inactiveIconColor = isDark ? 'rgba(255,255,255,0.56)' : '#888789';
  const inactiveLabelColor = isDark ? 'rgba(255,255,255,0.56)' : '#888789';

  return (
    <View pointerEvents="box-none" style={styles.outerWrap}>
      <View
        {...panResponder.panHandlers}
        onLayout={handleLayout}
        style={[styles.barContainer, { height: totalHeight }]}
      >
        {/* Solid clipped bar surface with real concave curved notch */}
        {notchPaths ? (
          <View pointerEvents="none" style={styles.notchClip}>
            <Animated.View
              style={[
                {
                  width: notchPaths.sheetW,
                  height: totalHeight,
                },
                sheetAnimStyle,
              ]}
            >
              <Svg width={notchPaths.sheetW} height={totalHeight}>
                <Path d={notchPaths.fillPath} fill={palette.surface} stroke="none" />
                <Path
                  d={notchPaths.topContour}
                  fill="none"
                  stroke={palette.border}
                  strokeWidth={1}
                />
              </Svg>
            </Animated.View>
          </View>
        ) : null}

        {/* Floating solid orange active bubble */}
        {barWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.bubble,
              bubbleAnimStyle,
            ]}
          />
        ) : null}

        {/* 5 tab slots */}
        <View style={[styles.tabsRow, { height: BAR_HEIGHT }]}>
          {visibleTabs.map((item, idx) => {
            const isSelected = idx === visualIndex;
            const showBadge = item.key === 'safety' && lostCount > 0 && !isSelected;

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
                <View
                  style={[
                    styles.iconWrap,
                    isSelected && { transform: [{ translateY: -ICON_RISE_PX }] },
                  ]}
                >
                  <TabIcon
                    name={item.key}
                    filled={isSelected}
                    color={isSelected ? '#FFFFFF' : inactiveIconColor}
                    size={isSelected ? 24 : 21}
                  />
                  {showBadge ? (
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: palette.lostBorder },
                      ]}
                    >
                      <Text style={styles.badgeText}>{lostCount}</Text>
                    </View>
                  ) : null}
                </View>

                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: isSelected ? PawlyColors.primary : inactiveLabelColor,
                    },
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
  barContainer: {
    width: '100%',
    maxWidth: 480,
    position: 'relative',
  },
  notchClip: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  bubble: {
    position: 'absolute',
    left: 0,
    top: -BUBBLE_LIFT,
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    backgroundColor: PawlyColors.primary,
    shadowColor: '#F59245',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.36,
    shadowRadius: 10,
    elevation: 8,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: HORIZONTAL_PADDING,
    alignItems: 'flex-end',
  },
  tabButton: {
    flex: 1,
    minHeight: PawlyLayout.minTouchTarget,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 9,
    gap: 2,
  },
  iconWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabLabel: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '500',
    letterSpacing: 0.05,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -6,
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
    color: '#FFFFFF',
  },
});

export default PawlyTabBar;
