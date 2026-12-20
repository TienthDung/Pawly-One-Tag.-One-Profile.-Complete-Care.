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

const SHEET_EASE = Easing.bezier(0.16, 1, 0.3, 1);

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
    backdropOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
    translateY.value = withTiming(0, {
      duration: 420,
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
      backdropOpacity.value = withTiming(0, { duration: 240, easing: Easing.in(Easing.cubic) });
      translateY.value = withTiming(
        slideDist,
        { duration: 300, easing: Easing.in(Easing.cubic) },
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
                : 'rgba(0, 0, 0, 0.34)',
            },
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
              backgroundColor: palette.background,
            },
            sheetAnimStyle,
          ]}
        >
          {/* iOS Grabber Pill (36×5pt) */}
          <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 2 }}>
            <View
              style={{
                width: 36,
                height: 5,
                borderRadius: 2.5,
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.24)'
                  : 'rgba(60, 60, 67, 0.22)',
              }}
            />
          </View>
          {/* Header Bar: Circular X (Left) | Title (Center) | Circular Check (Right) */}
          <View
            style={[
              styles.headerBar,
              {
                backgroundColor: palette.background,
              },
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
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
                pressed && { opacity: 0.72 },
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
