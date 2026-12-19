import React, { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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
  ArrowRight,
  CalendarCheck2,
  ChevronRight,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { PawlyEmptyState } from '@/components/ui/PawlyEmptyState';
import { CareCalendarPanel, parseIsoDate, PAWLY_TODAY_ISO } from '@/components/CareCalendarPanel';
import { CareProgressStrip } from '@/components/CareProgressStrip';
import { CareTaskCard } from '@/components/CareTaskCard';
import { SwipeableTaskRow } from '@/components/SwipeableTaskRow';
import { FloatingUndoToast } from '@/components/FloatingUndoToast';
import { CaregiverSocialSheet } from '@/components/CaregiverSocialSheet';
import {
  DirectionalTabScene,
  FullScreenSlideOverlay,
} from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { PawlySelect, PawlySelectOption } from '@/components/PawlySelect';
import { SlidingPillTabs, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import {
  ActivityFeedItem,
  CareTask,
  FamilyMember,
  usePetStore,
} from '@/store/usePetStore';

type CareSegment = 'schedule' | 'family';
type TaskFilterTab = 'all' | 'high' | 'medium' | 'low' | 'done';

function resolvePriorityLevel(priority?: CareTask['priority']): 'high' | 'medium' | 'low' {
  if (priority === 'high' || priority === 'urgent') return 'high';
  if (priority === 'low') return 'low';
  return 'medium';
}
type ActivitySortKey = 'newest' | 'oldest' | 'pet' | 'caregiver';

const ACTIVITY_SORT_OPTIONS: PawlySelectOption<ActivitySortKey>[] = [
  { key: 'newest', label: 'Newest first' },
  { key: 'oldest', label: 'Oldest first' },
  { key: 'pet', label: 'By pet' },
  { key: 'caregiver', label: 'By caregiver' },
];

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
    deleteActivityLog,
    restoreActivityLog,
    updateFamilyMemberRole,
    updateFamilyMemberStatus,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const [segment, setSegment] = useState<CareSegment>('schedule');
  const [selectedDate, setSelectedDate] = useState<string>(PAWLY_TODAY_ISO);
  const [filterTab, setFilterTab] = useState<TaskFilterTab>('all');
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);
  const [undoToast, setUndoToast] = useState<UndoPayload | null>(null);

  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [activityQuery, setActivityQuery] = useState('');
  const [activitySort, setActivitySort] = useState<ActivitySortKey>('newest');
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [undoActivityToast, setUndoActivityToast] = useState<{
    item: ActivityFeedItem;
    index: number;
    stamp: number;
  } | null>(null);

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

  // Summary counts matching the Schedule filter bar: All / High / Medium / Low / Done
  const filterCounts = useMemo(() => {
    let high = 0;
    let medium = 0;
    let low = 0;
    let done = 0;

    dateScopedTasks.forEach((task) => {
      const finished = isTaskCompletedForScope(task);
      if (finished) {
        done += 1;
      } else {
        const lvl = resolvePriorityLevel(task.priority);
        if (lvl === 'high') high += 1;
        else if (lvl === 'low') low += 1;
        else medium += 1;
      }
    });

    return {
      all: dateScopedTasks.length,
      high,
      medium,
      low,
      done,
    };
  }, [dateScopedTasks, scopedIds]);

  const visibleTasks = useMemo(() => {
    const filtered = dateScopedTasks.filter((task) => {
      const finished = isTaskCompletedForScope(task);
      const lvl = resolvePriorityLevel(task.priority);
      if (filterTab === 'done') return finished;
      if (filterTab === 'high') return !finished && lvl === 'high';
      if (filterTab === 'medium') return !finished && lvl === 'medium';
      if (filterTab === 'low') return !finished && lvl === 'low';
      return true;
    });

    const rank = { high: 0, medium: 1, low: 2 } as const;
    return [...filtered].sort((a, b) => {
      const aDone = isTaskCompletedForScope(a) ? 1 : 0;
      const bDone = isTaskCompletedForScope(b) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const aRank = rank[resolvePriorityLevel(a.priority)];
      const bRank = rank[resolvePriorityLevel(b.priority)];
      if (aRank !== bRank) return aRank - bRank;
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

  const handleDeleteActivity = (item: ActivityFeedItem) => {
    const idx = activityFeed.findIndex((a) => a.id === item.id);
    deleteActivityLog(item.id);
    setUndoActivityToast({ item, index: idx, stamp: Date.now() });
  };

  const handleUndoActivity = () => {
    if (!undoActivityToast) return;
    restoreActivityLog(undoActivityToast.item, undoActivityToast.index);
    setUndoActivityToast(null);
  };

  const modalActivities = useMemo(() => {
    const q = activityQuery.trim().toLowerCase();
    const list = filteredActivity.filter((item) => {
      if (!q) return true;
      const pet = activePets.find((p) => p.id === item.petId);
      return (
        item.actorName.toLowerCase().includes(q) ||
        item.action.toLowerCase().includes(q) ||
        (pet?.name.toLowerCase().includes(q) ?? false)
      );
    });
    if (activitySort === 'oldest') {
      return [...list].reverse();
    }
    if (activitySort === 'pet') {
      return [...list].sort((a, b) => {
        const pa = activePets.find((p) => p.id === a.petId)?.name ?? '';
        const pb = activePets.find((p) => p.id === b.petId)?.name ?? '';
        return pa.localeCompare(pb);
      });
    }
    if (activitySort === 'caregiver') {
      return [...list].sort((a, b) => a.actorName.localeCompare(b.actorName));
    }
    return list;
  }, [filteredActivity, activityQuery, activitySort, activePets]);

  const homeActivityPreview = useMemo(
    () => filteredActivity.slice(0, 5),
    [filteredActivity]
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
    { key: 'high', label: 'High', count: filterCounts.high },
    { key: 'medium', label: 'Medium', count: filterCounts.medium },
    { key: 'low', label: 'Low', count: filterCounts.low },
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
                style={{ marginHorizontal: -PawlySpacing.lg }}
                contentContainerStyle={[
                  styles.filterRow,
                  { paddingHorizontal: PawlySpacing.lg },
                ]}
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
                            : palette.mode === 'dark'
                            ? palette.surface
                            : '#FFFFFF',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterLabel,
                          { color: active ? '#FFFFFF' : palette.textPrimary },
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
                      ? palette.surfaceMuted
                      : palette.surface;

                    return (
                      <StaggerCard key={task.id} index={idx}>
                        <SwipeableTaskRow
                          onDelete={() => handleDeleteTask(task)}
                          onComplete={() => handleToggleAllTask(task, taskScopedIds)}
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
                            onDeleteTask={() => handleDeleteTask(task)}
                          />
                        </SwipeableTaskRow>
                      </StaggerCard>
                    );
                  })}
                </View>
              ) : (
                <PawlyEmptyState
                  icon={
                    <CalendarCheck2
                      size={24}
                      color={PawlyColors.primaryPressed}
                      strokeWidth={2}
                    />
                  }
                  title={`No ${filterTab === 'all' ? '' : `${filterTab} `}tasks for this day`}
                  description="Switch filters or add a new routine reminder."
                  actionLabel="Add Care Task"
                  onAction={() =>
                    router.push({
                      pathname: '/care/task-form',
                      params: { date: selectedDate },
                    } as Href)
                  }
                />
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
                      <Animated.View layout={LinearTransition.duration(180)}>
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
                                  backgroundColor: PawlyColors.primary,
                                  borderColor: PawlyColors.primary,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.roleBtnText,
                                  { color: '#FFFFFF' },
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

              {/* Household Activity (Max 5 items, swipe to delete, More -> left-to-right list) */}
              <View style={styles.subHeaderRow}>
                <Text style={[styles.subSectionTitle, { color: palette.textPrimary }]}>
                  Household Activity
                </Text>
              </View>

              {homeActivityPreview.length > 0 ? (
                <View style={{ gap: 8 }}>
                  <GlassSurface
                    variant="card"
                    borderRadius={20}
                    bordered={false}
                    contentStyle={styles.timelineCard}
                  >
                    {homeActivityPreview.map((item, idx) => {
                      const pet = activePets.find((p) => p.id === item.petId);
                      const isLast = idx === homeActivityPreview.length - 1;
                      return (
                        <SwipeableTaskRow
                          key={item.id}
                          onDelete={() => handleDeleteActivity(item)}
                          dropletColor={
                            palette.mode === 'dark'
                              ? 'rgba(32, 32, 40, 0.80)'
                              : 'rgba(255, 255, 255, 0.76)'
                          }
                        >
                          <View
                            style={[
                              styles.timelineItem,
                              {
                                backgroundColor:
                                  palette.mode === 'dark'
                                    ? 'rgba(30, 30, 37, 0.96)'
                                    : '#FFFFFF',
                              },
                            ]}
                          >
                            <View style={styles.timelineTrackCol}>
                              <View
                                style={[
                                  styles.timelineDot,
                                  { backgroundColor: PawlyColors.primary },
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
                        </SwipeableTaskRow>
                      );
                    })}
                  </GlassSurface>

                  {filteredActivity.length > 5 && (
                    <SpringPressable
                      onPress={() => setActivityModalOpen(true)}
                      style={styles.moreLinkBtn}
                    >
                      <Text style={[styles.moreLinkText, { color: palette.inkDark }]}>
                        More
                      </Text>
                      <ArrowRight size={15} color={palette.inkDark} />
                    </SpringPressable>
                  )}
                </View>
              ) : (
                <GlassSurface
                  variant="card"
                  borderRadius={20}
                  contentStyle={styles.timelineCard}
                >
                  <Text
                    style={[
                      styles.emptyActivityText,
                      { color: palette.textSecondary },
                    ]}
                  >
                    No recent activity for the selected pet yet.
                  </Text>
                </GlassSurface>
              )}
            </Animated.View>
          )}
        </ScrollView>

        {/* Bottom Floating Undo Popup (Schedule Tasks) */}
        <FloatingUndoToast
          visible={segment === 'schedule' && Boolean(undoToast)}
          toastKey={undoToast?.stamp}
          message={undoToast?.type === 'delete' ? 'Task deleted' : 'Task completed'}
          variant={undoToast?.type === 'delete' ? 'delete' : 'complete'}
          onUndo={handleUndo}
          onDismiss={() => setUndoToast(null)}
          bottomOffset={Math.max(insets.bottom, 12) + 84}
        />

        {/* Bottom Floating Undo Popup (Family Activities) */}
        <FloatingUndoToast
          visible={segment === 'family' && !activityModalOpen && Boolean(undoActivityToast)}
          toastKey={undoActivityToast?.stamp}
          message="Activity deleted"
          variant="delete"
          onUndo={handleUndoActivity}
          onDismiss={() => setUndoActivityToast(null)}
          bottomOffset={Math.max(insets.bottom, 12) + 84}
        />

        {/* Full-Screen Household Activity List Overlay (slides in LEFT -> RIGHT) */}
        <FullScreenSlideOverlay
          visible={activityModalOpen}
          direction="left-to-right"
          title="Household Activity"
          onClose={() => {
            setSortDropdownOpen(false);
            setActivityModalOpen(false);
          }}
        >
          {() => (
            <View style={{ flex: 1 }}>
              <PawlyAmbientBackground />

              <View style={styles.activityModalTop}>
                {/* Search Bar at the very top */}
                <GlassSurface
                  variant="pill"
                  borderRadius={22}
                  contentStyle={styles.activitySearchInner}
                >
                  <Search size={17} color={palette.textMuted} strokeWidth={2} />
                  <TextInput
                    value={activityQuery}
                    onChangeText={setActivityQuery}
                    placeholder="Search activities..."
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.activitySearchInput,
                      { color: palette.textPrimary },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                    ]}
                  />
                </GlassSurface>

                {/* Dropdown Sort right below Search */}
                <PawlySelect
                  label="Sort"
                  options={ACTIVITY_SORT_OPTIONS}
                  value={activitySort}
                  open={sortDropdownOpen}
                  onToggleOpen={() => setSortDropdownOpen((prev) => !prev)}
                  onChange={setActivitySort}
                />
              </View>

              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.activityModalList}
                showsVerticalScrollIndicator={false}
              >
                {modalActivities.length > 0 ? (
                  <GlassSurface
                    variant="card"
                    borderRadius={20}
                    bordered={false}
                    contentStyle={styles.timelineCard}
                  >
                    {modalActivities.map((item, idx) => {
                      const pet = activePets.find((p) => p.id === item.petId);
                      const isLast = idx === modalActivities.length - 1;
                      return (
                        <SwipeableTaskRow
                          key={item.id}
                          onDelete={() => handleDeleteActivity(item)}
                          dropletColor={
                            palette.mode === 'dark'
                              ? 'rgba(32, 32, 40, 0.80)'
                              : 'rgba(255, 255, 255, 0.76)'
                          }
                        >
                          <View
                            style={[
                              styles.timelineItem,
                              {
                                backgroundColor:
                                  palette.mode === 'dark'
                                    ? 'rgba(30, 30, 37, 0.96)'
                                    : '#FFFFFF',
                              },
                            ]}
                          >
                            <View style={styles.timelineTrackCol}>
                              <View
                                style={[
                                  styles.timelineDot,
                                  { backgroundColor: PawlyColors.primary },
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
                        </SwipeableTaskRow>
                      );
                    })}
                  </GlassSurface>
                ) : (
                  <GlassSurface variant="card" borderRadius={18} contentStyle={styles.timelineCard}>
                    <Text
                      style={[
                        styles.emptyActivityText,
                        { color: palette.textSecondary },
                      ]}
                    >
                      No matching activities
                    </Text>
                  </GlassSurface>
                )}
              </ScrollView>

              <FloatingUndoToast
                visible={activityModalOpen && Boolean(undoActivityToast)}
                toastKey={undoActivityToast?.stamp}
                message="Activity deleted"
                variant="delete"
                onUndo={handleUndoActivity}
                onDismiss={() => setUndoActivityToast(null)}
              />
            </View>
          )}
        </FullScreenSlideOverlay>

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
    borderRadius: PawlyRadius.pill,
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
  activityStack: {
    gap: 8,
  },
  activityCardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  moreLinkBtn: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  moreLinkText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  activityModalTop: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 10,
    paddingBottom: 8,
    gap: 10,
  },
  activitySearchInner: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  activitySearchInput: {
    flex: 1,
    fontSize: 14.5,
  },
  activityModalList: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 4,
    paddingBottom: 100,
    gap: 8,
  },
});
