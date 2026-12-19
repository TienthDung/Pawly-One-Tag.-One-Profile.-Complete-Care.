import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { X } from 'lucide-react-native';
import {
  getPawlyPalette,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
  PawlyTypography,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

/**
 * Unified Apple HIG Detail Bottom Sheet.
 * - Adapts cleanly to phone & tablet (maxWidth: 540pt centered)
 * - Respects Safe Area bottom inset
 * - >= 44pt close touch target + top grabber pill
 * - Smooth non-bouncy withTiming slide animation
 */
export function PawlyBottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  headerRight,
  footer,
  scrollable = true,
  maxHeightRatio = 0.86,
  contentStyle,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  scrollable?: boolean;
  maxHeightRatio?: number;
  contentStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const [mounted, setMounted] = useState(visible);
  const slideOffset = Math.min(winH * 0.7, 520);
  const translateY = useSharedValue(slideOffset);
  const backdropOpacity = useSharedValue(0);

  const finishUnmount = useCallback(() => {
    setMounted(false);
  }, []);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = slideOffset;
      backdropOpacity.value = 0;
      backdropOpacity.value = withTiming(1, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withTiming(0, {
        duration: 240,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });
    } else if (mounted) {
      backdropOpacity.value = withTiming(0, {
        duration: 160,
        easing: Easing.in(Easing.cubic),
      });
      translateY.value = withTiming(
        slideOffset,
        { duration: 190, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(finishUnmount)();
          }
        }
      );
    }
  }, [visible, mounted, slideOffset, translateY, backdropOpacity, finishUnmount]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!mounted) return null;

  const maxH = Math.round(winH * maxHeightRatio);

  return (
    <Modal
      visible={mounted}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Animated.View style={[styles.scrim, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel="Close sheet"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            PawlyShadow.floating,
            {
              backgroundColor: palette.surface,
              maxHeight: maxH,
              paddingBottom: Math.max(insets.bottom, 16),
            },
            sheetStyle,
          ]}
        >
          {/* iOS Grabber Pill */}
          <View style={styles.grabberRow}>
            <View
              style={[
                styles.grabber,
                {
                  backgroundColor:
                    palette.mode === 'dark'
                      ? 'rgba(255, 255, 255, 0.24)'
                      : 'rgba(60, 60, 67, 0.22)',
                },
              ]}
            />
          </View>

          {(title || subtitle || headerRight) && (
            <View
              style={[
                styles.header,
                { borderBottomColor: palette.separator },
              ]}
            >
              <View style={styles.headerTextCol}>
                {subtitle ? (
                  <Text
                    style={[styles.subtitle, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    {subtitle}
                  </Text>
                ) : null}
                {title ? (
                  <Text
                    style={[styles.title, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                ) : null}
              </View>
              <View style={styles.headerActions}>
                {headerRight}
                <Pressable
                  onPress={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  style={({ pressed }) => [
                    styles.closeBtn,
                    { backgroundColor: palette.surfaceMuted },
                    pressed && { opacity: 0.72 },
                  ]}
                >
                  <X size={18} color={palette.textSecondary} strokeWidth={2.3} />
                </Pressable>
              </View>
            </View>
          )}

          {scrollable ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.scrollBody, contentStyle]}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.staticBody, contentStyle]}>{children}</View>
          )}

          {footer ? (
            <View
              style={[styles.footer, { borderTopColor: palette.separator }]}
            >
              {footer}
            </View>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

export const DetailSheet = PawlyBottomSheet;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  sheet: {
    width: '100%',
    maxWidth: PawlyLayout.maxSheetWidth,
    borderTopLeftRadius: PawlyRadius.sheet,
    borderTopRightRadius: PawlyRadius.sheet,
    overflow: 'hidden',
  },
  grabberRow: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    ...PawlyTypography.caption1,
  },
  title: {
    ...PawlyTypography.title3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeBtn: {
    width: PawlyLayout.minTouchTarget,
    height: PawlyLayout.minTouchTarget,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: PawlySpacing.lg,
    gap: PawlySpacing.md,
  },
  staticBody: {
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: PawlySpacing.lg,
  },
  footer: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: PawlySpacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
