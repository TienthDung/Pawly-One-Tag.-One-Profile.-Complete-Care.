import React, { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ArrowUpRight, Clock } from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyShadow,
} from '@/constants/theme';
import { CareTask, PetProfile } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

export interface TaskCardOrigin {
  x: number;
  y: number;
  width: number;
  height: number;
}

function formatDatePill(iso?: string): string {
  if (!iso) return 'Today';
  if (iso === '2026-12-18') return 'Today';
  const [, m, d] = iso.split('-');
  if (!m || !d) return iso;
  return `${d}/${m}`;
}

interface ExpandableTaskCardProps {
  task: CareTask;
  taskPets: PetProfile[];
  allDone: boolean;
  palette: ReturnType<typeof getPawlyPalette>;
  isExpandedSource?: boolean;
  isOtherExpanded?: boolean;
  onExpand: (origin: TaskCardOrigin) => void;
  onQuickToggleAll: () => void;
}

/**
 * Collapsed Daily Checklist Bento Card on Home.
 * Measures its exact screen frame via measureInWindow before morphing into TaskDetailOverlay.
 */
export function ExpandableTaskCard({
  task,
  taskPets,
  allDone,
  palette,
  isExpandedSource = false,
  isOtherExpanded = false,
  onExpand,
  onQuickToggleAll,
}: ExpandableTaskCardProps) {
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withTiming(isOtherExpanded ? 0.97 : 1, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [isOtherExpanded, scale]);

  const depthStyle = useAnimatedStyle(() => ({
    opacity: isExpandedSource ? 0 : 1,
    transform: [{ scale: scale.value }],
  }));

  const visiblePets = taskPets.slice(0, 2);
  const extraCount = Math.max(0, taskPets.length - 2);
  const dateLabel = formatDatePill(task.scheduledDate);

  const handleMeasureAndExpand = () => {
    triggerHaptic('light');
    if (cardRef.current) {
      cardRef.current.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) {
          onExpand({ x, y, width, height });
        } else {
          onExpand({ x: 16, y: 260, width: 340, height: 118 });
        }
      });
    } else {
      onExpand({ x: 16, y: 260, width: 340, height: 118 });
    }
  };

  return (
    <Animated.View style={depthStyle}>
      <View
        ref={cardRef}
        collapsable={false}
        style={[
          styles.card,
          PawlyShadow.card,
          { backgroundColor: palette.surface },
        ]}
      >
        <View style={styles.cardTopRow}>
          <Pressable
            onPress={handleMeasureAndExpand}
            style={({ pressed }) => [
              styles.cardTitleGroup,
              pressed && { opacity: 0.88 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Open ${task.title} details`}
          >
            <View style={styles.timeRow}>
              <Clock size={13.5} color={palette.textPrimary} strokeWidth={2} />
              <Text style={[styles.timeRangeText, { color: palette.textPrimary }]}>
                {task.timeRange ?? task.timeSlot}
              </Text>
            </View>
            <Text
              style={[styles.checklistTitle, { color: palette.textPrimary }]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleMeasureAndExpand}
            style={({ pressed }) => [
              styles.arrowCircle,
              pressed && { opacity: 0.85, transform: [{ scale: 0.94 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Expand ${task.title}`}
            hitSlop={6}
          >
            <ArrowUpRight size={16} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>

        <View style={styles.cardBottomRow}>
          <View style={styles.pillsRow}>
            <Pressable
              onPress={() => {
                triggerHaptic(allDone ? 'light' : 'success');
                onQuickToggleAll();
              }}
              style={({ pressed }) => [
                styles.equalPill,
                styles.primaryPill,
                allDone && { backgroundColor: palette.vetVerifiedText },
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.primaryPillText}>
                {allDone ? 'Done ✓' : dateLabel}
              </Text>
            </Pressable>

            {task.durationLabel ? (
              <View
                style={[
                  styles.equalPill,
                  { backgroundColor: palette.surfaceWarm },
                ]}
              >
                <Text
                  style={[styles.softPillText, { color: palette.textSecondary }]}
                >
                  {task.durationLabel}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.overlapAvatars}>
            {visiblePets.map((pet, i) => (
              <View
                key={pet.id}
                style={[
                  styles.miniAvatarCircle,
                  { borderColor: palette.surface },
                  i > 0 && { marginLeft: -9 },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={26}
                  ringWidth={1.5}
                />
              </View>
            ))}
            {extraCount > 0 && (
              <View
                style={[
                  styles.extraBadge,
                  {
                    backgroundColor: palette.surfaceWarm,
                    borderColor: palette.surface,
                  },
                ]}
              >
                <Text
                  style={[styles.extraBadgeText, { color: palette.textSecondary }]}
                >
                  +{extraCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    paddingVertical: 13,
    paddingHorizontal: 15,
    gap: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitleGroup: {
    flex: 1,
    gap: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeRangeText: {
    fontSize: 12.5,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  checklistTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  equalPill: {
    width: 82,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPill: {
    backgroundColor: PawlyColors.primary,
  },
  primaryPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  softPillText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  overlapAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatarCircle: {
    borderRadius: 14,
    borderWidth: 1.5,
  },
  extraBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -9,
  },
  extraBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});

export default ExpandableTaskCard;
