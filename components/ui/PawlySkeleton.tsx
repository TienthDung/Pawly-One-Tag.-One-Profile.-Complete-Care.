import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { getPawlyPalette, PawlyRadius, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

/**
 * Subtle Reanimated shimmer pulse box for unified Apple-style loading states.
 */
export function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const isDark = themeMode === 'dark';
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.45, { duration: 750, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [pulse]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: isDark ? '#2C2C2E' : '#E5E5EA',
        },
        animStyle,
        style,
      ]}
    />
  );
}

/**
 * Skeleton placeholder matching a GroupedRow / list card.
 */
export function SkeletonRow({ showAvatar = true }: { showAvatar?: boolean }) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View style={[styles.rowCard, { backgroundColor: palette.surface }]}>
      {showAvatar ? <SkeletonBox width={44} height={44} borderRadius={22} /> : null}
      <View style={styles.rowTextCol}>
        <SkeletonBox width="58%" height={15} borderRadius={7} />
        <SkeletonBox width="38%" height={12} borderRadius={6} />
      </View>
      <SkeletonBox width={28} height={28} borderRadius={14} />
    </View>
  );
}

/**
 * Skeleton placeholder matching a content card (Task, Health Record, Smart Tag).
 */
export function SkeletonCard() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View style={[styles.card, { backgroundColor: palette.surface }]}>
      <View style={styles.cardHeader}>
        <SkeletonBox width={72} height={22} borderRadius={11} />
        <SkeletonBox width={24} height={24} borderRadius={12} />
      </View>
      <SkeletonBox width="72%" height={18} borderRadius={8} />
      <SkeletonBox width="48%" height={13} borderRadius={6} />
      <View style={styles.cardFooter}>
        <SkeletonBox width={96} height={26} borderRadius={13} />
        <SkeletonBox width={54} height={26} borderRadius={13} />
      </View>
    </View>
  );
}

/**
 * Horizontal pet avatar strip skeleton.
 */
export function SkeletonAvatarStrip({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.avatarRow}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={styles.avatarItem}>
          <SkeletonBox width={56} height={56} borderRadius={28} />
          <SkeletonBox width={36} height={11} borderRadius={5} />
        </View>
      ))}
    </View>
  );
}

/**
 * Full-screen unified skeleton composition.
 */
export function SkeletonScreen({ rows = 3 }: { rows?: number }) {
  return (
    <View style={styles.screenWrap}>
      <SkeletonAvatarStrip />
      {Array.from({ length: rows }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrap: {
    gap: PawlySpacing.md,
    paddingVertical: PawlySpacing.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 6,
  },
  avatarItem: {
    alignItems: 'center',
    gap: 6,
  },
  rowCard: {
    borderRadius: PawlyRadius.card,
    padding: PawlySpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTextCol: {
    flex: 1,
    gap: 8,
  },
  card: {
    borderRadius: PawlyRadius.card,
    padding: PawlySpacing.lg,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
