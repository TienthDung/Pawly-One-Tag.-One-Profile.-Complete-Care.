import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { SlideInDown } from 'react-native-reanimated';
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
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { DirectionalTabScene, FullScreenSlideOverlay } from '@/components/FullScreenSlide';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  LiquidGlassStyles,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { CareTask, PetProfile, usePetStore } from '@/store/usePetStore';

type SortOption = 'nearest' | 'latest' | 'pending';

const TODAY_ISO = '2026-12-18';
const MUTED_INK = '#68676B';

function formatDatePill(isoDate: string): string {
  if (isoDate === TODAY_ISO) return 'Today';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}.${m}.${y.slice(2)}`;
}

function ChecklistCard({
  task,
  taskPets,
  allDone,
  onOpenCheckIn,
  onQuickToggleAll,
}: {
  task: CareTask;
  taskPets: PetProfile[];
  allDone: boolean;
  onOpenCheckIn: () => void;
  onQuickToggleAll: () => void;
}) {
  const visiblePets = taskPets.slice(0, 2);
  const extraCount = Math.max(0, taskPets.length - 2);
  const dateLabel = formatDatePill(task.scheduledDate);

  return (
    <SpringPressable
      onPress={onOpenCheckIn}
      style={[styles.checklistCard, PawlyShadow.card]}
    >
      {/* Top Row: Time & Title stacked closely on left | Overlapping Pet Avatars on right */}
      <View style={styles.cardTopRow}>
        <View style={styles.cardTitleGroup}>
          <View style={styles.timeRow}>
            <Clock size={13.5} color={MUTED_INK} strokeWidth={2} />
            <Text style={styles.timeRangeText}>
              {task.timeRange ?? task.timeSlot}
            </Text>
          </View>
          <Text style={styles.checklistTitle} numberOfLines={1}>
            {task.title}
          </Text>
        </View>

        <View style={styles.overlapAvatars}>
          {visiblePets.map((pet, i) => (
            <View
              key={pet.id}
              style={[styles.miniAvatarCircle, i > 0 && { marginLeft: -9 }]}
            >
              <PetAvatar
                avatarUri={pet.avatarUri}
                presetAvatar={pet.presetAvatar}
                accentColor={pet.accentColor}
                size={26}
                ringWidth={1.5}
              />
            </View>
          ))}
          {extraCount > 0 && (
            <View style={styles.extraBadge}>
              <Text style={styles.extraBadgeText}>+{extraCount}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Row: Equal-sized Date & Duration Pills | Circular Orange ↗ Action */}
      <View style={styles.cardBottomRow}>
        <View style={styles.pillsRow}>
          <SpringPressable
            onPress={onQuickToggleAll}
            style={[styles.equalPill, styles.primaryPill, allDone && styles.donePill]}
          >
            <Text style={styles.primaryPillText}>
              {allDone ? 'Done ✓' : dateLabel}
            </Text>
          </SpringPressable>

          {task.durationLabel ? (
            <View style={[styles.equalPill, styles.softPill]}>
              <Text style={styles.softPillText}>{task.durationLabel}</Text>
            </View>
          ) : null}
        </View>

        <SpringPressable
          onPress={onOpenCheckIn}
          style={styles.arrowCircle}
          accessibilityLabel={`Check in ${task.title}`}
        >
          <ArrowUpRight size={16} color="#FFFFFF" strokeWidth={2.4} />
        </SpringPressable>
      </View>
    </SpringPressable>
  );
}

export default function HomeTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    careTasks,
    medicalRecords,
    notificationsInbox,
    user,
    toggleCareTaskCheckIn,
    toggleCareTaskAllPets,
    chatRooms,
  } = usePetStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('nearest');
  const [activeTask, setActiveTask] = useState<CareTask | null>(null);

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

  const renderTaskItem = (task: CareTask) => {
    const taskScopedIds = task.petIds.filter((pid) => scopedPetIds.has(pid));
    const taskPets = taskScopedIds
      .map((pid) => activePets.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const allTaskDone =
      taskScopedIds.length > 0 &&
      taskScopedIds.every((pid) => Boolean(task.completedByPet[pid]));

    return (
      <ChecklistCard
        key={task.id}
        task={task}
        taskPets={taskPets}
        allDone={allTaskDone}
        onOpenCheckIn={() => setActiveTask(task)}
        onQuickToggleAll={() => toggleCareTaskAllPets(task.id, taskScopedIds)}
      />
    );
  };

  return (
    <DirectionalTabScene tabKey="home">
      <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Orange-to-White Gradient Header */}
        <LinearGradient
          colors={[
            '#E67C32',
            PawlyColors.primary500,
            PawlyColors.primary,
            PawlyColors.primary100,
            '#FFFFFF',
          ]}
          locations={[0, 0.28, 0.56, 0.82, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.gradientHeader,
            { paddingTop: Math.max(insets.top, 18) + 12 },
          ]}
        >
          {/* Greeting Row */}
          <View style={styles.headerRow}>
            <SpringPressable
              onPress={() => router.push('/(tabs)/profile')}
              style={styles.profileRow}
            >
              <View style={[styles.ownerAvatar, PawlyShadow.floating]}>
                {user.avatarUri ? (
                  <Image
                    source={{ uri: user.avatarUri }}
                    style={styles.ownerAvatarImg}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.ownerInitials}>
                    {user.displayName
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </Text>
                )}
              </View>
              <View>
                <Text style={styles.welcomeLabel}>Welcome back</Text>
                <Text style={styles.greeting}>Hi, {user.displayName.split(' ')[0]}</Text>
              </View>
            </SpringPressable>

            <View style={styles.headerActions}>
              <SpringPressable
                style={[styles.glassCircleBtn, LiquidGlassStyles.onOrange, styles.headerIconBtn]}
                onPress={() => router.push('/chat' as Href)}
              >
                <MessageCircle size={19} color="#FFFFFF" strokeWidth={2.2} />
                {unreadChats > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {unreadChats > 9 ? '9+' : unreadChats}
                    </Text>
                  </View>
                )}
              </SpringPressable>
              <SpringPressable
                style={[styles.glassCircleBtn, LiquidGlassStyles.onOrange, styles.headerIconBtn]}
                onPress={() => router.push('/notifications' as Href)}
              >
                <Bell size={19} color="#FFFFFF" strokeWidth={2.2} />
                {unreadNotifs > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {unreadNotifs > 9 ? '9+' : unreadNotifs}
                    </Text>
                  </View>
                )}
              </SpringPressable>
            </View>
          </View>

          {/* White Search Bar */}
          <View style={[styles.searchPill, PawlyShadow.card]}>
            <Search size={18} color={PawlyColors.neutral50} strokeWidth={1.9} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search here..."
              placeholderTextColor={PawlyColors.neutral50}
              style={styles.searchInput}
            />
          </View>

          {/* Featured Hero Frame */}
          <StaggerCard index={0}>
            {lostPets.length > 0 ? (
              <SpringPressable
                onPress={() => router.push('/(tabs)/safety')}
                style={[styles.lostCard, LiquidGlassStyles.card]}
              >
                <View style={styles.lostIconWrap}>
                  <AlertTriangle size={22} color={PawlyColors.lostText} />
                </View>
                <View style={styles.flex1}>
                  <Text style={styles.lostTitle}>
                    Lost Mode Active ({lostPets.map((p) => p.name).join(', ')})
                  </Text>
                  <Text style={styles.lostSub}>
                    Emergency contact & GPS unlocked
                  </Text>
                </View>
              </SpringPressable>
            ) : (
              <View style={[styles.heroGlassCard, LiquidGlassStyles.card]}>
                <View style={styles.heroTop}>
                  <View style={styles.safePill}>
                    <ShieldCheck size={14} color={PawlyColors.vetVerifiedText} />
                    <Text style={styles.safePillText}>All Tags Protected</Text>
                  </View>
                  <SpringPressable
                    onPress={() => router.push('/(tabs)/safety')}
                    style={styles.heroLinkBtn}
                  >
                    <Text style={styles.heroLinkText}>Safety</Text>
                    <ArrowRight size={13} color={PawlyColors.primary} />
                  </SpringPressable>
                </View>

                <View style={styles.heroMid}>
                  <View style={styles.flex1}>
                    <Text style={styles.heroTitle}>
                      {selectedPetId === 'all'
                        ? `${scopedPets.length} Pets Synced Today`
                        : `${scopedPets[0]?.name}'s Daily Care`}
                    </Text>
                    <Text style={styles.heroSub}>
                      {doneChecks} of {totalChecks} routines done ({progressPct}%)
                    </Text>
                  </View>
                  <View style={styles.avatarStack}>
                    {scopedPets.slice(0, 3).map((pet, i) => (
                      <View
                        key={pet.id}
                        style={i > 0 ? styles.avatarOverlap : undefined}
                      >
                        <PetAvatar
                          avatarUri={pet.avatarUri}
                          presetAvatar={pet.presetAvatar}
                          accentColor="#FFFFFF"
                          size={40}
                          ringWidth={2}
                        />
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
                </View>
              </View>
            )}
          </StaggerCard>
        </LinearGradient>

        {/* My Pets Row */}
        <View style={styles.sectionBlock}>
          <PetContextBar showHeader title="My Pets" />
        </View>

        {/* Daily Checklist (Max 3 sorted nearest first + More button) */}
        <View style={styles.bodySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily Checklist</Text>
            <SpringPressable onPress={() => router.push('/care/task-form')}>
              <Text style={styles.seeAllLink}>+ Add Task</Text>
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
              <Text style={styles.moreLinkText}>More</Text>
              <ArrowRight size={15} color={PawlyColors.inkDark} />
            </SpringPressable>
          )}
        </View>

        {/* Upcoming Health (Max 3 cards, no See All, no health icon, More jumps to Health tab) */}
        <View style={styles.bodySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Health</Text>
          </View>

          <View style={[styles.listCard, PawlyShadow.card]}>
            {visibleHealthItems.map((item, idx) => (
              <SpringPressable
                key={item.id}
                onPress={() => router.push('/(tabs)/health')}
                style={[styles.radarRow, idx > 0 && styles.rowDivider]}
              >
                <PetAvatar
                  avatarUri={item.pet.avatarUri}
                  presetAvatar={item.pet.presetAvatar}
                  accentColor={PawlyColors.primary}
                  size={42}
                  ringWidth={1.8}
                />
                <View style={styles.flex1}>
                  <Text style={styles.radarTitle}>{item.title}</Text>
                  <Text style={styles.radarSub}>Due {item.dueDate}</Text>
                </View>
              </SpringPressable>
            ))}
          </View>

          {hasMoreHealth && (
            <SpringPressable
              onPress={() => router.push('/(tabs)/health')}
              style={styles.moreLinkBtn}
            >
              <Text style={styles.moreLinkText}>More</Text>
              <ArrowRight size={15} color={PawlyColors.inkDark} />
            </SpringPressable>
          )}
        </View>
      </ScrollView>

      {/* Full-Screen Left-to-Right "All Checklists" Component when pressing "More" */}
      <FullScreenSlideOverlay
        visible={moreOpen}
        direction="left-to-right"
        title="All Checklists"
        subtitle={`${modalSortedTasks.length} scheduled routines`}
        onClose={() => setMoreOpen(false)}
      >
        <View style={styles.moreFullScreen}>
          {/* Sort Pills */}
          <View style={styles.sortRow}>
            <View style={styles.sortLabelWrap}>
              <ArrowUpDown size={14} color={MUTED_INK} />
              <Text style={styles.sortLabel}>Sort:</Text>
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
                    active && styles.sortPillActive,
                  ]}
                >
                  <Text
                    style={[styles.sortPillText, active && styles.sortPillTextActive]}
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
                entering={SlideInDown.springify().damping(20).stiffness(200)}
                style={[styles.checkInSheet, PawlyShadow.floating]}
              >
                <Pressable onPress={() => {}} style={{ gap: 12 }}>
                  {liveModalTask && (
                    <>
                      <View style={styles.sheetHandleDark} />
                      <View style={styles.sheetHeader}>
                        <View>
                          <Text style={styles.sheetTime}>
                            {formatDatePill(liveModalTask.scheduledDate)} •{' '}
                            {liveModalTask.timeRange ?? liveModalTask.timeSlot}
                          </Text>
                          <Text style={styles.sheetTitle}>{liveModalTask.title}</Text>
                        </View>
                        <Pressable onPress={() => setActiveTask(null)} style={styles.closeIcon}>
                          <X size={20} color={PawlyColors.neutral50} />
                        </Pressable>
                      </View>

                      <View style={styles.sheetList}>
                        {liveModalTask.petIds
                          .filter((pid) => scopedPetIds.has(pid))
                          .map((pid) => {
                            const pet = activePets.find((p) => p.id === pid);
                            if (!pet) return null;
                            const done = Boolean(liveModalTask.completedByPet[pid]);
                            return (
                              <SpringPressable
                                key={pid}
                                onPress={() => toggleCareTaskCheckIn(liveModalTask.id, pid)}
                                style={[styles.checkRow, done && styles.checkRowDone]}
                              >
                                <PetAvatar
                                  avatarUri={pet.avatarUri}
                                  presetAvatar={pet.presetAvatar}
                                  accentColor={pet.accentColor}
                                  size={36}
                                  ringWidth={2}
                                />
                                <View style={{ flex: 1 }}>
                                  <Text style={styles.checkPetName}>{pet.name}</Text>
                                  <Text style={styles.checkNote} numberOfLines={1}>
                                    {liveModalTask.portionNotes[pid] || 'Standard routine'}
                                  </Text>
                                </View>
                                <View style={[styles.checkBox, done && styles.checkBoxDone]}>
                                  {done && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                                </View>
                              </SpringPressable>
                            );
                          })}
                      </View>
                    </>
                  )}
                </Pressable>
              </Animated.View>
            </Pressable>
          )}
        </View>
      </FullScreenSlideOverlay>

      {/* Slide-Up Compact Pet Check-in Sheet when pressing Arrow (↗) from Home */}
      <Modal
        visible={!moreOpen && Boolean(liveModalTask)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveTask(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveTask(null)}>
          <Animated.View
            entering={SlideInDown.springify().damping(20).stiffness(200)}
            style={[styles.checkInSheet, PawlyShadow.card]}
          >
            <Pressable onPress={() => {}} style={{ gap: 12 }}>
              {liveModalTask && (
                <>
                  <View style={styles.sheetHandleDark} />
                  <View style={styles.sheetHeader}>
                    <View>
                      <Text style={styles.sheetTime}>
                        {formatDatePill(liveModalTask.scheduledDate)} •{' '}
                        {liveModalTask.timeRange ?? liveModalTask.timeSlot}
                      </Text>
                      <Text style={styles.sheetTitle}>{liveModalTask.title}</Text>
                    </View>
                    <Pressable onPress={() => setActiveTask(null)} style={styles.closeIcon}>
                      <X size={20} color={PawlyColors.neutral50} />
                    </Pressable>
                  </View>

                  <View style={styles.sheetList}>
                    {liveModalTask.petIds
                      .filter((pid) => scopedPetIds.has(pid))
                      .map((pid) => {
                        const pet = activePets.find((p) => p.id === pid);
                        if (!pet) return null;
                        const done = Boolean(liveModalTask.completedByPet[pid]);
                        return (
                          <SpringPressable
                            key={pid}
                            onPress={() => toggleCareTaskCheckIn(liveModalTask.id, pid)}
                            style={[styles.checkRow, done && styles.checkRowDone]}
                          >
                            <PetAvatar
                              avatarUri={pet.avatarUri}
                              presetAvatar={pet.presetAvatar}
                              accentColor={pet.accentColor}
                              size={36}
                              ringWidth={2}
                            />
                            <View style={{ flex: 1 }}>
                              <Text style={styles.checkPetName}>{pet.name}</Text>
                              <Text style={styles.checkNote} numberOfLines={1}>
                                {liveModalTask.portionNotes[pid] || 'Standard routine'}
                              </Text>
                            </View>
                            <View style={[styles.checkBox, done && styles.checkBoxDone]}>
                              {done && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                            </View>
                          </SpringPressable>
                        );
                      })}
                  </View>
                </>
              )}
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
      </View>
    </DirectionalTabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.neutral10 },
  scroll: { flex: 1 },
  content: { paddingBottom: 128, gap: 16 },
  flex1: { flex: 1 },
  gradientHeader: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 14,
    gap: 14,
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
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  countBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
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
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  safePill: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  safePillText: { fontSize: 12, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  heroLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroLinkText: { fontSize: 12, fontWeight: '700', color: PawlyColors.primary },
  heroMid: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  heroSub: { fontSize: 12.5, color: PawlyColors.neutral50, marginTop: 2 },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  avatarOverlap: { marginLeft: -14 },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: PawlyColors.primary50,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: PawlyColors.primary },
  lostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.lg,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: PawlyColors.lostBorder,
  },
  lostIconWrap: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  lostTitle: { fontSize: 15, fontWeight: '700', color: PawlyColors.lostText },
  lostSub: { fontSize: 12.5, color: PawlyColors.neutral50, marginTop: 2 },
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
