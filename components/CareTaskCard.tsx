/* Lucian UX/UI Prompt #014 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#014 */
import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  Calendar,
  Check,
  CornerUpRight,
  Flag,
  Paperclip,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { formatShortDateHeader } from '@/components/CareCalendarPanel';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
} from '@/constants/theme';
import { CareTask, PetProfile, usePetStore } from '@/store/usePetStore';

function formatTime12h(timeSlot: string): string {
  const match = timeSlot.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return timeSlot;
  const h24 = Number(match[1]);
  const m = match[2];
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${m} ${suffix}`;
}

interface CareTaskCardProps {
  task: CareTask;
  taskPets: PetProfile[];
  onToggleAllPets: () => void;
  onTogglePet: (petId: string) => void;
  onEditTask: () => void;
}

/**
 * Clean reference-inspired Care Task Card:
 * White priority/status pill badge, top-right large completion circle,
 * bold title, date-time line, overlapping pet footer + expandable portion checklist.
 */
export function CareTaskCard({
  task,
  taskPets,
  onToggleAllPets,
  onTogglePet,
  onEditTask,
}: CareTaskCardProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';

  const [expanded, setExpanded] = useState(false);

  const doneCount = taskPets.filter((p) => Boolean(task.completedByPet[p.id])).length;
  const allDone = taskPets.length > 0 && doneCount === taskPets.length;
  const isUrgent = (task.priority ?? 'normal') === 'urgent';

  const strikeProgress = useSharedValue(allDone ? 1 : 0);
  const ringScale = useSharedValue(1);

  useEffect(() => {
    strikeProgress.value = withTiming(allDone ? 1 : 0, { duration: 240 });
    ringScale.value = withSpring(allDone ? 1.06 : 1, { damping: 14, stiffness: 260 });
  }, [allDone, strikeProgress, ringScale]);

  const strikeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: strikeProgress.value }],
    opacity: strikeProgress.value,
  }));

  const circleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
  }));

  const cardBg = allDone
    ? isDark
      ? 'rgba(26, 26, 32, 0.66)'
      : 'rgba(255, 255, 255, 0.58)'
    : isDark
    ? 'rgba(32, 32, 40, 0.80)'
    : 'rgba(255, 255, 255, 0.76)';

  const cardBorder = allDone
    ? palette.border
    : isUrgent
    ? isDark
      ? '#553621'
      : PawlyColors.borderWarm
    : palette.border;

  const dateLine = `${formatShortDateHeader(task.scheduledDate)} - ${formatTime12h(
    task.timeSlot
  )}${task.durationLabel ? ` • ${task.durationLabel}` : ''}`;

  const namesSummary =
    taskPets.length === 1
      ? `${taskPets[0].name} • ${task.portionNotes[taskPets[0].id] || 'Routine'}`
      : taskPets.map((p) => p.name).join(', ');

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(18).stiffness(200)}
      style={[
        styles.card,
        PawlyShadow.card,
        {
          backgroundColor: cardBg,
          borderWidth: 0,
        },
        Platform.OS === 'web' &&
          ({
            WebkitBackdropFilter: 'blur(18px) saturate(165%)',
            backdropFilter: 'blur(18px) saturate(165%)',
          } as object),
      ]}
    >
      {/* Top Row: Floating White Pill Badge + Large Circular Checkbox */}
      <View style={styles.topRow}>
        <SpringPressable
          onPress={() => setExpanded((e) => !e)}
          scaleTo={0.97}
          style={styles.topLeftTap}
        >
          <View
            style={[
              styles.priorityPill,
              PawlyShadow.card,
              {
                backgroundColor: isDark && !isUrgent && !allDone ? palette.surfaceMuted : '#FFFFFF',
                borderColor: isDark ? 'transparent' : PawlyColors.neutral30,
              },
            ]}
          >
            {allDone ? (
              <>
                <Check size={12.5} color={PawlyColors.vetVerifiedText} strokeWidth={2.8} />
                <Text style={[styles.priorityText, { color: PawlyColors.vetVerifiedText }]}>
                  Done
                </Text>
              </>
            ) : isUrgent ? (
              <>
                <Flag
                  size={12}
                  color={PawlyColors.lostBorder}
                  fill={PawlyColors.lostBorder}
                />
                <Text style={[styles.priorityText, { color: PawlyColors.inkDark }]}>
                  Urgent
                </Text>
              </>
            ) : (
              <>
                <Flag
                  size={12}
                  color={PawlyColors.primaryPressed}
                  fill={PawlyColors.primaryPressed}
                />
                <Text style={[styles.priorityText, { color: PawlyColors.inkDark }]}>
                  Normal
                </Text>
              </>
            )}
          </View>
        </SpringPressable>

        {/* Top-right Circular Checkbox Ring */}
        <SpringPressable
          onPress={onToggleAllPets}
          scaleTo={0.86}
          accessibilityLabel={
            allDone ? `Unmark ${task.title}` : `Complete ${task.title}`
          }
          style={styles.circleHitArea}
        >
          <Animated.View
            style={[
              styles.checkCircle,
              circleAnimStyle,
              allDone
                ? {
                    backgroundColor: PawlyColors.vetVerifiedText,
                    borderColor: PawlyColors.vetVerifiedText,
                  }
                : {
                    borderColor: isUrgent
                      ? PawlyColors.primaryPressed
                      : isDark
                      ? 'rgba(255,255,255,0.65)'
                      : 'rgba(30,29,32,0.42)',
                    backgroundColor: 'transparent',
                  },
            ]}
          >
            {allDone && <Check size={15} color="#FFFFFF" strokeWidth={3} />}
          </Animated.View>
        </SpringPressable>
      </View>

      {/* Title & Calendar Date-Time Row */}
      <SpringPressable
        onPress={() => setExpanded((e) => !e)}
        scaleTo={0.99}
        style={styles.middleBlock}
      >
        <View style={styles.titleWrap}>
          <Text
            style={[
              styles.title,
              { color: allDone ? palette.textMuted : palette.textPrimary },
            ]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.strikeLine,
              { backgroundColor: palette.textMuted },
              strikeStyle,
            ]}
          />
        </View>

        <View style={styles.dateRow}>
          <Calendar size={13.5} color={palette.textSecondary} strokeWidth={2} />
          <Text style={[styles.dateText, { color: palette.textSecondary }]}>
            {dateLine}
          </Text>
        </View>
      </SpringPressable>

      {/* Footer Row: Pet Avatars + Names on Left | Share/Edit Arrow & Notes Count on Right */}
      <View style={styles.footerRow}>
        <SpringPressable
          onPress={() => setExpanded((e) => !e)}
          scaleTo={0.98}
          style={styles.footerLeft}
        >
          <View style={styles.avatarStack}>
            {taskPets.slice(0, 3).map((pet, idx) => (
              <View
                key={pet.id}
                style={[
                  styles.miniAvatarWrap,
                  { borderColor: cardBg },
                  idx > 0 && { marginLeft: -8 },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={24}
                  ringWidth={1.4}
                  lostMode={pet.lostMode}
                />
              </View>
            ))}
          </View>
          <Text
            style={[styles.footerNames, { color: palette.textPrimary }]}
            numberOfLines={1}
          >
            {namesSummary}
          </Text>
        </SpringPressable>

        <View style={styles.footerRight}>
          <SpringPressable
            onPress={onEditTask}
            scaleTo={0.88}
            style={styles.footerIconBtn}
            accessibilityLabel={`Edit ${task.title}`}
          >
            <CornerUpRight size={16} color={palette.textSecondary} strokeWidth={2} />
          </SpringPressable>

          <SpringPressable
            onPress={() => setExpanded((e) => !e)}
            scaleTo={0.88}
            style={styles.attachBadgeBtn}
            accessibilityLabel={`Show ${taskPets.length} pet portions`}
          >
            <Paperclip size={14} color={palette.textSecondary} strokeWidth={2} />
            <Text style={[styles.attachCount, { color: palette.textSecondary }]}>
              {doneCount}/{taskPets.length}
            </Text>
          </SpringPressable>
        </View>
      </View>

      {/* Expandable Inline Per-Pet Portion Checklist */}
      {expanded && (
        <Animated.View
          entering={FadeIn.duration(180)}
          style={[styles.expandedBox, { borderTopColor: palette.border }]}
        >
          {taskPets.map((pet) => {
            const petDone = Boolean(task.completedByPet[pet.id]);
            return (
              <SpringPressable
                key={pet.id}
                onPress={() => onTogglePet(pet.id)}
                scaleTo={0.98}
                style={[
                  styles.petCheckRow,
                  {
                    backgroundColor: petDone
                      ? palette.surfaceWarm
                      : palette.background,
                    borderColor: petDone
                      ? PawlyColors.borderWarm
                      : palette.border,
                  },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={28}
                  ringWidth={1.5}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.petCheckName, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {pet.name}
                  </Text>
                  <Text
                    style={[styles.petCheckNote, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    {task.portionNotes[pet.id] || 'Standard routine'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.miniCheckCircle,
                    {
                      borderColor: petDone
                        ? PawlyColors.primary
                        : palette.textMuted,
                      backgroundColor: petDone
                        ? PawlyColors.primary
                        : palette.surface,
                    },
                  ]}
                >
                  {petDone && <Check size={11.5} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </SpringPressable>
            );
          })}
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topLeftTap: {
    alignSelf: 'flex-start',
  },
  priorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5.5,
    borderRadius: 11,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  circleHitArea: {
    padding: 2,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleBlock: {
    gap: 6,
  },
  titleWrap: {
    alignSelf: 'flex-start',
    position: 'relative',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17.5,
    fontWeight: '700',
    letterSpacing: -0.35,
  },
  strikeLine: {
    position: 'absolute',
    left: -1,
    right: -1,
    height: 1.8,
    borderRadius: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
  },
  footerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatarWrap: {
    borderRadius: 13,
    borderWidth: 1.5,
  },
  footerNames: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  footerIconBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  attachCount: {
    fontSize: 12.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  expandedBox: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 7,
  },
  petCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 13,
    borderWidth: 1,
  },
  petCheckName: {
    fontSize: 13,
    fontWeight: '700',
  },
  petCheckNote: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  miniCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CareTaskCard;
