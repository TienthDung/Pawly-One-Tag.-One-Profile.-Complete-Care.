/* Lucian UX/UI Prompt #041 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#041 */
import React, { useEffect, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import {
  AccessibilityInfo,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { getPawlyPalette, PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
type TabKey = 'home' | 'care' | 'health' | 'safety' | 'profile';

const TAB_LIST: { key: TabKey; label: string }[] = [
  { key: 'care', label: 'Care' },
  { key: 'health', label: 'Health' },
  { key: 'home', label: 'Home' },
  { key: 'safety', label: 'Safety' },
  { key: 'profile', label: 'Profile' },
];

const BAR_HEIGHT = 68;
const BUBBLE_SIZE = 56;
const NOTCH_RADIUS = 37;
const HORIZONTAL_PADDING = 14;

function NavIconSvg({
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
  if (name === 'home') {
    if (filled) {
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-4v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8H5a2 2 0 0 1-2-2v-9z"
            fill={color}
          />
        </Svg>
      );
    }
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
        <Path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </Svg>
    );
  }

  // Care icon: Calendar Routine Checklist (clearly distinct from Health's Heart+Cross)
  if (name === 'care') {
    if (filled) {
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M8 2.5v2.5M16 2.5v2.5"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5 4.5h14a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 19V7A2.5 2.5 0 0 1 5 4.5zm10.7 6.8a1 1 0 0 0-1.4-1.4L11 13.2l-1.3-1.3a1 1 0 1 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4z"
            fill={color}
          />
        </Svg>
      );
    }
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M8 2.5v3" />
        <Path d="M16 2.5v3" />
        <Rect x="3" y="4.5" width="18" height="16.5" rx="3" />
        <Path d="M3 9h18" />
        <Path d="m9.2 14.8 1.9 1.9 3.8-3.8" />
      </Svg>
    );
  }

  if (name === 'health') {
    if (filled) {
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35zM11 8v2H9v2h2v2h2v-2h2v-2h-2V8h-2z"
            fill={color}
          />
        </Svg>
      );
    }
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        <Path d="M12 7.5v5.5" />
        <Path d="M9.25 10.25h5.5" />
      </Svg>
    );
  }

  if (name === 'safety') {
    if (filled) {
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7z"
            fill={color}
          />
        </Svg>
      );
    }
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      </Svg>
    );
  }

  if (filled) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="8" r="4.2" fill={color} />
        <Path
          d="M4.5 20.2c.9-3.9 3.9-6.2 7.5-6.2s6.6 2.3 7.5 6.2a1 1 0 0 1-.97 1.3H5.47a1 1 0 0 1-.97-1.3z"
          fill={color}
        />
      </Svg>
    );
  }
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Circle cx="12" cy="8" r="4" />
      <Path d="M5 20c.9-3.6 3.6-5.5 7-5.5s6.1 1.9 7 5.5" />
    </Svg>
  );
}

const WEB_STYLE_ID = 'pawly-u041-style';

function buildWebStyles(themeMode: 'light' | 'dark') {
  const isDark = themeMode === 'dark';
  const barBg = isDark ? '#17171C' : '#FFFFFF';
  const mistTop = isDark ? 'rgba(23, 23, 28, 0.35)' : 'rgba(255, 255, 255, 0.38)';
  const mistMid = isDark ? 'rgba(23, 23, 28, 0.65)' : 'rgba(255, 252, 248, 0.66)';
  const mistBot = isDark ? 'rgba(23, 23, 28, 0.85)' : 'rgba(255, 248, 242, 0.82)';

  return `
    .pawly-u041 {
      --x: 50%;
      position: relative;
      width: 100%;
      max-width: 480px;
      height: ${BAR_HEIGHT}px;
      display: flex;
      align-items: flex-end;
      pointer-events: auto;
    }
    .pawly-u041-shadow {
      position: absolute;
      left: 0; right: 0; bottom: 0;
      height: ${BAR_HEIGHT}px;
      border-top-left-radius: 24px;
      border-top-right-radius: 24px;
      box-shadow: 0 -8px 28px -8px rgba(30, 29, 32, ${isDark ? '0.45' : '0.13'});
      pointer-events: none;
      z-index: 0;
    }
    .pawly-u041-notch-blur {
      position: absolute;
      left: var(--x);
      top: 0;
      width: ${(NOTCH_RADIUS + 1) * 2}px;
      height: ${NOTCH_RADIUS + 1}px;
      margin-left: -${NOTCH_RADIUS + 1}px;
      border-bottom-left-radius: ${NOTCH_RADIUS + 1}px;
      border-bottom-right-radius: ${NOTCH_RADIUS + 1}px;
      background: linear-gradient(
        to bottom,
        ${mistTop} 0%,
        ${mistMid} 55%,
        ${mistBot} 100%
      );
      backdrop-filter: blur(10px) saturate(125%);
      -webkit-backdrop-filter: blur(10px) saturate(125%);
      box-shadow: inset 0 -4px 10px -2px rgba(247, 164, 100, 0.16);
      pointer-events: none;
      z-index: 0;
    }
    .pawly-u041-bar {
      position: relative;
      width: 100%;
      height: ${BAR_HEIGHT}px;
      border-top-left-radius: 24px;
      border-top-right-radius: 24px;
      background: ${barBg};
      -webkit-mask: radial-gradient(circle ${NOTCH_RADIUS}px at var(--x) 0px, transparent 95%, #000 100%);
      mask: radial-gradient(circle ${NOTCH_RADIUS}px at var(--x) 0px, transparent 95%, #000 100%);
      z-index: 1;
    }
    .pawly-u041-bub {
      position: absolute;
      left: var(--x);
      top: -${BUBBLE_SIZE / 2}px;
      width: ${BUBBLE_SIZE}px;
      height: ${BUBBLE_SIZE}px;
      margin-left: -${BUBBLE_SIZE / 2}px;
      border-radius: 50%;
      background: linear-gradient(135deg, ${PawlyColors.primary300}, ${PawlyColors.primary500});
      box-shadow:
        0 10px 22px -6px rgba(245, 146, 69, 0.48),
        0 4px 12px -2px rgba(30, 29, 32, 0.14);
      pointer-events: none;
      z-index: 2;
    }
    .pawly-u041-tabs {
      position: absolute;
      left: 0; right: 0; bottom: 0;
      height: ${BAR_HEIGHT}px;
      display: flex;
      margin: 0;
      padding: 0 ${HORIZONTAL_PADDING}px;
      list-style: none;
      z-index: 3;
    }
    .pawly-u041-tabs > li {
      flex: 1;
      display: flex;
    }
    .pawly-u041-tab {
      position: relative;
      flex: 1;
      height: 100%;
      border: 0;
      padding: 0;
      background: none;
      cursor: pointer;
      outline: none;
      -webkit-tap-highlight-color: transparent;
    }
    .pawly-u041-tab:focus,
    .pawly-u041-tab:focus-visible {
      outline: none;
      box-shadow: none;
    }
    .pawly-u041-ic {
      position: absolute;
      left: 50%;
      top: ${(BAR_HEIGHT - 26) / 2}px;
      width: 26px;
      height: 26px;
      margin-left: -13px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform .55s cubic-bezier(.34,1.45,.64,1);
    }
    .pawly-u041-tab[aria-selected="true"] .pawly-u041-ic {
      transform: translateY(-${BAR_HEIGHT / 2}px);
    }
    .pawly-u041-bd {
      position: absolute;
      left: calc(50% + 7px);
      top: 15px;
      min-width: 17px;
      height: 17px;
      padding: 0 5px;
      border-radius: 9px;
      background: ${PawlyColors.lostBorder};
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 700;
      line-height: 17px;
      font-style: normal;
      text-align: center;
      box-shadow: 0 0 0 2px ${barBg};
      transition: transform .45s cubic-bezier(.34,1.45,.64,1), opacity .3s;
    }
    .pawly-u041-tab[aria-selected="true"] .pawly-u041-bd {
      transform: scale(0);
      opacity: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      .pawly-u041-ic, .pawly-u041-bd {
        transition-duration: .001ms !important;
      }
    }
  `;
}

function ensureWebStyles(themeMode: 'light' | 'dark') {
  if (typeof document === 'undefined') return;
  const css = buildWebStyles(themeMode);
  let style = document.getElementById(WEB_STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = WEB_STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== css) {
    style.textContent = css;
  }
}

/**
 * Web implementation using exact Lucian #041 CSS radial-gradient mask & spring physics,
 * white surface, blurred notch well, orange inactive icons, filled white active icon in orange bubble,
 * and concise labels under icons for clear tab recognition.
 */
function WebNotchedTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const lostCount = usePetStore(
    (s) => s.pets.filter((p) => p.lostMode && !p.archived).length
  );
  const themeMode = usePetStore((s) => s.settings.themeMode);

  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const springRef = useRef({ x: 0, v: 0, target: 0, raf: 0, initialized: false });

  const activeRouteKey = state.routes[state.index]?.key;
  const visibleTabs = TAB_LIST.map((t) => ({
    ...t,
    route: state.routes.find((r) => r.name === t.key),
  })).filter(
    (x): x is { key: TabKey; label: string; route: NonNullable<typeof x.route> } =>
      Boolean(x.route)
  );

  const activeIndex = Math.max(
    0,
    visibleTabs.findIndex((item) => item.route.key === activeRouteKey)
  );

  useEffect(() => {
    ensureWebStyles(themeMode);
  }, [themeMode]);

  useEffect(() => {
    const root = rootRef.current;
    const btn = tabRefs.current[activeIndex];
    if (!root || !btn || !btn.parentElement) return;

    const target = btn.parentElement.offsetLeft + btn.offsetWidth / 2;
    const s = springRef.current;
    const rm =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!s.initialized || rm) {
      s.x = s.target = target;
      s.v = 0;
      s.initialized = true;
      root.style.setProperty('--x', `${s.x.toFixed(2)}px`);
      return;
    }

    s.target = target;
    const step = () => {
      const a = (s.target - s.x) * 0.16 - s.v * 0.42;
      s.v += a;
      s.x += s.v;
      root.style.setProperty('--x', `${s.x.toFixed(2)}px`);
      if (Math.abs(s.target - s.x) > 0.3 || Math.abs(s.v) > 0.3) {
        s.raf = requestAnimationFrame(step);
      } else {
        s.x = s.target;
        s.v = 0;
        root.style.setProperty('--x', `${s.x}px`);
        s.raf = 0;
      }
    };

    if (!s.raf) {
      s.raf = requestAnimationFrame(step);
    }

    return () => {
      if (s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
    };
  }, [activeIndex, visibleTabs.length]);

  const handleSelect = (idx: number) => {
    const item = visibleTabs[idx];
    if (!item) return;
    const isFocused = idx === activeIndex;
    const event = emitter.emit({
      type: 'tabPress',
      target: item.route.key,
      canPreventDefault: true,
    });
    if (!isFocused && !event.defaultPrevented) {
      navigateToTab(item.route.key);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div ref={rootRef} className="pawly-u041">
        <span className="pawly-u041-shadow" aria-hidden="true" />
        <span className="pawly-u041-notch-blur" aria-hidden="true" />
        <div className="pawly-u041-bar" aria-hidden="true" />
        <span className="pawly-u041-bub" aria-hidden="true" />

        <ul className="pawly-u041-tabs" role="tablist" aria-label="Bottom navigation">
          {visibleTabs.map((item, idx) => {
            const isSelected = idx === activeIndex;
            const showBadge = item.key === 'safety' && lostCount > 0;
            return (
              <li key={item.route.key} role="none">
                <button
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  className="pawly-u041-tab"
                  aria-selected={isSelected}
                  aria-label={item.label}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleSelect(idx)}
                  onKeyDown={(e) => {
                    const d =
                      e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                    if (d) {
                      e.preventDefault();
                      const next = (idx + d + visibleTabs.length) % visibleTabs.length;
                      tabRefs.current[next]?.focus();
                      handleSelect(next);
                    }
                  }}
                >
                  <span className="pawly-u041-ic" aria-hidden="true">
                    <NavIconSvg
                      name={item.key}
                      filled={isSelected}
                      color={isSelected ? '#FFFFFF' : PawlyColors.primary}
                      size={24}
                    />
                  </span>
                  {showBadge && (
                    <em className="pawly-u041-bd" aria-label={`${lostCount} alerts`}>
                      {lostCount}
                    </em>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/**
 * Native (iOS/Android) fallback implementation
 */
function NativeNotchedTabBar({ state, navigateToTab, emitter }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const lostCount = usePetStore(
    (s) => s.pets.filter((p) => p.lostMode && !p.archived).length
  );
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const [barWidth, setBarWidth] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const totalHeight = BAR_HEIGHT + Math.max(insets.bottom, 0);
  const activeRouteKey = state.routes[state.index]?.key;
  const visibleTabs = TAB_LIST.map((t) => ({
    ...t,
    route: state.routes.find((r) => r.name === t.key),
  })).filter(
    (x): x is { key: TabKey; label: string; route: NonNullable<typeof x.route> } =>
      Boolean(x.route)
  );
  const activeIndex = Math.max(
    0,
    visibleTabs.findIndex((item) => item.route.key === activeRouteKey)
  );

  const innerWidth = Math.max(0, barWidth - HORIZONTAL_PADDING * 2);
  const slotWidth = visibleTabs.length > 0 ? innerWidth / visibleTabs.length : 0;
  const targetCenterX =
    slotWidth > 0 ? HORIZONTAL_PADDING + activeIndex * slotWidth + slotWidth / 2 : 0;

  const bubbleX = useSharedValue(0);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (barWidth <= 0 || targetCenterX <= 0) return;
    if (reducedMotion) {
      bubbleX.value = targetCenterX - BUBBLE_SIZE / 2;
    } else {
      bubbleX.value = withSpring(targetCenterX - BUBBLE_SIZE / 2, {
        damping: 15,
        stiffness: 185,
      });
    }
  }, [barWidth, targetCenterX, reducedMotion, bubbleX]);

  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bubbleX.value }],
  }));

  const notchBlurStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bubbleX.value - (NOTCH_RADIUS - BUBBLE_SIZE / 2) }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View pointerEvents="box-none" style={nativeStyles.outerWrap}>
      <View
        style={[
          nativeStyles.bar,
          {
            height: totalHeight,
            backgroundColor: palette.surface,
            borderTopColor: palette.border,
          },
        ]}
        onLayout={handleLayout}
      >
        {barWidth > 0 && (
          <>
            <Animated.View
              style={[nativeStyles.notchBlur, notchBlurStyle]}
              pointerEvents="none"
            >
              <BlurView
                intensity={24}
                tint={palette.mode === 'dark' ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={[
                  nativeStyles.notchMist,
                  {
                    backgroundColor:
                      palette.mode === 'dark'
                        ? 'rgba(23, 23, 28, 0.72)'
                        : 'rgba(255, 250, 245, 0.72)',
                  },
                ]}
              />
            </Animated.View>
            <Animated.View style={[nativeStyles.bubble, bubbleStyle]} pointerEvents="none" />
          </>
        )}
        <View
          style={[
            nativeStyles.tabsRow,
            { height: BAR_HEIGHT, marginBottom: Math.max(insets.bottom, 0) },
          ]}
        >
          {visibleTabs.map((item, idx) => {
            const isFocused = idx === activeIndex;
            return (
              <Pressable
                key={item.route.key}
                style={nativeStyles.tab}
                onPress={() => {
                  const event = emitter.emit({
                    type: 'tabPress',
                    target: item.route.key,
                    canPreventDefault: true,
                  });
                  if (!isFocused && !event.defaultPrevented) {
                    navigateToTab(item.route.key);
                  }
                }}
              >
                <View style={{ transform: [{ translateY: isFocused ? -BAR_HEIGHT / 2 : 0 }] }}>
                  <NavIconSvg
                    name={item.key}
                    filled={isFocused}
                    color={isFocused ? '#FFFFFF' : PawlyColors.primary}
                    size={24}
                  />
                </View>
                {item.key === 'safety' && lostCount > 0 && !isFocused && (
                  <View style={nativeStyles.badge}>
                    <Text style={nativeStyles.badgeText}>{lostCount}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export function PawlyTabBar(props: TabBarProps) {
  if (Platform.OS === 'web') {
    return <WebNotchedTabBar {...props} />;
  }
  return <NativeNotchedTabBar {...props} />;
}

const nativeStyles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 480,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 0.5,
    shadowColor: '#1E1D20',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 10,
  },
  notchBlur: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: NOTCH_RADIUS * 2,
    height: NOTCH_RADIUS,
    borderBottomLeftRadius: NOTCH_RADIUS,
    borderBottomRightRadius: NOTCH_RADIUS,
    overflow: 'hidden',
  },
  notchMist: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  bubble: {
    position: 'absolute',
    left: 0,
    top: -BUBBLE_SIZE / 2,
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    backgroundColor: PawlyColors.primary,
    shadowColor: '#F59245',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: HORIZONTAL_PADDING,
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 14,
    right: 14,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
});

export default PawlyTabBar;
