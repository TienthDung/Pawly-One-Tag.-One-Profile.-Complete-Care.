import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { getPawlyPalette, PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

interface CareProgressStripProps {
  doneCount: number;
  totalCount: number;
}

/**
 * Minimalist single-line task completion bar matching the reference design:
 * "0 of 2 done  •──────────"
 */
export function CareProgressStrip({
  doneCount,
  totalCount,
}: CareProgressStripProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const isAllDone = totalCount > 0 && doneCount >= totalCount;
  const targetRatio =
    totalCount > 0 ? Math.min(1, Math.max(0, doneCount / totalCount)) : 0;

  const progress = useSharedValue(targetRatio);

  useEffect(() => {
    progress.value = withTiming(targetRatio, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [targetRatio, progress]);

  const fillColor = isAllDone ? palette.vetVerifiedText : PawlyColors.primary;

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.max(progress.value * 100, 0)}%`,
  }));

  return (
    <View style={styles.row}>
      <Text style={[styles.countText, { color: palette.textSecondary }]}>
        <Text style={[styles.countBold, { color: palette.textPrimary }]}>
          {doneCount}
        </Text>{' '}
        of {totalCount} done
      </Text>

      <View
        style={[
          styles.track,
          {
            backgroundColor:
              palette.mode === 'dark' ? '#2A2B2E' : PawlyColors.neutral30,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: fillColor },
            barStyle,
          ]}
        >
          <View style={[styles.endCapDot, { backgroundColor: fillColor }]} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 2,
  },
  countText: {
    fontSize: 13.5,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  countBold: {
    fontWeight: '700',
  },
  track: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    justifyContent: 'center',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
    position: 'relative',
    justifyContent: 'center',
  },
  endCapDot: {
    position: 'absolute',
    right: -3,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});

export default CareProgressStrip;
