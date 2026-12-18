import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  Clock,
  Footprints,
  HeartPulse,
  MessageCircle,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  LiquidGlassStyles,
  PawlyColors,
  PawlyRadius,
  PawlySpacing,
} from '@/constants/theme';
import { CareTask, usePetStore } from '@/store/usePetStore';

const TASK_ICON_MAP: Record<CareTask['category'], typeof Utensils> = {
  feeding: Utensils,
  walk: Footprints,
  medication: Pill,
  grooming: Sparkles,
};

export default function HomeTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    careTasks,
    notificationsInbox,
    user,
    toggleCareTaskCheckIn,
    toggleCareTaskAllPets,
    chatRooms,
  } = usePetStore();

  const [searchQuery, setSearchQuery] = useState('');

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

  const scopedTasks = careTasks.filter((t) => {
    if (!t.petIds.some((pid) => scopedPetIds.has(pid))) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!t.title.toLowerCase().includes(q)) return false;
    }
    return true;
  });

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

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Orange-to-White Gradient Header with Apple Liquid Glass */}
        <LinearGradient
          colors={[
            PawlyColors.primary,
            PawlyColors.primary300,
            PawlyColors.primary100,
            '#FFFFFF',
          ]}
          locations={[0, 0.42, 0.76, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.gradientHeader,
            { paddingTop: Math.max(insets.top, 16) + 10 },
          ]}
        >
          {/* Greeting Row */}
          <View style={styles.headerRow}>
            <SpringPressable
              onPress={() => router.push('/(tabs)/profile')}
              style={styles.profileRow}
            >
              <View style={styles.ownerAvatar}>
                <Text style={styles.ownerInitials}>
                  {user.displayName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={styles.welcomeLabel}>Welcome back</Text>
                <Text style={styles.greeting}>Hi, {user.displayName.split(' ')[0]}</Text>
              </View>
            </SpringPressable>

            <View style={styles.headerActions}>
              <SpringPressable
                style={[styles.glassCircleBtn, LiquidGlassStyles.onOrange]}
                onPress={() => router.push('/chat' as Href)}
              >
                <MessageCircle size={19} color="#FFFFFF" strokeWidth={2} />
                {unreadChats > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>
                      {unreadChats > 9 ? '9+' : unreadChats}
                    </Text>
                  </View>
                )}
              </SpringPressable>
              <SpringPressable
                style={[styles.glassCircleBtn, LiquidGlassStyles.onOrange]}
                onPress={() => router.push('/notifications' as Href)}
              >
                <Bell size={19} color="#FFFFFF" strokeWidth={2} />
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
          <View style={styles.searchPill}>
            <Search size={18} color={PawlyColors.neutral50} strokeWidth={1.9} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search here..."
              placeholderTextColor={PawlyColors.neutral50}
              style={styles.searchInput}
            />
          </View>

          {/* Featured Liquid Glass Hero Frame (matches large rounded card in mockup) */}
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
                    Emergency contact & GPS unlocked. Tap to manage.
                  </Text>
                </View>
              </SpringPressable>
            ) : (
              <View style={[styles.heroGlassCard, LiquidGlassStyles.card]}>
                <View style={styles.heroTop}>
                  <View style={styles.safePill}>
                    <ShieldCheck size={13} color={PawlyColors.vetVerifiedText} />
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
                      {doneChecks} of {totalChecks} routines completed ({progressPct}%)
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

        {/* Category / Pet Selector Row (Exact Mockup Layout) */}
        <View style={styles.sectionBlock}>
          <PetContextBar showHeader />
        </View>

        {/* Daily Checklist */}
        <View style={styles.bodySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily Checklist</Text>
            <SpringPressable onPress={() => router.push('/care/task-form')}>
              <Text style={styles.seeAllLink}>+ Add Task</Text>
            </SpringPressable>
          </View>

          <View style={styles.stackGap}>
            {scopedTasks.map((task, idx) => {
              const taskScopedIds = task.petIds.filter((pid) => scopedPetIds.has(pid));
              const allTaskDone =
                taskScopedIds.length > 0 &&
                taskScopedIds.every((pid) => Boolean(task.completedByPet[pid]));
              const TaskIcon = TASK_ICON_MAP[task.category];

              return (
                <StaggerCard key={task.id} index={idx + 1}>
                  <View style={[styles.taskCard, LiquidGlassStyles.card]}>
                    <View style={styles.taskTopRow}>
                      <View style={styles.taskIconBox}>
                        <TaskIcon size={18} color={PawlyColors.inkDark} strokeWidth={1.85} />
                      </View>
                      <View style={styles.flex1}>
                        <Text style={styles.taskTitle}>{task.title}</Text>
                        <View style={styles.timeMetaRow}>
                          <Clock size={11} color={PawlyColors.neutral50} />
                          <Text style={styles.timeMetaText}>{task.timeSlot}</Text>
                        </View>
                      </View>
                      {taskScopedIds.length > 1 && (
                        <SpringPressable
                          onPress={() => toggleCareTaskAllPets(task.id, taskScopedIds)}
                          style={[
                            styles.quickAllBtn,
                            allTaskDone && styles.quickAllBtnDone,
                          ]}
                        >
                          <Check
                            size={11}
                            color={allTaskDone ? '#FFFFFF' : PawlyColors.inkDark}
                            strokeWidth={2.5}
                          />
                          <Text
                            style={[
                              styles.quickAllText,
                              allTaskDone && { color: '#FFFFFF' },
                            ]}
                          >
                            All
                          </Text>
                        </SpringPressable>
                      )}
                    </View>

                    <View style={styles.checkChipsRow}>
                      {taskScopedIds.map((pid) => {
                        const pet = activePets.find((p) => p.id === pid);
                        if (!pet) return null;
                        const done = Boolean(task.completedByPet[pid]);
                        return (
                          <SpringPressable
                            key={pid}
                            onPress={() => toggleCareTaskCheckIn(task.id, pid)}
                            style={[styles.checkChip, done && styles.checkChipDone]}
                          >
                            <View style={[styles.checkBox, done && styles.checkBoxDone]}>
                              {done && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                            </View>
                            <Text
                              style={[
                                styles.checkChipText,
                                done && styles.checkChipTextDone,
                              ]}
                            >
                              {pet.name}
                            </Text>
                          </SpringPressable>
                        );
                      })}
                    </View>
                  </View>
                </StaggerCard>
              );
            })}
          </View>
        </View>

        {/* Upcoming Health */}
        <View style={styles.bodySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Health</Text>
            <SpringPressable onPress={() => router.push('/(tabs)/health')}>
              <Text style={styles.seeAllLink}>See All</Text>
            </SpringPressable>
          </View>

          <View style={[styles.listCard, LiquidGlassStyles.card]}>
            {scopedPets.map((pet, idx) => (
              <SpringPressable
                key={pet.id}
                onPress={() => router.push('/(tabs)/health')}
                style={[styles.radarRow, idx > 0 && styles.rowDivider]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  accentColor={PawlyColors.primary}
                  size={42}
                  ringWidth={1.8}
                />
                <View style={styles.flex1}>
                  <Text style={styles.radarTitle}>
                    {pet.name} • {pet.nextVaccineName}
                  </Text>
                  <Text style={styles.radarSub}>Due {pet.nextVaccineDate}</Text>
                </View>
                <View style={styles.monoIconSquare}>
                  <HeartPulse size={17} color={PawlyColors.primary} strokeWidth={1.9} />
                </View>
              </SpringPressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.neutral10 },
  scroll: { flex: 1 },
  content: { paddingBottom: 112, gap: 18 },
  flex1: { flex: 1 },
  gradientHeader: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 14,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerInitials: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  welcomeLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.88)',
  },
  greeting: {
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: '#FFFFFF',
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
  countBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchPill: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    color: PawlyColors.inkDark,
  },
  heroGlassCard: {
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  safePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'transparent',
  },
  safePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: PawlyColors.vetVerifiedText,
  },
  heroLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'transparent',
  },
  heroLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: PawlyColors.primary,
  },
  heroMid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  heroSub: {
    fontSize: 12.5,
    color: PawlyColors.neutral50,
    marginTop: 2,
  },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  avatarOverlap: { marginLeft: -14 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: PawlyColors.neutral20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: PawlyColors.primary,
  },
  lostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.lg,
    borderRadius: 24,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1.5,
    borderColor: PawlyColors.lostBorder,
  },
  lostIconWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostTitle: { fontSize: 15, fontWeight: '700', color: PawlyColors.lostText },
  lostSub: { fontSize: 12.5, color: PawlyColors.neutral50, marginTop: 2 },
  sectionBlock: {
    paddingTop: 2,
  },
  bodySection: {
    paddingHorizontal: PawlySpacing.lg,
    gap: 10,
  },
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
  seeAllLink: {
    fontSize: 13,
    fontWeight: '600',
    color: PawlyColors.neutral50,
  },
  stackGap: { gap: 10 },
  taskCard: {
    backgroundColor: PawlyColors.neutral10,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
    padding: PawlySpacing.md,
    gap: 12,
  },
  taskTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taskIconBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  timeMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  timeMetaText: { fontSize: 12, color: PawlyColors.neutral50, fontWeight: '500' },
  quickAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.neutral20,
  },
  quickAllBtnDone: { backgroundColor: PawlyColors.primary },
  quickAllText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.inkDark },
  checkChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  checkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.neutral20,
    borderWidth: 1,
    borderColor: PawlyColors.neutral30,
  },
  checkChipDone: {
    backgroundColor: PawlyColors.primary50,
    borderColor: PawlyColors.primary,
  },
  checkBox: {
    width: 17,
    height: 17,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: PawlyColors.neutral40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkBoxDone: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
  checkChipText: { fontSize: 12.5, fontWeight: '600', color: PawlyColors.textPrimary },
  checkChipTextDone: { fontWeight: '700', color: PawlyColors.primary },
  listCard: {
    backgroundColor: PawlyColors.neutral10,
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
  monoIconSquare: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  feedDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: PawlyColors.primary },
  feedText: { fontSize: 13, lineHeight: 18, color: PawlyColors.neutral50 },
  feedActor: { fontWeight: '700', color: PawlyColors.textPrimary },
  feedTime: { fontSize: 11.5, fontWeight: '600', color: PawlyColors.neutral40 },
});
