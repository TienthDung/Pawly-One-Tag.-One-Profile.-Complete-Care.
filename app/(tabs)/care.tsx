/* Lucian UX/UI Prompt #285 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#285 */
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  CalendarCheck2,
  ChevronRight,
  Plus,
  UserPlus,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { CareCalendarPanel, parseIsoDate, PAWLY_TODAY_ISO } from '@/components/CareCalendarPanel';
import { CareProgressStrip } from '@/components/CareProgressStrip';
import { CareTaskCard } from '@/components/CareTaskCard';
import { SwipeableTaskRow } from '@/components/SwipeableTaskRow';
import { FloatingUndoToast } from '@/components/FloatingUndoToast';
import { CaregiverSocialSheet } from '@/components/CaregiverSocialSheet';
import { DirectionalTabScene } from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { SlidingPillTabs, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { CareTask, FamilyMember, usePetStore } from '@/store/usePetStore';

type CareSegment = 'schedule' | 'family';
type TaskFilterTab = 'all' | 'urgent' | 'normal' | 'done';

type UndoPayload =
  | {
      type: 'complete';
      taskId: string;
      previousState: Record<string, boolean>;
      stamp: number;
    }
  | {
      type: 'delete';
      task: CareTask;
      index: number;
      stamp: number;
    };

function PendingPulsePill() {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.45, { duration: 550 }),
        withTiming(1, { duration: 550 })
      ),
      -1,
      false
    );
  }, [opacity]);

  const pulseStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.statusBadgePending, pulseStyle]}>
      <Text style={styles.statusPendingText}>Pending</Text>
    </Animated.View>
  );
}

export default function CareTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    careTasks,
    familyMembers,
    activityFeed,
    settings,
    toggleCareTaskCheckIn,
    toggleCareTaskAllPets,
    restoreCareTaskCheckIns,
    deleteCareTask,
    restoreCareTask,
    updateFamilyMemberRole,
    updateFamilyMemberStatus,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const [segment, setSegment] = useState<CareSegment>('schedule');
  const [selectedDate, setSelectedDate] = useState<string>(PAWLY_TODAY_ISO);
  const [filterTab, setFilterTab] = useState<TaskFilterTab>('all');
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);
  const [undoToast, setUndoToast] = useState<UndoPayload | null>(null);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets = useMemo(
    () =>
      selectedPetId === 'all'
        ? activePets
        : activePets.filter((p) => p.id === selectedPetId),
    [activePets, selectedPetId]
  );
  const scopedIds = useMemo(() => new Set(scopedPets.map((p) => p.id)), [scopedPets]);

  useEffect(() => {
    const pendingMembers = familyMembers.filter((m) => m.status === 'pending');
    if (pendingMembers.length === 0) return;
    const timer = setTimeout(() => {
      pendingMembers.forEach((m) => updateFamilyMemberStatus(m.id, 'active'));
    }, 2400);
    return () => clearTimeout(timer);
  }, [familyMembers, updateFamilyMemberStatus]);

  const selectedDayOfWeek = useMemo(() => parseIsoDate(selectedDate).getDay(), [selectedDate]);

  const dateScopedTasks = useMemo(() => {
    return careTasks.filter(
      (t) =>
        (t.scheduledDate === selectedDate || t.daysOfWeek.includes(selectedDayOfWeek)) &&
        t.petIds.some((pid) => scopedIds.has(pid))
    );
  }, [careTasks, selectedDate, selectedDayOfWeek, scopedIds]);

  const isTaskCompletedForScope = (task: CareTask) => {
    const taskScopedIds = task.petIds.filter((pid) => scopedIds.has(pid));
    return (
      taskScopedIds.length > 0 &&
      taskScopedIds.every((pid) => Boolean(task.completedByPet[pid]))
    );
  };

  // Summary counts matching the reference filter bar: All / Urgent / Normal / Done
  const filterCounts = useMemo(() => {
    let urgent = 0;
    let normal = 0;
    let done = 0;

    dateScopedTasks.forEach((task) => {
      const finished = isTaskCompletedForScope(task);
      if (finished) {
        done += 1;
      } else if ((task.priority ?? 'normal') === 'urgent') {
        urgent += 1;
      } else {
        normal += 1;
      }
    });

    return {
      all: dateScopedTasks.length,
      urgent,
      normal,
      done,
    };
  }, [dateScopedTasks, scopedIds]);

  const visibleTasks = useMemo(() => {
    const filtered = dateScopedTasks.filter((task) => {
      const finished = isTaskCompletedForScope(task);
      if (filterTab === 'done') return finished;
      if (filterTab === 'urgent') return !finished && (task.priority ?? 'normal') === 'urgent';
      if (filterTab === 'normal') return !finished && (task.priority ?? 'normal') === 'normal';
      return true;
    });

    return [...filtered].sort((a, b) => {
      const aDone = isTaskCompletedForScope(a) ? 1 : 0;
      const bDone = isTaskCompletedForScope(b) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const aUrg = (a.priority ?? 'normal') === 'urgent' ? 0 : 1;
      const bUrg = (b.priority ?? 'normal') === 'urgent' ? 0 : 1;
      if (aUrg !== bUrg) return aUrg - bUrg;
      return a.timeSlot.localeCompare(b.timeSlot);
    });
  }, [dateScopedTasks, filterTab, scopedIds]);

  const triggerCompleteToast = (task: CareTask, prevMap: Record<string, boolean>) => {
    setUndoToast({
      type: 'complete',
      taskId: task.id,
      previousState: { ...prevMap },
      stamp: Date.now(),
    });
  };

  const handleToggleAllTask = (task: CareTask, taskScopedIds: string[]) => {
    const wasDone = isTaskCompletedForScope(task);
    const snapshot = { ...task.completedByPet };
    toggleCareTaskAllPets(task.id, taskScopedIds);
    if (!wasDone) {
      triggerCompleteToast(task, snapshot);
    } else if (undoToast?.type === 'complete' && undoToast.taskId === task.id) {
      setUndoToast(null);
    }
  };

  const handleToggleSinglePet = (task: CareTask, pid: string) => {
    const snapshot = { ...task.completedByPet };
    const taskScopedIds = task.petIds.filter((id) => scopedIds.has(id));
    const wasThisDone = Boolean(task.completedByPet[pid]);
    const othersDone = taskScopedIds
      .filter((id) => id !== pid)
      .every((id) => Boolean(task.completedByPet[id]));
    toggleCareTaskCheckIn(task.id, pid);
    if (!wasThisDone && othersDone) {
      triggerCompleteToast(task, snapshot);
    }
  };

  const handleDeleteTask = (task: CareTask) => {
    const idx = careTasks.findIndex((t) => t.id === task.id);
    deleteCareTask(task.id);
    setUndoToast({
      type: 'delete',
      task,
      index: idx,
      stamp: Date.now(),
    });
  };

  const handleUndo = () => {
    if (!undoToast) return;
    if (undoToast.type === 'complete') {
      restoreCareTaskCheckIns(undoToast.taskId, undoToast.previousState);
    } else {
      restoreCareTask(undoToast.task, undoToast.index);
    }
    setUndoToast(null);
  };

  const filteredActivity = useMemo(
    () =>
      activityFeed.filter(
        (item) => selectedPetId === 'all' || item.petId === selectedPetId
      ),
    [activityFeed, selectedPetId]
  );

  const selectedCaregiver: FamilyMember | null =
    familyMembers.find((m) => m.id === selectedCaregiverId) ?? null;

  const handleToggleRole = (member: FamilyMember) => {
    if (member.role === 'Owner') return;
    const nextRole = member.role === 'Co-Caregiver' ? 'Pet Sitter' : 'Co-Caregiver';
    updateFamilyMemberRole(member.id, nextRole);
  };

  const filterOptions: { key: TaskFilterTab; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: filterCounts.all },
    { key: 'urgent', label: 'Urgent', count: filterCounts.urgent },
    { key: 'normal', label: 'Normal', count: filterCounts.normal },
    { key: 'done', label: 'Done', count: filterCounts.done },
  ];

  return (
    <DirectionalTabScene tabKey="care">
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <PawlyAmbientBackground />
        {/* Clean Header (no subtitle under title) */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            Care & Family
          </Text>

          <SpringPressable
            style={[styles.primaryActionBtn, PawlyShadow.card]}
            onPress={() =>
              router.push(
                segment === 'schedule'
                  ? ({
                      pathname: '/care/task-form',
                      params: { date: selectedDate },
                    } as Href)
                  : ('/care/invite-family' as Href)
              )
            }
          >
            {segment === 'schedule' ? (
              <Plus size={15.5} color="#FFFFFF" strokeWidth={2.4} />
            ) : (
              <UserPlus size={15} color="#FFFFFF" strokeWidth={2.2} />
            )}
            <Text style={styles.primaryActionText}>
              {segment === 'schedule' ? 'New Task' : 'Invite'}
            </Text>
          </SpringPressable>
        </View>

        <PetContextBar />

        <View style={styles.segmentWrap}>
          <SlidingPillTabs
            options={[
              { key: 'schedule', label: 'Schedule' },
              { key: 'family', label: 'Family Care' },
            ]}
            value={segment}
            onChange={setSegment}
          />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {segment === 'schedule' ? (
            <Animated.View
              key="seg-schedule"
              entering={FadeIn.duration(200)}
              style={styles.sectionStack}
            >
              {/* Single-Line Thin Progress Bar ("0 of 4 done ───") */}
              <CareProgressStrip
                doneCount={filterCounts.done}
                totalCount={filterCounts.all}
              />

              {/* Borderless Sun-Sat Calendar Strip + Expandable Month */}
              <CareCalendarPanel
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                tasks={careTasks}
                scopedPets={scopedPets}
              />

              {/* Status/Priority Filter Pills with Live Counts */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                {filterOptions.map((item) => {
                  const active = filterTab === item.key;
                  return (
                    <SpringPressable
                      key={item.key}
                      onPress={() => setFilterTab(item.key)}
                      scaleTo={0.94}
                      style={[
                        styles.filterPill,
                        {
                          backgroundColor: active
                            ? PawlyColors.primary
                            : palette.surfaceMuted,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterLabel,
                          { color: active ? '#FFFFFF' : palette.textSecondary },
                          active && { fontWeight: '700' },
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text
                        style={[
                          styles.filterCount,
                          {
                            color: active
                              ? 'rgba(255,255,255,0.88)'
                              : palette.textMuted,
                          },
                        ]}
                      >
                        {item.count}
                      </Text>
                    </SpringPressable>
                  );
                })}
              </ScrollView>

              {/* Task Cards List */}
              {visibleTasks.length > 0 ? (
                <View style={styles.listGap}>
                  {visibleTasks.map((task, idx) => {
                    const taskScopedIds = task.petIds.filter((pid) =>
                      scopedIds.has(pid)
                    );
                    const taskPets = taskScopedIds
                      .map((pid) => activePets.find((p) => p.id === pid))
                      .filter((p): p is NonNullable<typeof p> => Boolean(p));
                    const isTaskDone =
                      taskPets.length > 0 &&
                      taskPets.every((p) => Boolean(task.completedByPet[p.id]));
                    const isTaskUrgent = (task.priority ?? 'normal') === 'urgent';
                    const taskCardBg = isTaskDone
                      ? palette.mode === 'dark'
                        ? 'rgba(26, 26, 32, 0.66)'
                        : 'rgba(255, 255, 255, 0.58)'
                      : palette.mode === 'dark'
                      ? 'rgba(32, 32, 40, 0.80)'
                      : 'rgba(255, 255, 255, 0.76)';

                    return (
                      <StaggerCard key={task.id} index={idx}>
                        <SwipeableTaskRow
                          onDelete={() => handleDeleteTask(task)}
                          dropletColor={taskCardBg}
                        >
                          <CareTaskCard
                            task={task}
                            taskPets={taskPets}
                            onToggleAllPets={() =>
                              handleToggleAllTask(task, taskScopedIds)
                            }
                            onTogglePet={(pid) => handleToggleSinglePet(task, pid)}
                            onEditTask={() =>
                              router.push({
                                pathname: '/care/task-form',
                                params: { taskId: task.id },
                              } as Href)
                            }
                          />
                        </SwipeableTaskRow>
                      </StaggerCard>
                    );
                  })}
                </View>
              ) : (
                <GlassSurface variant="card" borderRadius={22} contentStyle={styles.emptyCard}>
                  <View
                    style={[
                      styles.emptyIconCircle,
                      { backgroundColor: palette.surfaceWarm },
                    ]}
                  >
                    <CalendarCheck2
                      size={22}
                      color={PawlyColors.primaryPressed}
                      strokeWidth={2}
                    />
                  </View>
                  <Text style={[styles.emptyTitle, { color: palette.textPrimary }]}>
                    No {filterTab === 'all' ? '' : `${filterTab} `}tasks for this day
                  </Text>
                  <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
                    Try switching filter pills or create a new routine reminder.
                  </Text>
                  <SpringPressable
                    onPress={() =>
                      router.push({
                        pathname: '/care/task-form',
                        params: { date: selectedDate },
                      } as Href)
                    }
                    style={[styles.emptyBtn, PawlyShadow.card]}
                  >
                    <Plus size={15} color="#FFFFFF" />
                    <Text style={styles.emptyBtnText}>Add Care Task</Text>
                  </SpringPressable>
                </GlassSurface>
              )}
            </Animated.View>
          ) : (
            <Animated.View
              key="seg-family"
              entering={FadeIn.duration(200)}
              style={styles.sectionStack}
            >
              {/* Caregivers List */}
              <View style={styles.subHeaderRow}>
                <Text style={[styles.subSectionTitle, { color: palette.textPrimary }]}>
                  Caregivers ({familyMembers.length})
                </Text>
              </View>

              <View style={styles.listGap}>
                {familyMembers.map((member, idx) => {
                  const assignedPets =
                    member.petScope === 'all'
                      ? activePets
                      : activePets.filter((p) => member.petScope.includes(p.id));
                  const isPending = member.status === 'pending';

                  return (
                    <StaggerCard key={member.id} index={idx}>
                      <Animated.View layout={LinearTransition.springify().damping(18)}>
                        <GlassSurface
                          variant="card"
                          borderRadius={20}
                          contentStyle={styles.memberCard}
                        >
                          <View style={styles.memberTopRow}>
                            <SpringPressable
                              onPress={() => setSelectedCaregiverId(member.id)}
                              scaleTo={0.98}
                              style={styles.memberIdentityBtn}
                            >
                              <View style={styles.memberAvatarWrap}>
                                <View
                                  style={[
                                    styles.memberAvatar,
                                    { backgroundColor: member.color },
                                  ]}
                                >
                                  <Text style={styles.memberInitials}>
                                    {member.avatarInitials}
                                  </Text>
                                </View>
                                <View
                                  style={[
                                    styles.presenceDot,
                                    {
                                      borderColor: palette.surface,
                                      backgroundColor: isPending
                                        ? PawlyColors.primaryPressed
                                        : palette.vetVerifiedText,
                                    },
                                  ]}
                                />
                              </View>

                              <View style={{ flex: 1, gap: 2 }}>
                                <View style={styles.memberNameRow}>
                                  <Text
                                    style={[
                                      styles.memberName,
                                      { color: palette.textPrimary },
                                    ]}
                                    numberOfLines={1}
                                  >
                                    {member.name}
                                  </Text>
                                  {isPending && <PendingPulsePill />}
                                </View>
                                <Text
                                  style={[
                                    styles.memberEmail,
                                    { color: palette.textSecondary },
                                  ]}
                                  numberOfLines={1}
                                >
                                  {member.handle ?? member.email}
                                </Text>
                              </View>
                            </SpringPressable>

                            <SpringPressable
                              onPress={() => handleToggleRole(member)}
                              disabled={member.role === 'Owner'}
                              scaleTo={member.role === 'Owner' ? 1 : 0.92}
                              style={[
                                styles.roleBtn,
                                {
                                  backgroundColor:
                                    member.role === 'Owner'
                                      ? palette.surfaceMuted
                                      : '#FFFFFF',
                                  borderColor:
                                    member.role === 'Owner'
                                      ? palette.border
                                      : PawlyColors.borderWarm,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.roleBtnText,
                                  {
                                    color:
                                      member.role === 'Owner'
                                        ? palette.textPrimary
                                        : PawlyColors.primaryPressed,
                                  },
                                ]}
                              >
                                {member.role}
                              </Text>
                            </SpringPressable>
                          </View>

                          <SpringPressable
                            onPress={() => setSelectedCaregiverId(member.id)}
                            scaleTo={0.98}
                            style={[
                              styles.memberBottomRow,
                              { borderTopColor: palette.border },
                            ]}
                          >
                            <View style={styles.assignedPetsLeft}>
                              <View style={styles.assignedStack}>
                                {assignedPets.slice(0, 3).map((pet, pIdx) => (
                                  <View
                                    key={pet.id}
                                    style={[
                                      styles.miniPetWrap,
                                      { borderColor: palette.surface },
                                      pIdx > 0 && { marginLeft: -7 },
                                    ]}
                                  >
                                    <PetAvatar
                                      avatarUri={pet.avatarUri}
                                      presetAvatar={pet.presetAvatar}
                                      avatarIcon={pet.avatarIcon}
                                      accentColor={pet.accentColor}
                                      size={22}
                                      ringWidth={1.2}
                                    />
                                  </View>
                                ))}
                              </View>
                              <Text
                                style={[
                                  styles.scopeText,
                                  { color: palette.textSecondary },
                                ]}
                              >
                                {member.petScope === 'all'
                                  ? `All ${activePets.length} pets`
                                  : assignedPets.map((p) => p.name).join(', ')}
                              </Text>
                            </View>

                            <View style={styles.viewProfileLink}>
                              <Text
                                style={[
                                  styles.viewProfileText,
                                  { color: palette.textMuted },
                                ]}
                              >
                                Profile
                              </Text>
                              <ChevronRight size={14} color={palette.textMuted} />
                            </View>
                          </SpringPressable>
                        </GlassSurface>
                      </Animated.View>
                    </StaggerCard>
                  );
                })}
              </View>

              {/* Household Activity Timeline */}
              <View style={styles.subHeaderRow}>
                <Text style={[styles.subSectionTitle, { color: palette.textPrimary }]}>
                  Household Activity
                </Text>
                <Text style={[styles.subHint, { color: palette.textMuted }]}>
                  {filteredActivity.length} updates
                </Text>
              </View>

              <GlassSurface
                variant="card"
                borderRadius={20}
                contentStyle={styles.timelineCard}
              >
                {filteredActivity.length > 0 ? (
                  filteredActivity.map((item, idx) => {
                    const pet = activePets.find((p) => p.id === item.petId);
                    const isLast = idx === filteredActivity.length - 1;
                    return (
                      <View key={item.id} style={styles.timelineItem}>
                        <View style={styles.timelineTrackCol}>
                          <View
                            style={[
                              styles.timelineDot,
                              {
                                backgroundColor:
                                  pet?.accentColor ?? PawlyColors.primary,
                              },
                            ]}
                          />
                          {!isLast && (
                            <View
                              style={[
                                styles.timelineConnector,
                                { backgroundColor: palette.border },
                              ]}
                            />
                          )}
                        </View>

                        <View style={[styles.timelineBody, !isLast && { paddingBottom: 14 }]}>
                          <View style={styles.timelineTop}>
                            <Text
                              style={[
                                styles.logActor,
                                { color: palette.textPrimary },
                              ]}
                              numberOfLines={1}
                            >
                              {item.actorName}
                            </Text>
                            <Text
                              style={[
                                styles.logTime,
                                { color: palette.textMuted },
                              ]}
                            >
                              {item.timestamp}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.logText,
                              { color: palette.textSecondary },
                            ]}
                          >
                            {item.action}
                            {pet ? ` • ${pet.name}` : ''}
                          </Text>
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <Text
                    style={[
                      styles.emptyActivityText,
                      { color: palette.textSecondary },
                    ]}
                  >
                    No recent activity for the selected pet yet.
                  </Text>
                )}
              </GlassSurface>
            </Animated.View>
          )}
        </ScrollView>

        {/* Bottom Floating Undo Popup (auto-hide 6s or swipe down) */}
        <FloatingUndoToast
          visible={segment === 'schedule' && Boolean(undoToast)}
          toastKey={undoToast?.stamp}
          message={undoToast?.type === 'delete' ? 'Task deleted' : 'Task completed'}
          variant={undoToast?.type === 'delete' ? 'delete' : 'complete'}
          onUndo={handleUndo}
          onDismiss={() => setUndoToast(null)}
          bottomOffset={Math.max(insets.bottom, 12) + 84}
        />

        <CaregiverSocialSheet
          member={selectedCaregiver}
          onClose={() => setSelectedCaregiverId(null)}
        />
      </View>
    </DirectionalTabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
  },
  primaryActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  segmentWrap: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 10,
  },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 14,
    paddingBottom: 140,
  },
  sectionStack: {
    gap: 14,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  filterCount: {
    fontSize: 12.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  listGap: { gap: 11 },
  emptyCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 260,
  },
  emptyBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    height: 40,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subHint: {
    fontSize: 12,
    fontWeight: '500',
  },
  memberCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  memberTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  memberIdentityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  memberAvatarWrap: {
    position: 'relative',
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInitials: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  presenceDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusBadgePending: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: PawlyRadius.pill,
    backgroundColor: 'rgba(245, 146, 69, 0.16)',
  },
  statusPendingText: {
    fontSize: 10,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  memberEmail: {
    fontSize: 12.5,
  },
  roleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5.5,
    borderRadius: 11,
    borderWidth: 1,
  },
  roleBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  memberBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  assignedPetsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  assignedStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniPetWrap: {
    borderRadius: 12,
    borderWidth: 1.5,
  },
  scopeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  viewProfileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewProfileText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timelineCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineTrackCol: {
    width: 14,
    alignItems: 'center',
  },
  timelineDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginTop: 5,
  },
  timelineConnector: {
    width: 1.5,
    flex: 1,
    marginTop: 4,
  },
  timelineBody: {
    flex: 1,
    gap: 2,
  },
  timelineTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  logActor: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  logTime: {
    fontSize: 11.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  logText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  emptyActivityText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 10,
  },
});
