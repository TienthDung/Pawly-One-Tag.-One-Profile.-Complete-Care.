import React, { useEffect, useMemo, useRef } from 'react';
import {
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  ArrowUpRight,
  Check,
  Clock,
  Pencil,
  X,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { TaskCardOrigin } from '@/components/ExpandableTaskCard';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { CareTask, PetProfile } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

function formatDatePill(iso?: string): string {
  if (!iso) return 'Today';
  if (iso === '2026-12-18') return 'Today';
  const [, m, d] = iso.split('-');
  if (!m || !d) return iso;
  return `${d}/${m}`;
}

interface TaskDetailOverlayProps {
  visible: boolean;
  origin: TaskCardOrigin | null;
  task: CareTask | null;
  taskPets: PetProfile[];
  palette: ReturnType<typeof getPawlyPalette>;
  onTogglePet: (taskId: string, petId: string) => void;
  onMarkAllDone: (taskId: string, petIds: string[]) => void;
  onEditTask: (taskId: string) => void;
  onCloseComplete: () => void;
}

const OPEN_EASING = Easing.bezier(0.16, 1, 0.3, 1);
const CLOSE_EASING = Easing.out(Easing.cubic);
const OPEN_DURATION = 280;
const CLOSE_DURATION = 220;

/**
 * Shared-Element Detail Overlay morphing smoothly from a Daily Checklist Bento Card
 * to a full-width detail panel, and springing back to the exact origin card rect on close.
 */
export function TaskDetailOverlay({
  visible,
  origin,
  task,
  taskPets,
  palette,
  onTogglePet,
  onMarkAllDone,
  onEditTask,
  onCloseComplete,
}: TaskDetailOverlayProps) {
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();

  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingEditIdRef = useRef<string | null>(null);
  const onCloseRef = useRef(onCloseComplete);
  const onEditRef = useRef(onEditTask);
  onCloseRef.current = onCloseComplete;
  onEditRef.current = onEditTask;

  const targetW = Math.min(winW - 24, 520);
  const targetX = (winW - targetW) / 2;
  const topSafe = Math.max(insets.top, 20) + 12;
  const bottomSafe = Math.max(insets.bottom, 20) + 12;
  const targetH = Math.min(winH - topSafe - bottomSafe, 560);
  const targetY = Math.max(topSafe, (winH - targetH) / 2);

  const startX = origin?.x ?? targetX;
  const startY = origin?.y ?? winH * 0.45;
  const startW = origin?.width ?? targetW;
  const startH = origin?.height ?? 118;

  useEffect(() => {
    if (visible && task && origin) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      closingRef.current = false;
      pendingEditIdRef.current = null;
      progress.value = 0;
      dragY.value = 0;
      progress.value = withTiming(1, {
        duration: OPEN_DURATION,
        easing: OPEN_EASING,
      });
    }
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [visible, task?.id, origin, progress, dragY]);

  const finishClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!closingRef.current) return;
    const editId = pendingEditIdRef.current;
    pendingEditIdRef.current = null;
    closingRef.current = false;
    onCloseRef.current();
    if (editId) {
      // Wait one frame so the native Modal is fully unmounted before pushing /care/task-form
      requestAnimationFrame(() => {
        onEditRef.current(editId);
      });
    }
  };

  const handleClose = (editTaskId?: string) => {
    if (closingRef.current) return;
    closingRef.current = true;
    pendingEditIdRef.current = editTaskId ?? null;
    if (!editTaskId) {
      triggerHaptic('light');
    }
    dragY.value = withTiming(0, { duration: 140, easing: CLOSE_EASING });
    progress.value = withTiming(
      0,
      { duration: CLOSE_DURATION, easing: CLOSE_EASING },
      () => {
        runOnJS(finishClose)();
      }
    );
    // Safety fallback so overlay can never get stuck if animation callback is interrupted
    closeTimerRef.current = setTimeout(() => {
      finishClose();
    }, CLOSE_DURATION + 60);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) =>
          g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2,
        onPanResponderMove: (_evt, g) => {
          if (g.dy > 0) {
            dragY.value = g.dy;
          }
        },
        onPanResponderRelease: (_evt, g) => {
          if (g.dy > 76 || g.vy > 0.65) {
            handleClose();
          } else {
            dragY.value = withSpring(0, { damping: 22, stiffness: 240 });
          }
        },
        onPanResponderTerminate: () => {
          dragY.value = withSpring(0, { damping: 22, stiffness: 240 });
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dragY]
  );

  const backdropStyle = useAnimatedStyle(() => {
    const dragFade = Math.max(0.35, 1 - dragY.value / 320);
    return {
      opacity: progress.value * dragFade,
    };
  });

  const morphCardStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      left: interpolate(p, [0, 1], [startX, targetX]),
      top: interpolate(p, [0, 1], [startY, targetY]) + dragY.value,
      width: interpolate(p, [0, 1], [startW, targetW]),
      height: interpolate(p, [0, 1], [startH, targetH]),
      borderRadius: interpolate(p, [0, 1], [22, 28]),
    };
  });

  const arrowRotStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 45])}deg` }],
    opacity: interpolate(progress.value, [0, 0.45], [1, 0]),
  }));

  const closeIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.35, 0.85], [0, 1]),
    transform: [{ scale: interpolate(progress.value, [0.35, 1], [0.6, 1]) }],
  }));

  const detailFadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.4, 1], [0, 1]),
  }));

  const grabberAnimStyle = useAnimatedStyle(() => ({
    height: interpolate(progress.value, [0, 1], [0, 12]),
    marginBottom: interpolate(progress.value, [0, 1], [0, 6]),
    opacity: interpolate(progress.value, [0.25, 0.85], [0, 1]),
    overflow: 'hidden' as const,
  }));

  const headerZoneAnimStyle = useAnimatedStyle(() => ({
    paddingTop: interpolate(progress.value, [0, 1], [13, 8]),
    paddingBottom: interpolate(progress.value, [0, 1], [13, 12]),
    paddingHorizontal: interpolate(progress.value, [0, 1], [15, 16]),
  }));

  if (!visible || !task || !origin) return null;

  const dateLabel = formatDatePill(task.scheduledDate);
  const petIds = taskPets.map((p) => p.id);
  const doneCount = taskPets.filter((p) => Boolean(task.completedByPet[p.id])).length;
  const allDone = taskPets.length > 0 && doneCount === taskPets.length;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => handleClose()}
    >
      <View style={styles.root}>
        {/* Dimmed Backdrop */}
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => handleClose()}
            accessibilityLabel="Close task details"
          />
        </Animated.View>

        {/* Shared-Element Morphing Panel */}
        <Animated.View
          style={[
            styles.morphPanel,
            PawlyShadow.floating,
            { backgroundColor: palette.surface },
            morphCardStyle,
          ]}
        >
          {/* Draggable Grabber + Continuous Header */}
          <Animated.View
            {...panResponder.panHandlers}
            style={[styles.headerZone, headerZoneAnimStyle]}
          >
            <Animated.View style={[styles.grabberRow, grabberAnimStyle]}>
              <View
                style={[
                  styles.grabber,
                  {
                    backgroundColor:
                      palette.mode === 'dark'
                        ? 'rgba(255,255,255,0.24)'
                        : 'rgba(60,60,67,0.2)',
                  },
                ]}
              />
            </Animated.View>

            <View style={styles.headerTopRow}>
              <View style={styles.titleBlock}>
                <View style={styles.timeRow}>
                  <Clock size={14} color={palette.textPrimary} strokeWidth={2} />
                  <Text style={[styles.timeText, { color: palette.textPrimary }]}>
                    {task.timeRange ?? task.timeSlot}
                  </Text>
                </View>
                <Text
                  style={[styles.titleText, { color: palette.textPrimary }]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
              </View>

              {/* Circular Orange Button morphing from ↗ to ✕ */}
              <Pressable
                onPress={() => handleClose()}
                style={({ pressed }) => [
                  styles.closeCircleBtn,
                  pressed && { opacity: 0.84, transform: [{ scale: 0.94 }] },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={8}
              >
                <Animated.View style={[styles.iconOverlay, arrowRotStyle]}>
                  <ArrowUpRight size={17} color="#FFFFFF" strokeWidth={2.4} />
                </Animated.View>
                <Animated.View style={[styles.iconOverlay, closeIconStyle]}>
                  <X size={17} color="#FFFFFF" strokeWidth={2.6} />
                </Animated.View>
              </Pressable>
            </View>

            <View style={styles.headerMetaRow}>
              <View style={styles.pillsRow}>
                <View
                  style={[
                    styles.equalPill,
                    {
                      backgroundColor: allDone
                        ? palette.vetVerifiedText
                        : PawlyColors.primary,
                    },
                  ]}
                >
                  <Text style={styles.primaryPillText}>
                    {allDone ? 'Done ✓' : dateLabel}
                  </Text>
                </View>

                {task.durationLabel ? (
                  <View
                    style={[
                      styles.equalPill,
                      { backgroundColor: palette.surfaceWarm },
                    ]}
                  >
                    <Text
                      style={[
                        styles.softPillText,
                        { color: palette.textSecondary },
                      ]}
                    >
                      {task.durationLabel}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </Animated.View>

          {/* Staggered Expanded Checklist & Notes */}
          <Animated.View style={[styles.detailContainer, detailFadeStyle]}>
            <View
              style={[styles.divider, { backgroundColor: palette.border }]}
            />

            <ScrollView
              style={styles.detailScroll}
              contentContainerStyle={styles.detailScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Animated.View
                entering={FadeInDown.delay(110).duration(280)}
                style={styles.sectionBlock}
              >
                <View style={styles.sectionLabelRow}>
                  <Text
                    style={[
                      styles.sectionLabel,
                      { color: palette.textSecondary },
                    ]}
                  >
                    PET CHECKLIST
                  </Text>
                  <Text
                    style={[
                      styles.progressBadgeText,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {doneCount}/{taskPets.length} completed
                  </Text>
                </View>

                <View style={styles.petList}>
                  {taskPets.map((pet) => {
                    const done = Boolean(task.completedByPet[pet.id]);
                    const note =
                      task.portionNotes[pet.id] || 'Standard routine';
                    return (
                      <Pressable
                        key={pet.id}
                        onPress={() => {
                          triggerHaptic(done ? 'light' : 'success');
                          onTogglePet(task.id, pet.id);
                        }}
                        style={({ pressed }) => [
                          styles.petRow,
                          {
                            backgroundColor: done
                              ? palette.surfaceWarm
                              : palette.background,
                            borderColor: done
                              ? PawlyColors.borderWarm
                              : palette.border,
                          },
                          pressed && { opacity: 0.85 },
                        ]}
                      >
                        <PetAvatar
                          avatarUri={pet.avatarUri}
                          presetAvatar={pet.presetAvatar}
                          avatarIcon={pet.avatarIcon}
                          accentColor={pet.accentColor}
                          size={38}
                          ringWidth={2}
                        />
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text
                            style={[
                              styles.petName,
                              { color: palette.textPrimary },
                            ]}
                          >
                            {pet.name}
                          </Text>
                          <Text
                            style={[
                              styles.petNote,
                              { color: palette.textSecondary },
                            ]}
                            numberOfLines={2}
                          >
                            {note}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.tickCircle,
                            {
                              borderColor: done
                                ? PawlyColors.primary
                                : palette.textMuted,
                              backgroundColor: done
                                ? PawlyColors.primary
                                : palette.surface,
                            },
                          ]}
                        >
                          {done && (
                            <Check size={14} color="#FFFFFF" strokeWidth={3} />
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </Animated.View>
            </ScrollView>

            {/* Primary Bottom Actions */}
            <Animated.View
              entering={FadeInDown.delay(160).duration(260)}
              style={[
                styles.footerRow,
                { borderTopColor: palette.border },
              ]}
            >
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  handleClose(task.id);
                }}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { backgroundColor: palette.background },
                  pressed && { opacity: 0.78 },
                ]}
              >
                <Pencil size={15} color={palette.textPrimary} strokeWidth={2.2} />
                <Text
                  style={[
                    styles.secondaryBtnText,
                    { color: palette.textPrimary },
                  ]}
                >
                  Edit
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  triggerHaptic(allDone ? 'light' : 'success');
                  onMarkAllDone(task.id, petIds);
                }}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  allDone && { backgroundColor: palette.vetVerifiedText },
                  pressed && { opacity: 0.86 },
                ]}
              >
                <Check size={16} color="#FFFFFF" strokeWidth={2.6} />
                <Text style={styles.primaryBtnText}>
                  {allDone ? 'All Done ✓' : 'Mark All Done'}
                </Text>
              </Pressable>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  morphPanel: {
    position: 'absolute',
    overflow: 'hidden',
  },
  headerZone: {},
  grabberRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  titleText: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.35,
  },
  closeCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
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
  detailContainer: {
    flex: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  detailScroll: {
    flex: 1,
  },
  detailScrollContent: {
    padding: PawlySpacing.lg,
    gap: 16,
  },
  sectionBlock: {
    gap: 8,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  progressBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  petList: {
    gap: 8,
  },
  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
  },
  petName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  petNote: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  tickCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: PawlyRadius.md,
  },
  notesText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  secondaryBtn: {
    minHeight: PawlyLayout.minTouchTarget,
    paddingHorizontal: 16,
    borderRadius: PawlyRadius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1,
    minHeight: PawlyLayout.minTouchTarget,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default TaskDetailOverlay;
