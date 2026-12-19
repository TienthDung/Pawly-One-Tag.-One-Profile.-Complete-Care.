import React, { useEffect, useMemo, useRef } from 'react';
import { PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Check, Trash2 } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

interface FloatingUndoToastProps {
  visible: boolean;
  toastKey?: string | number;
  message: string;
  variant?: 'delete' | 'complete';
  onUndo: () => void;
  onDismiss: () => void;
  durationMs?: number;
  bottomOffset?: number;
}

/**
 * Floating bottom Undo popup notification.
 * Auto-dismisses after 6 seconds or immediately when swiped downward.
 */
export function FloatingUndoToast({
  visible,
  toastKey,
  message,
  variant = 'complete',
  onUndo,
  onDismiss,
  durationMs = 6000,
  bottomOffset = 96,
}: FloatingUndoToastProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';

  const dragY = useSharedValue(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimer();
    if (!visible) return;
    dragY.value = 0;
    timerRef.current = setTimeout(() => {
      onDismissRef.current();
    }, durationMs);
    return clearTimer;
  }, [visible, toastKey, message, durationMs, dragY]);

  const handleDismiss = () => {
    clearTimer();
    onDismissRef.current();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dy > 5 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_evt, gesture) => {
          if (gesture.dy > 0) {
            dragY.value = gesture.dy;
          }
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dy > 22 || gesture.vy > 0.45) {
            dragY.value = withTiming(84, { duration: 150 }, (finished) => {
              if (finished) {
                runOnJS(handleDismiss)();
              }
            });
          } else {
            dragY.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
          }
        },
        onPanResponderTerminate: () => {
          dragY.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
        },
      }),
    [dragY]
  );

  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value }],
    opacity: Math.max(0.2, 1 - dragY.value / 72),
  }));

  if (!visible) return null;

  return (
    <Animated.View
      entering={SlideInDown.duration(190)}
      exiting={SlideOutDown.duration(160)}
      style={[styles.wrap, { bottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.snackbar,
          PawlyShadow.floating,
          Platform.OS === 'web' && ({ userSelect: 'none' } as object),
          {
            backgroundColor: isDark ? '#202127' : '#FFFFFF',
            borderColor: isDark ? '#32333D' : PawlyColors.neutral30,
          },
          dragStyle,
        ]}
      >
        <View style={styles.left}>
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor:
                  variant === 'delete'
                    ? PawlyColors.lostBorder
                    : PawlyColors.vetVerifiedText,
              },
            ]}
          >
            {variant === 'delete' ? (
              <Trash2 size={12} color="#FFFFFF" strokeWidth={2.6} />
            ) : (
              <Check size={12.5} color="#FFFFFF" strokeWidth={3} />
            )}
          </View>
          <Text
            style={[
              styles.msgText,
              { color: isDark ? '#F5F4F6' : PawlyColors.inkDark },
            ]}
            numberOfLines={1}
          >
            {message}
          </Text>
        </View>

        <SpringPressable
          onPress={() => {
            clearTimer();
            onUndo();
          }}
          scaleTo={0.92}
          style={styles.undoBtn}
        >
          <Text style={styles.undoText}>Undo</Text>
        </SpringPressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: PawlySpacing.lg,
    right: PawlySpacing.lg,
    zIndex: 40,
  },
  snackbar: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgText: {
    fontSize: 14,
    fontWeight: '600',
  },
  undoBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  undoText: {
    fontSize: 14,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
});

export default FloatingUndoToast;
