import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  SlideInDown,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Bell,
  Check,
  Clock,
  MessageCircle,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { ExpandableTaskCard, TaskCardOrigin } from '@/components/ExpandableTaskCard';
import { TaskDetailOverlay } from '@/components/TaskDetailOverlay';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { GlassSurface } from '@/components/GlassSurface';
import { HomeHeroCarousel } from '@/components/HomeHeroCarousel';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { SwipeableTaskRow } from '@/components/SwipeableTaskRow';
import { FloatingUndoToast } from '@/components/FloatingUndoToast';
import { DirectionalTabScene, FullScreenSlideOverlay } from '@/components/FullScreenSlide';
import { DropletPressable, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { CareTask, PetProfile, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

type SortOption = 'nearest' | 'latest' | 'pending';

const TODAY_ISO = '2026-12-18';
const MUTED_INK = '#68676B';

function formatDatePill(isoDate: string): string {
  if (isoDate === TODAY_ISO) return 'Today';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}.${m}.${y.slice(2)}`;
}

function AnimatedQrScanButton({ onPress }: { onPress: () => void }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const scanY = useSharedValue(-12);
  const beamOpacity = useSharedValue(0.65);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      scanY.value = 0;
      beamOpacity.value = 0.85;
      return;
    }
    scanY.value = withRepeat(
      withSequence(
        withTiming(12, { duration: 1150, easing: Easing.inOut(Easing.ease) }),
        withTiming(-12, { duration: 1150, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    beamOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1150, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.6, { duration: 1150, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [reducedMotion, scanY, beamOpacity]);

  const beamStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value }],
    opacity: beamOpacity.value,
  }));

  return (
    <DropletPressable
      onPress={() => {
        triggerHaptic('light');
        onPress();
      }}
      onLongPress={onPress}
      accessibilityLabel="Quick scan Smart Tag QR"
      style={styles.qrEtchedBtn}
    >
      <Svg width={44} height={44} viewBox="0 0 40 40" fill="none">
        {/* Solid dark ink corner viewfinder brackets printed onto panel */}
        <Path
          d="M4.5 12V7.2A2.7 2.7 0 0 1 7.2 4.5H12M28 4.5h4.8a2.7 2.7 0 0 1 2.7 2.7V12M35.5 28v4.8a2.7 2.7 0 0 1-2.7 2.7H28M12 35.5H7.2a2.7 2.7 0 0 1-2.7-2.7V28"
          stroke="#141416"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Solid dark ink QR glyph */}
        <Rect
          x={10}
          y={10}
          width={7.6}
          height={7.6}
          rx={1.6}
          stroke="#141416"
          strokeWidth={2}
        />
        <Rect
          x={22.4}
          y={10}
          width={7.6}
          height={7.6}
          rx={1.6}
          stroke="#141416"
          strokeWidth={2}
        />
        <Rect
          x={10}
          y={22.4}
          width={7.6}
          height={7.6}
          rx={1.6}
          stroke="#141416"
          strokeWidth={2}
        />
        <Rect x={22.4} y={22.4} width={3} height={3} rx={0.6} fill="#141416" />
        <Rect x={27} y={22.4} width={3} height={3} rx={0.6} fill="#141416" />
        <Rect x={22.4} y={27} width={3} height={3} rx={0.6} fill="#141416" />
        <Rect x={27} y={27} width={3} height={3} rx={0.6} fill="#141416" />
      </Svg>
      <Animated.View style={[styles.qrLaserBeam, beamStyle]} pointerEvents="none" />
    </DropletPressable>
  );
}

function ChecklistCard({
  task,
  taskPets,
  allDone,
  palette,
  onOpenCheckIn,
  onQuickToggleAll,
}: {
  task: CareTask;
  taskPets: PetProfile[];
  allDone: boolean;
  palette: ReturnType<typeof getPawlyPalette>;
  onOpenCheckIn: () => void;
  onQuickToggleAll: () => void;
}) {
  const visiblePets = taskPets.slice(0, 2);
  const extraCount = Math.max(0, taskPets.length - 2);
  const dateLabel = formatDatePill(task.scheduledDate);

  return (
    <GlassSurface
      variant="card"
      borderRadius={14}
      bordered={false}
      contentStyle={styles.checklistCardInner}
    >
      {/* Top Row: Time & Title stacked closely on left | Circular Orange ↗ Action on top-right */}
      <DropletPressable
        onPress={onOpenCheckIn}
        onLongPress={onOpenCheckIn}
        style={styles.cardTopRow}
        scaleTo={0.975}
      >
        <View style={styles.cardTitleGroup}>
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
        </View>

        <DropletPressable
          onPress={() => {
            triggerHaptic('light');
            onOpenCheckIn();
          }}
          onLongPress={onOpenCheckIn}
          scaleTo={0.9}
          style={styles.arrowCircle}
          accessibilityLabel={`Check in ${task.title}`}
        >
          <ArrowUpRight size={16} color="#FFFFFF" strokeWidth={2.4} />
        </DropletPressable>
      </DropletPressable>

      {/* Bottom Row: Equal-sized Date & Duration Pills | Overlapping Pet Avatars on bottom-right */}
      <View style={styles.cardBottomRow}>
        <View style={styles.pillsRow}>
          <DropletPressable
            onPress={() => {
              triggerHaptic(allDone ? 'light' : 'success');
              onQuickToggleAll();
            }}
            onLongPress={onQuickToggleAll}
            scaleTo={0.93}
            style={[
              styles.equalPill,
              styles.primaryPill,
              allDone && { backgroundColor: palette.vetVerifiedText },
            ]}
          >
            <Text style={styles.primaryPillText}>
              {allDone ? 'Done ✓' : dateLabel}
            </Text>
          </DropletPressable>

          {task.durationLabel ? (
            <View
              style={[
                styles.equalPill,
                { backgroundColor: palette.surfaceWarm },
              ]}
            >
              <Text style={[styles.softPillText, { color: palette.textSecondary }]}>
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
              <Text style={[styles.extraBadgeText, { color: palette.textSecondary }]}>
                +{extraCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </GlassSurface>
  );
}

function TaskCheckInSheetBody({
  task,
  activePets,
  scopedPetIds,
  palette,
  onTogglePet,
  onClose,
}: {
  task: CareTask;
  activePets: PetProfile[];
  scopedPetIds: Set<string>;
  palette: ReturnType<typeof getPawlyPalette>;
  onTogglePet: (taskId: string, petId: string) => void;
  onClose: () => void;
}) {
  const dragY = useSharedValue(0);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) =>
          g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_evt, g) => {
          if (g.dy > 0) dragY.value = g.dy;
        },
        onPanResponderRelease: (_evt, g) => {
          if (g.dy > 52 || g.vy > 0.65) {
            triggerHaptic('light');
            dragY.value = withTiming(220, { duration: 170 }, (finished) => {
              if (finished) runOnJS(onClose)();
            });
          } else {
            dragY.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
          }
        },
        onPanResponderTerminate: () => {
          dragY.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
        },
      }),
    [dragY, onClose]
  );

  const sheetDragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value }],
  }));

  return (
    <Animated.View style={sheetDragStyle} {...panResponder.panHandlers}>
      <GlassSurface
        variant="sheet"
        style={styles.checkInGlassShell}
        contentStyle={styles.checkInGlassInner}
      >
        <Pressable onPress={() => {}} style={{ gap: 12 }}>
          <View style={styles.sheetHandleDark} />
          <View style={styles.sheetHeader}>
            <View>
              <Text style={[styles.sheetTime, { color: palette.textSecondary }]}>
                {formatDatePill(task.scheduledDate)} • {task.timeRange ?? task.timeSlot}
              </Text>
              <Text style={[styles.sheetTitle, { color: palette.textPrimary }]}>
                {task.title}
              </Text>
            </View>
            <DropletPressable onPress={onClose} style={styles.closeIcon} scaleTo={0.88}>
              <X size={20} color={palette.textMuted} />
            </DropletPressable>
          </View>

          <View style={styles.sheetList}>
            {task.petIds
              .filter((pid) => scopedPetIds.has(pid))
              .map((pid) => {
                const pet = activePets.find((p) => p.id === pid);
                if (!pet) return null;
                const done = Boolean(task.completedByPet[pid]);
                return (
                  <DropletPressable
                    key={pid}
                    onPress={() => {
                      triggerHaptic(done ? 'light' : 'success');
                      onTogglePet(task.id, pid);
                    }}
                    onLongPress={() => onTogglePet(task.id, pid)}
                    scaleTo={0.97}
                    style={[
                      styles.checkRow,
                      {
                        backgroundColor:
                          palette.mode === 'dark'
                            ? 'rgba(255,255,255,0.05)'
                            : 'rgba(255,255,255,0.72)',
                        borderColor: palette.border,
                      },
                      done && {
                        backgroundColor: palette.surfaceWarm,
                        borderColor: PawlyColors.primary,
                      },
                    ]}
                  >
                    <PetAvatar
                      avatarUri={pet.avatarUri}
                      presetAvatar={pet.presetAvatar}
                      avatarIcon={pet.avatarIcon}
                      accentColor={pet.accentColor}
                      size={36}
                      ringWidth={2}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.checkPetName, { color: palette.textPrimary }]}>
                        {pet.name}
                      </Text>
                      <Text
                        style={[styles.checkNote, { color: palette.textSecondary }]}
                        numberOfLines={1}
                      >
                        {task.portionNotes[pid] || 'Standard routine'}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.checkBox,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.textMuted,
                        },
                        done && styles.checkBoxDone,
                      ]}
                    >
                      {done && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                    </View>
                  </DropletPressable>
                );
              })}
          </View>
        </Pressable>
      </GlassSurface>
    </Animated.View>
  );
}

const DEFAULT_OWNER_AVATAR = require('@/assets/images/MyAvatar.jpg');

export default function HomeTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    careTasks,
    medicalRecords,
    notificationsInbox,
    user,
    settings,
    toggleCareTaskCheckIn,
    toggleCareTaskAllPets,
    deleteCareTask,
    restoreCareTask,
    chatRooms,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = palette.mode === 'dark';

  const [searchQuery, setSearchQuery] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('nearest');
  const [activeTask, setActiveTask] = useState<CareTask | null>(null);
  const [expandedOrigin, setExpandedOrigin] = useState<TaskCardOrigin | null>(null);
  const pendingReopenRef = useRef<{ task: CareTask; origin: TaskCardOrigin } | null>(null);
  const lastExpandedRef = useRef<{ task: CareTask; origin: TaskCardOrigin } | null>(null);
  const scrollY = useSharedValue(0);

  const handleHomeScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const orangeUnderlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 44], [1, 0], Extrapolation.CLAMP),
  }));

  useFocusEffect(
    useCallback(() => {
      const pending = pendingReopenRef.current;
      if (!pending) return;
      pendingReopenRef.current = null;
      const timer = setTimeout(() => {
        setExpandedOrigin(pending.origin);
        setActiveTask(pending.task);
      }, 180);
      return () => clearTimeout(timer);
    }, [])
  );
  const [deletedToast, setDeletedToast] = useState<{
    task: CareTask;
    index: number;
    stamp: number;
  } | null>(null);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);
  const scopedPetIds = new Set(scopedPets.map((p) => p.id));

  const lostPets = scopedPets.filter((p) => p.lostMode);
  const unreadChats = chatRooms.reduce((sum, r) => sum + r.unreadCount, 0);
  const unreadNotifs =
    notificationsInbox.filter((n) => !n.read).length + (lostPets.length > 0 ? 1 : 0);

  // Filtered + Always sorted nearest date/time first on Home
  const nearestTasks = useMemo(() => {
    const filtered = careTasks.filter((t) => {
      if (!t.petIds.some((pid) => scopedPetIds.has(pid))) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!t.title.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const cmpDate = a.scheduledDate.localeCompare(b.scheduledDate);
      if (cmpDate !== 0) return cmpDate;
      return a.timeSlot.localeCompare(b.timeSlot);
    });
  }, [careTasks, scopedPetIds, searchQuery]);

  // Sorted list inside the More orange sheet
  const modalSortedTasks = useMemo(() => {
    const copy = [...nearestTasks];
    if (sortBy === 'latest') {
      return copy.reverse();
    }
    if (sortBy === 'pending') {
      return copy.sort((a, b) => {
        const aIds = a.petIds.filter((pid) => scopedPetIds.has(pid));
        const bIds = b.petIds.filter((pid) => scopedPetIds.has(pid));
        const aDone = aIds.every((pid) => Boolean(a.completedByPet[pid])) ? 1 : 0;
        const bDone = bIds.every((pid) => Boolean(b.completedByPet[pid])) ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        return a.scheduledDate.localeCompare(b.scheduledDate) || a.timeSlot.localeCompare(b.timeSlot);
      });
    }
    return copy;
  }, [nearestTasks, sortBy, scopedPetIds]);

  const homeTasks = nearestTasks.slice(0, 3);

  const upcomingHealthItems = useMemo(() => {
    const items: { id: string; pet: PetProfile; title: string; dueDate: string }[] = [];
    scopedPets.forEach((pet) => {
      items.push({
        id: `vac-${pet.id}`,
        pet,
        title: `${pet.name} • ${pet.nextVaccineName}`,
        dueDate: pet.nextVaccineDate,
      });
    });
    medicalRecords.forEach((rec) => {
      if (!scopedPetIds.has(rec.petId) || !rec.nextDueDate) return;
      const pet = activePets.find((p) => p.id === rec.petId);
      if (!pet) return;
      if (rec.nextDueDate === pet.nextVaccineDate) return;
      items.push({
        id: `due-${rec.id}`,
        pet,
        title: `${pet.name} • ${rec.title} Follow-up`,
        dueDate: rec.nextDueDate,
      });
    });
    return items.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [scopedPets, medicalRecords, scopedPetIds, activePets]);

  const visibleHealthItems = upcomingHealthItems.slice(0, 3);
  const hasMoreHealth = upcomingHealthItems.length > 3;

  let totalChecks = 0;
  let doneChecks = 0;
  careTasks.forEach((t) => {
    t.petIds.forEach((pid) => {
      if (scopedPetIds.has(pid)) {
        totalChecks += 1;
        if (t.completedByPet[pid]) doneChecks += 1;
      }
    });
  });
  const progressPct = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;

  const liveModalTask = activeTask
    ? careTasks.find((t) => t.id === activeTask.id) ?? activeTask
    : null;

  const handleDeleteTask = (task: CareTask) => {
    const idx = careTasks.findIndex((t) => t.id === task.id);
    if (activeTask?.id === task.id) {
      setActiveTask(null);
    }
    deleteCareTask(task.id);
    setDeletedToast({ task, index: idx, stamp: Date.now() });
  };

  const handleUndoDelete = () => {
    if (!deletedToast) return;
    restoreCareTask(deletedToast.task, deletedToast.index);
    setDeletedToast(null);
  };

  const renderTaskItem = (task: CareTask) => {
    const taskScopedIds = task.petIds.filter((pid) => scopedPetIds.has(pid));
    const taskPets = taskScopedIds
      .map((pid) => activePets.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const allTaskDone =
      taskScopedIds.length > 0 &&
      taskScopedIds.every((pid) => Boolean(task.completedByPet[pid]));

    const isExpandedSource =
      !moreOpen && liveModalTask?.id === task.id && Boolean(expandedOrigin);
    const isOtherExpanded =
      !moreOpen &&
      Boolean(liveModalTask) &&
      liveModalTask?.id !== task.id &&
      Boolean(expandedOrigin);

    return (
      <SwipeableTaskRow
        key={task.id}
        onDelete={() => handleDeleteTask(task)}
        onComplete={() => toggleCareTaskAllPets(task.id, taskScopedIds)}
        dropletColor={palette.surface}
      >
        <ExpandableTaskCard
          task={task}
          taskPets={taskPets}
          allDone={allTaskDone}
          palette={palette}
          isExpandedSource={isExpandedSource}
          isOtherExpanded={isOtherExpanded}
          onExpand={(origin) => {
            lastExpandedRef.current = { task, origin };
            setExpandedOrigin(origin);
            setActiveTask(task);
          }}
          onQuickToggleAll={() => toggleCareTaskAllPets(task.id, taskScopedIds)}
        />
      </SwipeableTaskRow>
    );
  };

  return (
    <DirectionalTabScene tabKey="home">
      <View
        style={[
          styles.screen,
          { backgroundColor: palette.background },
        ]}
      >
      {/* Nearly-white backdrop with ultra-light orange ambient spots behind white blur glass */}
      <PawlyAmbientBackground />

      {/* Layer 1 (Bottom): Solid full-width orange linear backdrop (no rounded border, prevents UI clip/crash) */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.headerUnderlay,
          { height: Math.max(insets.top, 18) + 136 },
          orangeUnderlayStyle,
        ]}
      >
        <LinearGradient
          colors={['#E67C32', PawlyColors.primary500, PawlyColors.primary]}
          locations={[0, 0.45, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Layer 2 (Top): Fixed Header with static rounded bottom corners */}
      <View style={styles.fixedHeaderWrap}>
        <LinearGradient
          colors={['#E67C32', PawlyColors.primary500, PawlyColors.primary]}
          locations={[0, 0.45, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.gradientHeader,
            { paddingTop: Math.max(insets.top, 18) + 12 },
          ]}
        >
          {/* Greeting Row */}
          <View style={styles.headerRow}>
            <DropletPressable
              onPress={() => router.push('/(tabs)/profile')}
              onLongPress={() => router.push('/settings' as Href)}
              style={styles.profileRow}
              scaleTo={0.96}
            >
              <View style={[styles.ownerAvatar, PawlyShadow.floating]}>
                <Image
                  source={user.avatarUri ? { uri: user.avatarUri } : DEFAULT_OWNER_AVATAR}
                  style={styles.ownerAvatarImg}
                  resizeMode="cover"
                />
              </View>
              <View>
                <Text style={styles.welcomeLabel}>Welcome back</Text>
                <Text style={styles.greeting}>
                  Hi, {(user?.displayName || 'Dung').split(' ')[0]}
                </Text>
              </View>
            </DropletPressable>

            <View style={styles.headerActions}>
              <DropletPressable
                scaleTo={0.9}
                onPress={() => {
                  triggerHaptic('light');
                  router.push('/chat' as Href);
                }}
                onLongPress={() => router.push('/chat' as Href)}
                style={styles.headerBadgeAnchor}
              >
                <GlassSurface
                  variant="onOrange"
                  borderRadius={21}
                  style={styles.glassCircleBtn}
                  contentStyle={styles.glassCircleInner}
                >
                  <View style={styles.iconWithBadge}>
                    <MessageCircle size={20} color="#FFFFFF" strokeWidth={2.1} />
                    {unreadChats > 0 && (
                      <View style={styles.countBadge}>
                        <Text style={styles.countBadgeText}>
                          {unreadChats > 9 ? '9+' : unreadChats}
                        </Text>
                      </View>
                    )}
                  </View>
                </GlassSurface>
              </DropletPressable>

              <DropletPressable
                scaleTo={0.9}
                onPress={() => {
                  triggerHaptic('light');
                  router.push('/notifications' as Href);
                }}
                onLongPress={() => router.push('/notifications' as Href)}
                style={styles.headerBadgeAnchor}
              >
                <GlassSurface
                  variant="onOrange"
                  borderRadius={21}
                  style={styles.glassCircleBtn}
                  contentStyle={styles.glassCircleInner}
                >
                  <View style={styles.iconWithBadge}>
                    <Bell size={20} color="#FFFFFF" strokeWidth={2.1} />
                    {unreadNotifs > 0 && (
                      <View style={styles.countBadge}>
                        <Text style={styles.countBadgeText}>
                          {unreadNotifs > 9 ? '9+' : unreadNotifs}
                        </Text>
                      </View>
                    )}
                  </View>
                </GlassSurface>
              </DropletPressable>
            </View>
          </View>

          {/* Search Bar */}
          <GlassSurface
            variant="pill"
            borderRadius={23}
            contentStyle={styles.searchPillInner}
          >
            <Search size={18} color={palette.textMuted} strokeWidth={1.9} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search here..."
              placeholderTextColor={palette.textMuted}
              style={[styles.searchInput, { color: palette.textPrimary }]}
            />
          </GlassSurface>
        </LinearGradient>
      </View>

      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        showsVerticalScrollIndicator={false}
        bounces={false}
        onScroll={handleHomeScroll}
        scrollEventThrottle={16}
      >
        {/* Seamless orange-to-background continuation behind Hero Carousel */}
        <LinearGradient
          colors={[
            PawlyColors.primary,
            isDark ? 'rgba(79, 43, 23, 0.36)' : 'rgba(252, 219, 193, 0.55)',
            isDark ? 'rgba(0, 0, 0, 0)' : 'rgba(255, 255, 255, 0)',
          ]}
          locations={[0, 0.58, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.carouselBackdrop}
        >
          {/* Swipeable Hero Carousel: Full-bleed edges with padding between banners */}
          <StaggerCard index={0} style={{ marginHorizontal: -PawlySpacing.lg }}>
            <HomeHeroCarousel
              statusCard={
                <View>
                  <GlassSurface
                    variant="card"
                    borderRadius={22}
                    style={[
                      { minHeight: 136, justifyContent: 'center' },
                      lostPets.length > 0 && styles.heroGlassCardLost,
                    ]}
                    contentStyle={styles.heroGlassCard}
                  >
                    <View style={styles.heroTop}>
                      {lostPets.length > 0 ? (
                        <DropletPressable
                          onPress={() => router.push('/(tabs)/safety')}
                          style={styles.safePill}
                        >
                          <AlertTriangle size={14} color={PawlyColors.lostText} />
                          <Text style={styles.lostPillText}>Lost</Text>
                        </DropletPressable>
                      ) : (
                        <View style={styles.safePill}>
                          <ShieldCheck size={14} color={PawlyColors.vetVerifiedText} />
                          <Text style={styles.safePillText}>Protected</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.heroMid}>
                      <View style={styles.flex1}>
                        <Text style={[styles.heroTitle, { color: palette.textPrimary }]}>
                          {selectedPetId === 'all'
                            ? `${scopedPets.length} Pets Synced`
                            : `${scopedPets[0]?.name}'s Daily Care`}
                        </Text>
                        <Text style={[styles.heroSub, { color: palette.textMuted }]}>
                          {doneChecks} of {totalChecks} routines done ({progressPct}%)
                        </Text>
                      </View>
                      <AnimatedQrScanButton
                        onPress={() => router.push('/safety/scan-qr')}
                      />
                    </View>

                    <View style={[styles.progressTrack, { backgroundColor: palette.primary50 }]}>
                      <View
                        style={[
                          styles.progressFill,
                          lostPets.length > 0 && { backgroundColor: PawlyColors.lostBorder },
                          { width: `${progressPct}%` },
                        ]}
                      />
                    </View>
                  </GlassSurface>
                </View>
              }
            />
          </StaggerCard>
        </LinearGradient>

        {/* My Pets Row */}
        <View style={styles.sectionBlock}>
          <PetContextBar showHeader title="My Pets" showAddButton />
        </View>

        {/* Daily Checklist (Max 3 sorted nearest first + More button) */}
        <View style={styles.bodySection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Daily Checklist
            </Text>
            <SpringPressable onPress={() => router.push('/care/task-form')}>
              <Text style={[styles.seeAllLink, { color: palette.textMuted }]}>
                + Add Task
              </Text>
            </SpringPressable>
          </View>

          <View style={styles.stackGap}>
            {homeTasks.map((task, idx) => (
              <StaggerCard key={task.id} index={idx + 1}>
                {renderTaskItem(task)}
              </StaggerCard>
            ))}
          </View>

          {nearestTasks.length > 3 && (
            <SpringPressable
              onPress={() => setMoreOpen(true)}
              style={styles.moreLinkBtn}
            >
              <Text style={[styles.moreLinkText, { color: palette.inkDark }]}>
                More
              </Text>
              <ArrowRight size={15} color={palette.inkDark} />
            </SpringPressable>
          )}
        </View>

        {/* Upcoming Health (Max 3 cards, no See All, no health icon, More jumps to Health tab) */}
        <View style={styles.bodySection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Upcoming Health
            </Text>
          </View>

          <GlassSurface
            variant="card"
            borderRadius={PawlyRadius.card}
            contentStyle={styles.listCardInner}
          >
            {visibleHealthItems.map((item, idx) => (
              <DropletPressable
                key={item.id}
                onPress={() => router.push('/(tabs)/health')}
                onLongPress={() =>
                  router.push({
                    pathname: '/health/pet/[petId]',
                    params: { petId: item.pet.id },
                  })
                }
                scaleTo={0.975}
                style={[
                  styles.radarRow,
                  idx > 0 && [styles.rowDivider, { borderTopColor: palette.border }],
                ]}
              >
                <PetAvatar
                  avatarUri={item.pet.avatarUri}
                  presetAvatar={item.pet.presetAvatar}
                  avatarIcon={item.pet.avatarIcon}
                  accentColor={PawlyColors.primary}
                  iconColor={item.pet.accentColor}
                  size={42}
                  ringWidth={1.8}
                />
                <View style={styles.flex1}>
                  <Text style={[styles.radarTitle, { color: palette.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.radarSub, { color: palette.textMuted }]}>
                    Due {item.dueDate}
                  </Text>
                </View>
              </DropletPressable>
            ))}
          </GlassSurface>

          {hasMoreHealth && (
            <SpringPressable
              onPress={() => router.push('/(tabs)/health')}
              style={styles.moreLinkBtn}
            >
              <Text style={[styles.moreLinkText, { color: palette.inkDark }]}>
                More
              </Text>
              <ArrowRight size={15} color={palette.inkDark} />
            </SpringPressable>
          )}
        </View>
      </Animated.ScrollView>

      {/* Full-Screen Left-to-Right "All Checklists" Component when pressing "More" */}
      <FullScreenSlideOverlay
        visible={moreOpen}
        direction="left-to-right"
        title="All Checklists"
        subtitle={`${modalSortedTasks.length} scheduled routines`}
        onClose={() => setMoreOpen(false)}
      >
        <View
          style={[
            styles.moreFullScreen,
            { backgroundColor: palette.surfaceMuted },
          ]}
        >
          {/* Sort Pills */}
          <View style={styles.sortRow}>
            <View style={styles.sortLabelWrap}>
              <ArrowUpDown size={14} color={palette.textSecondary} />
              <Text style={[styles.sortLabel, { color: palette.textSecondary }]}>
                Sort:
              </Text>
            </View>
            {(
              [
                { key: 'nearest', label: 'Nearest' },
                { key: 'latest', label: 'Latest' },
                { key: 'pending', label: 'Pending' },
              ] as const
            ).map((opt) => {
              const active = sortBy === opt.key;
              return (
                <SpringPressable
                  key={opt.key}
                  onPress={() => setSortBy(opt.key)}
                  style={[
                    styles.sortPill,
                    PawlyShadow.card,
                    { backgroundColor: palette.surface },
                    active && styles.sortPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.sortPillText,
                      { color: palette.textPrimary },
                      active && styles.sortPillTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </SpringPressable>
              );
            })}
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.moreScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {modalSortedTasks.map((task) => renderTaskItem(task))}
          </ScrollView>

          {/* Inline Check-In Sheet inside More Full-Screen Overlay (avoids nested Modals on iOS) */}
          {Boolean(liveModalTask) && (
            <Pressable
              style={styles.inlineCheckInBackdrop}
              onPress={() => setActiveTask(null)}
            >
              <Animated.View
                entering={SlideInDown.duration(340).easing(Easing.bezier(0.16, 1, 0.3, 1))}
              >
                {liveModalTask && (
                  <TaskCheckInSheetBody
                    task={liveModalTask}
                    activePets={activePets}
                    scopedPetIds={scopedPetIds}
                    palette={palette}
                    onTogglePet={toggleCareTaskCheckIn}
                    onClose={() => setActiveTask(null)}
                  />
                )}
              </Animated.View>
            </Pressable>
          )}

          <FloatingUndoToast
            visible={Boolean(deletedToast)}
            toastKey={deletedToast?.stamp}
            message="Task deleted"
            variant="delete"
            onUndo={handleUndoDelete}
            onDismiss={() => setDeletedToast(null)}
            bottomOffset={Math.max(insets.bottom, 14) + 12}
          />
        </View>
      </FullScreenSlideOverlay>

      {/* Shared-Element Detail Overlay morphing smoothly from Daily Checklist Bento Card */}
      <TaskDetailOverlay
        visible={!moreOpen && Boolean(liveModalTask) && Boolean(expandedOrigin)}
        origin={expandedOrigin}
        task={liveModalTask}
        taskPets={
          liveModalTask
            ? liveModalTask.petIds
                .filter((pid) => scopedPetIds.has(pid))
                .map((pid) => activePets.find((p) => p.id === pid))
                .filter((p): p is NonNullable<typeof p> => Boolean(p))
            : []
        }
        palette={palette}
        onTogglePet={toggleCareTaskCheckIn}
        onMarkAllDone={toggleCareTaskAllPets}
        onEditTask={(taskId) => {
          if (lastExpandedRef.current) {
            pendingReopenRef.current = lastExpandedRef.current;
          }
          router.push({
            pathname: '/care/task-form',
            params: { taskId },
          } as Href);
        }}
        onCloseComplete={() => {
          setActiveTask(null);
          setExpandedOrigin(null);
        }}
      />

      <FloatingUndoToast
        visible={!moreOpen && Boolean(deletedToast)}
        toastKey={deletedToast?.stamp}
        message="Task deleted"
        variant="delete"
        onUndo={handleUndoDelete}
        onDismiss={() => setDeletedToast(null)}
        bottomOffset={Math.max(insets.bottom, 12) + 84}
      />
      </View>
    </DirectionalTabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, position: 'relative' },
  ambientLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  ambientOrbTopRight: {
    position: 'absolute',
    top: 290,
    right: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  ambientOrbBottomLeft: {
    position: 'absolute',
    bottom: 130,
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  headerBadgeAnchor: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCircleInner: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWithBadge: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  searchPillInner: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  checklistCardInner: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    gap: 10,
  },
  listCardInner: {
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 4,
  },
  checkInGlassShell: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  checkInGlassInner: {
    paddingHorizontal: PawlySpacing.xl,
    paddingTop: 10,
    paddingBottom: 28,
  },
  scroll: { flex: 1 },
  content: { paddingBottom: 128, gap: 16 },
  flex1: { flex: 1 },
  headerUnderlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  fixedHeaderWrap: {
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    zIndex: 10,
  },
  gradientHeader: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 14,
    gap: 14,
  },
  carouselBackdrop: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 2,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ownerAvatarImg: {
    width: '100%',
    height: '100%',
  },
  ownerInitials: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(120, 48, 8, 0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  welcomeLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.94)',
    textShadowColor: 'rgba(120, 48, 8, 0.22)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  greeting: {
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: '#FFFFFF',
    textShadowColor: 'rgba(120, 48, 8, 0.26)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  headerActions: { flexDirection: 'row', gap: 10 },
  glassCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerIconBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    borderColor: 'rgba(255, 255, 255, 0.56)',
    shadowColor: '#7A320A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 3,
  },
  countBadge: {
    position: 'absolute',
    top: -5,
    right: -6,
    minWidth: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3.5,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  countBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF', lineHeight: 11 },
  searchPill: {
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: PawlyColors.inkDark },
  heroGlassCard: { borderRadius: 22, padding: 16, gap: 12 },
  heroGlassCardLost: { borderColor: 'rgba(229, 72, 77, 0.45)', borderWidth: 1.2 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  safePill: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  safePillText: { fontSize: 12, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  lostPillText: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.lostText },
  heroMid: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  heroSub: { fontSize: 12.5, color: PawlyColors.neutral50, marginTop: 2 },
  qrEtchedBtn: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  qrLaserBeam: {
    position: 'absolute',
    left: 6,
    right: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: PawlyColors.primaryPressed,
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: PawlyColors.primary50,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: PawlyColors.primary },
  sectionBlock: { paddingTop: 2 },
  bodySection: { paddingHorizontal: PawlySpacing.lg, gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  seeAllLink: { fontSize: 13, fontWeight: '600', color: PawlyColors.neutral50 },
  stackGap: { gap: 10 },
  checklistCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
    paddingVertical: 12,
    paddingHorizontal: 15,
    gap: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitleGroup: {
    flex: 1,
    gap: 2,
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  timeRangeText: {
    fontSize: 12,
    fontWeight: '500',
    color: MUTED_INK,
  },
  checklistTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.inkDark,
  },
  overlapAvatars: { flexDirection: 'row', alignItems: 'center', paddingTop: 2 },
  miniAvatarCircle: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  extraBadge: {
    marginLeft: -8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: PawlyColors.primary50,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: MUTED_INK,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  equalPill: {
    minWidth: 74,
    height: 28,
    paddingHorizontal: 12,
    borderRadius: PawlyRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPill: {
    backgroundColor: PawlyColors.primary,
  },
  donePill: {
    backgroundColor: PawlyColors.vetVerifiedText,
  },
  primaryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  softPill: {
    backgroundColor: PawlyColors.primary50,
  },
  softPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: MUTED_INK,
  },
  arrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreLinkBtn: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  moreLinkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: PawlyColors.inkDark,
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 4,
  },
  radarRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  rowDivider: { borderTopWidth: 1, borderTopColor: PawlyColors.neutral30 },
  radarTitle: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  radarSub: { fontSize: 12, color: PawlyColors.neutral50, marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 29, 32, 0.45)',
    justifyContent: 'flex-end',
  },
  moreFullScreen: {
    flex: 1,
    backgroundColor: '#F5F4F6',
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: PawlySpacing.md,
    gap: 14,
  },
  inlineCheckInBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 29, 32, 0.45)',
    justifyContent: 'flex-end',
  },
  moreSheet: {
    backgroundColor: '#F5F4F6',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '78%',
  },
  sheetHandleDark: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: PawlyColors.neutral40,
  },
  moreHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moreSheetTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: PawlyColors.inkDark,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortLabel: { fontSize: 12.5, fontWeight: '600', color: MUTED_INK },
  sortPill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: '#FFFFFF',
  },
  sortPillActive: {
    backgroundColor: PawlyColors.primary,
  },
  sortPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: PawlyColors.inkDark,
  },
  sortPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  moreScroll: { maxHeight: 420 },
  moreScrollContent: { gap: 10, paddingBottom: 32 },
  checkInSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PawlySpacing.xl,
    paddingTop: 10,
    paddingBottom: 28,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTime: { fontSize: 12, fontWeight: '600', color: MUTED_INK },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: PawlyColors.inkDark },
  closeIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  sheetList: { gap: 8 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
  },
  checkRowDone: {
    backgroundColor: PawlyColors.primary50,
    borderColor: PawlyColors.primary,
  },
  checkPetName: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.inkDark },
  checkNote: { fontSize: 12, color: MUTED_INK },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: PawlyColors.neutral40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkBoxDone: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
});
