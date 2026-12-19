import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useSegments } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ArrowLeft, X } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

const SLIDE_EASE = Easing.bezier(0.22, 1, 0.36, 1);

export type SlideDirection = 'right-to-left' | 'left-to-right';

const TAB_INDEX: Record<string, number> = {
  care: 0,
  health: 1,
  home: 2,
  safety: 3,
  profile: 4,
};

let lastFocusedTabKey: string | null = null;

/**
 * Full-screen directional scene wrapper for Tabs.
 * Slides in from Right -> Left when navigating to a tab on the right,
 * and from Left -> Right when navigating to a tab on the left.
 */
export function DirectionalTabScene({
  tabKey,
  children,
}: {
  tabKey: keyof typeof TAB_INDEX | string;
  children: React.ReactNode;
}) {
  const segments = useSegments() as string[];
  const isFocused = segments[0] === '(tabs)' && (segments[1] ?? 'home') === tabKey;
  const { width } = useWindowDimensions();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const [reducedMotion, setReducedMotion] = useState(false);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const microSlide = 36;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useLayoutEffect(() => {
    if (!isFocused) return;

    const prevKey = lastFocusedTabKey;
    const prevIdx = prevKey ? TAB_INDEX[prevKey] : undefined;
    const nextIdx = TAB_INDEX[tabKey];
    lastFocusedTabKey = tabKey;

    if (
      reducedMotion ||
      prevIdx === undefined ||
      nextIdx === undefined ||
      prevIdx === nextIdx
    ) {
      translateX.value = 0;
      opacity.value = 1;
      return;
    }

    const fromOffset = nextIdx > prevIdx ? microSlide : -microSlide;
    translateX.value = fromOffset;
    opacity.value = Platform.OS === 'android' ? 1 : 0.78;
    translateX.value = withTiming(0, {
      duration: 165,
      easing: SLIDE_EASE,
    });
    if (Platform.OS !== 'android') {
      opacity.value = withTiming(1, {
        duration: 165,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [isFocused, tabKey, reducedMotion, translateX, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.tabViewport, { backgroundColor: palette.background }]}>
      <Animated.View style={[styles.tabInner, animStyle]}>{children}</Animated.View>
    </View>
  );
}

interface PushSlideContextValue {
  slideBack: (onComplete?: () => void) => void;
}

const PushSlideContext = createContext<PushSlideContextValue | null>(null);

export function usePushSlideBack() {
  const ctx = useContext(PushSlideContext);
  return useCallback(
    (onComplete?: () => void) => {
      if (ctx) {
        ctx.slideBack(onComplete);
      } else if (onComplete) {
        onComplete();
      } else {
        router.back();
      }
    },
    [ctx]
  );
}

/**
 * Drop-in back button for screens with custom headers (Chat, Pet Detail, etc.)
 * that participates in PushScreenSlide Left -> Right exit animation.
 */
export function SlideBackPressable({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: React.ComponentProps<typeof SpringPressable>['style'];
  onPress?: () => void;
}) {
  const slideBack = usePushSlideBack();
  return (
    <SpringPressable style={style} onPress={() => slideBack(onPress)}>
      {children}
    </SpringPressable>
  );
}

/**
 * Full-screen horizontal push wrapper for stack pages (Settings, Chat, Notifications, Add, etc.).
 * On Web, animates Right -> Left on enter and Left -> Right on exit via `usePushSlideBack()`.
 * On Native iOS/Android, defers smoothly to Stack's `slide_from_right` transition.
 */
export function PushScreenSlide({
  children,
}: {
  children: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const [reducedMotion, setReducedMotion] = useState(false);
  const isClosingRef = useRef(false);
  const slideWidth = Math.min(Math.max(width, 320), 480);

  const translateX = useSharedValue(Platform.OS === 'web' ? slideWidth : 0);
  const scrimOpacity = useSharedValue(Platform.OS === 'web' ? 0 : 0);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    if (reducedMotion) {
      translateX.value = 0;
      scrimOpacity.value = 0;
      return;
    }
    translateX.value = slideWidth;
    scrimOpacity.value = 0.14;
    translateX.value = withTiming(0, { duration: 290, easing: SLIDE_EASE });
    scrimOpacity.value = withTiming(0, { duration: 290, easing: SLIDE_EASE });
  }, [slideWidth, reducedMotion, translateX, scrimOpacity]);

  const slideBack = useCallback(
    (onComplete?: () => void) => {
      const done = onComplete ?? (() => router.back());
      if (Platform.OS !== 'web' || reducedMotion) {
        done();
        return;
      }
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      translateX.value = withTiming(
        slideWidth,
        { duration: 220, easing: SLIDE_EASE },
        (finished) => {
          if (finished) {
            runOnJS(done)();
          }
        }
      );
    },
    [reducedMotion, slideWidth, translateX]
  );

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.value,
  }));

  if (Platform.OS !== 'web') {
    return (
      <PushSlideContext.Provider value={{ slideBack }}>
        <View style={{ flex: 1, backgroundColor: palette.background }}>{children}</View>
      </PushSlideContext.Provider>
    );
  }

  return (
    <PushSlideContext.Provider value={{ slideBack }}>
      <View style={styles.pushHost}>
        <Animated.View style={[styles.pushScrim, scrimStyle]} pointerEvents="none" />
        <Animated.View
          style={[
            styles.pushPanel,
            PawlyShadow.floating,
            { backgroundColor: palette.background },
            panelStyle,
          ]}
        >
          {children}
        </Animated.View>
      </View>
    </PushSlideContext.Provider>
  );
}

interface FullScreenSlideOverlayProps {
  visible: boolean;
  direction?: SlideDirection;
  onClose: () => void;
  onBeforeClose?: () => boolean;
  title?: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
  children:
    | React.ReactNode
    | ((helpers: { close: () => void; attemptClose: () => void }) => React.ReactNode);
}

/**
 * Complete full-screen slide component for flows like Edit Profile, Family Members,
 * Customize Health, and Daily Checklist "More" (supports both right-to-left and left-to-right movement).
 */
export function FullScreenSlideOverlay({
  visible,
  direction = 'right-to-left',
  onClose,
  onBeforeClose,
  title,
  subtitle,
  rightElement,
  children,
}: FullScreenSlideOverlayProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const [mounted, setMounted] = useState(visible);
  const [reducedMotion, setReducedMotion] = useState(false);
  const closingRef = useRef(false);

  const slideWidth = Math.min(Math.max(width, 320), 480);
  const hiddenX = direction === 'right-to-left' ? slideWidth : -slideWidth;

  const translateX = useSharedValue(hiddenX);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (visible) {
      closingRef.current = false;
      setMounted(true);
    }
  }, [visible]);

  useLayoutEffect(() => {
    if (!mounted) return;
    if (visible) {
      if (reducedMotion) {
        translateX.value = 0;
        backdropOpacity.value = 0.2;
      } else {
        translateX.value = hiddenX;
        backdropOpacity.value = 0;
        translateX.value = withTiming(0, { duration: 300, easing: SLIDE_EASE });
        backdropOpacity.value = withTiming(0.22, { duration: 260, easing: SLIDE_EASE });
      }
    }
  }, [mounted, visible, hiddenX, reducedMotion, translateX, backdropOpacity]);

  const finishClose = useCallback(() => {
    setMounted(false);
    closingRef.current = false;
    onClose();
  }, [onClose]);

  const performClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (reducedMotion) {
      finishClose();
      return;
    }
    backdropOpacity.value = withTiming(0, { duration: 200 });
    translateX.value = withTiming(
      hiddenX,
      { duration: 240, easing: SLIDE_EASE },
      (finished) => {
        if (finished) {
          runOnJS(finishClose)();
        }
      }
    );
  }, [reducedMotion, finishClose, hiddenX, translateX, backdropOpacity]);

  const attemptClose = useCallback(() => {
    if (onBeforeClose && !onBeforeClose()) {
      return;
    }
    performClose();
  }, [onBeforeClose, performClose]);

  // Also animate out if parent sets visible={false} externally while still mounted
  useEffect(() => {
    if (mounted && !visible && !closingRef.current) {
      performClose();
    }
  }, [mounted, visible, performClose]);

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!mounted) return null;

  const isFromLeft = direction === 'left-to-right';

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={attemptClose}
    >
      <View style={styles.overlayRoot}>
        <Animated.View style={[styles.overlayBackdrop, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={attemptClose} />
        </Animated.View>

        <View style={styles.overlayCenterWrap} pointerEvents="box-none">
          <Animated.View
            style={[
              styles.overlayPanel,
              PawlyShadow.floating,
              { backgroundColor: palette.background },
              panelStyle,
            ]}
          >
            {title !== undefined && (
              <View
                style={[
                  styles.overlayHeader,
                  {
                    paddingTop: Math.max(insets.top, 14) + 6,
                    backgroundColor: palette.background,
                    borderBottomColor: palette.border,
                  },
                ]}
              >
                {isFromLeft ? (
                  <>
                    <View style={styles.headerTitleWrap}>
                      <Text
                        style={[styles.overlayTitle, { color: palette.textPrimary }]}
                        numberOfLines={1}
                      >
                        {title}
                      </Text>
                      {subtitle ? (
                        <Text
                          style={[styles.overlaySub, { color: palette.textSecondary }]}
                          numberOfLines={1}
                        >
                          {subtitle}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.rightWrap}>
                      {rightElement}
                      <SpringPressable onPress={attemptClose} style={styles.navIconBtn}>
                        <X size={20} color={palette.textPrimary} />
                      </SpringPressable>
                    </View>
                  </>
                ) : (
                  <>
                    <SpringPressable onPress={attemptClose} style={styles.navIconBtn}>
                      <ArrowLeft size={20} color={palette.textPrimary} />
                    </SpringPressable>
                    <View style={styles.headerTitleWrap}>
                      <Text
                        style={[styles.overlayTitle, { color: palette.textPrimary }]}
                        numberOfLines={1}
                      >
                        {title}
                      </Text>
                      {subtitle ? (
                        <Text
                          style={[styles.overlaySub, { color: palette.textSecondary }]}
                          numberOfLines={1}
                        >
                          {subtitle}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.rightWrap}>{rightElement}</View>
                  </>
                )}
              </View>
            )}

            <View style={{ flex: 1 }}>
              {typeof children === 'function'
                ? children({ close: performClose, attemptClose })
                : children}
            </View>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tabViewport: {
    flex: 1,
    overflow: 'hidden',
  },
  tabInner: {
    flex: 1,
  },
  pushHost: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  pushScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#1E1D20',
  },
  pushPanel: {
    flex: 1,
  },
  overlayRoot: {
    flex: 1,
    position: 'relative',
  },
  overlayBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#1E1D20',
  },
  overlayCenterWrap: {
    flex: 1,
    alignItems: 'center',
  },
  overlayPanel: {
    width: '100%',
    maxWidth: 480,
    flex: 1,
    overflow: 'hidden',
  },
  overlayHeader: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  navIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleWrap: {
    flex: 1,
  },
  overlayTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  overlaySub: {
    fontSize: 12,
    marginTop: 1,
  },
  rightWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 36,
    justifyContent: 'flex-end',
  },
});

export default FullScreenSlideOverlay;
