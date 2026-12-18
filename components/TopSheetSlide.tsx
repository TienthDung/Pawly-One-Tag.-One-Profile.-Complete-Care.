import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Check, X } from 'lucide-react-native';
import { getPawlyPalette, PawlyColors, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

const SHEET_EASE = Easing.bezier(0.22, 1, 0.36, 1);

interface TopSheetContextValue {
  closeSheet: (onComplete?: () => void) => void;
}

const TopSheetContext = createContext<TopSheetContextValue | null>(null);

export function useTopSheetClose() {
  const ctx = useContext(TopSheetContext);
  return useCallback(
    (onComplete?: () => void) => {
      if (ctx) {
        ctx.closeSheet(onComplete);
      } else if (onComplete) {
        onComplete();
      } else if (router.canGoBack()) {
        router.back();
      }
    },
    [ctx]
  );
}

interface TopSheetSlideProps {
  title: string;
  doneLabel?: string;
  cancelLabel?: string;
  doneDisabled?: boolean;
  onDone: () => boolean | void;
  onCancel?: () => void;
  children: React.ReactNode;
}

/**
 * iOS 26-style rounded floating bottom sheet sliding up from the bottom edge.
 * Features circular glass X (cancel/close) on the left, bold centered title,
 * and circular checkmark (done/confirm) on the right over a soft rounded canvas.
 */
export function TopSheetSlide({
  title,
  doneLabel = 'Done',
  cancelLabel = 'Cancel',
  doneDisabled = false,
  onDone,
  onCancel,
  children,
}: TopSheetSlideProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';

  const slideDist = Math.max(height, 640);
  const translateY = useSharedValue(slideDist);
  const backdropOpacity = useSharedValue(0);
  const closingRef = useRef(false);

  useEffect(() => {
    backdropOpacity.value = withTiming(1, { duration: 220 });
    translateY.value = withTiming(0, {
      duration: 320,
      easing: SHEET_EASE,
    });
  }, [translateY, backdropOpacity]);

  const finishClose = useCallback(
    (onComplete?: () => void) => {
      closingRef.current = false;
      if (onComplete) {
        onComplete();
      } else if (onCancel) {
        onCancel();
      } else if (router.canGoBack()) {
        router.back();
      }
    },
    [onCancel]
  );

  const closeSheet = useCallback(
    (onComplete?: () => void) => {
      if (closingRef.current) return;
      closingRef.current = true;
      backdropOpacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(
        slideDist,
        { duration: 240, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(finishClose)(onComplete);
          }
        }
      );
    },
    [slideDist, translateY, backdropOpacity, finishClose]
  );

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropAnimStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetTopGap = Math.max(insets.top, 14) + 8;

  return (
    <TopSheetContext.Provider value={{ closeSheet }}>
      <View style={styles.viewport}>
        {/* Soft dimmed/frosted backdrop behind the floating rounded sheet */}
        <Animated.View
          style={[
            styles.backdrop,
            {
              backgroundColor: isDark
                ? 'rgba(0, 0, 0, 0.56)'
                : 'rgba(22, 22, 28, 0.22)',
            },
            Platform.OS === 'web' &&
              ({
                WebkitBackdropFilter: 'blur(10px)',
                backdropFilter: 'blur(10px)',
              } as object),
            backdropAnimStyle,
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              triggerHaptic('light');
              closeSheet();
            }}
            accessibilityLabel={cancelLabel}
          />
        </Animated.View>

        {/* Rounded floating sheet rising from the bottom */}
        <Animated.View
          style={[
            styles.sheetContainer,
            {
              marginTop: sheetTopGap,
              backgroundColor: isDark ? '#141418' : '#F3F3F7',
            },
            Platform.OS === 'web' &&
              ({
                boxShadow: isDark
                  ? '0px -12px 36px rgba(0, 0, 0, 0.55)'
                  : '0px -10px 32px rgba(22, 22, 28, 0.14)',
              } as object),
            sheetAnimStyle,
          ]}
        >
          {/* Header Bar: Circular Glass X (Left) | Title (Center) | Circular Check (Right) */}
          <View
            style={[
              styles.headerBar,
              {
                backgroundColor: isDark
                  ? 'rgba(28, 28, 34, 0.72)'
                  : 'rgba(243, 243, 247, 0.78)',
              },
              Platform.OS === 'web' &&
                ({
                  WebkitBackdropFilter: 'blur(18px) saturate(180%)',
                  backdropFilter: 'blur(18px) saturate(180%)',
                } as object),
            ]}
          >
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                closeSheet();
              }}
              style={({ pressed }) => [
                styles.circleBtn,
                styles.closeCircle,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.12)'
                    : 'rgba(255, 255, 255, 0.92)',
                  borderColor: isDark
                    ? 'rgba(255, 255, 255, 0.18)'
                    : 'rgba(255, 255, 255, 0.98)',
                },
                Platform.OS === 'web' &&
                  ({
                    outlineStyle: 'none',
                    WebkitBackdropFilter: 'blur(16px)',
                    backdropFilter: 'blur(16px)',
                    boxShadow: isDark
                      ? '0px 4px 12px rgba(0, 0, 0, 0.3)'
                      : '0px 4px 14px rgba(22, 22, 28, 0.08)',
                  } as object),
                pressed && { transform: [{ scale: 0.92 }], opacity: 0.8 },
              ]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
            >
              <X
                size={20}
                color={isDark ? '#FFFFFF' : '#1A1A1E'}
                strokeWidth={2.2}
              />
            </Pressable>

            <Text
              style={[styles.titleText, { color: palette.textPrimary }]}
              numberOfLines={1}
            >
              {title}
            </Text>

            <Pressable
              onPress={() => {
                if (doneDisabled) return;
                triggerHaptic('success');
                const result = onDone();
                if (result !== false) {
                  closeSheet();
                }
              }}
              disabled={doneDisabled}
              style={({ pressed }) => [
                styles.circleBtn,
                {
                  backgroundColor: doneDisabled
                    ? isDark
                      ? 'rgba(255, 255, 255, 0.16)'
                      : '#C9C9CE'
                    : PawlyColors.primary,
                },
                Platform.OS === 'web' &&
                  ({
                    outlineStyle: 'none',
                    boxShadow: doneDisabled
                      ? 'none'
                      : '0px 4px 14px rgba(245, 146, 69, 0.32)',
                  } as object),
                pressed && !doneDisabled && { transform: [{ scale: 0.92 }], opacity: 0.88 },
              ]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={doneLabel}
            >
              <Check size={20} color="#FFFFFF" strokeWidth={2.6} />
            </Pressable>
          </View>

          <View style={styles.body}>{children}</View>
        </Animated.View>
      </View>
    </TopSheetContext.Provider>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheetContainer: {
    flex: 1,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    overflow: 'hidden',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PawlySpacing.md,
    paddingTop: 14,
    paddingBottom: 12,
    zIndex: 10,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeCircle: {
    borderWidth: 1,
  },
  titleText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    paddingHorizontal: 8,
  },
  body: {
    flex: 1,
  },
});

export default TopSheetSlide;
