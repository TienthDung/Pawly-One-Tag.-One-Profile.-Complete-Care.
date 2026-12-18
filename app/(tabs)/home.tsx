import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, type Href } from 'expo-router';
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
  SlidersHorizontal,
  Sparkles,
  Utensils,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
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
    activityFeed,
    user,
    toggleCareTaskCheckIn,
    toggleCareTaskAllPets,
    chatRooms,
    settings,
  } = usePetStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPending, setOnlyPending] = useState(false);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);
  const scopedPetIds = new Set(scopedPets.map((p) => p.id));

  const lostPets = scopedPets.filter((p) => p.lostMode);
  const unreadChats = chatRooms.reduce((sum, r) => sum + r.unreadCount, 0);

  const scopedTasks = careTasks.filter((t) => {
    if (!t.petIds.some((pid) => scopedPetIds.has(pid))) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!t.title.toLowerCase().includes(q)) return false;
    }
    if (onlyPending) {
      const allDone = t.petIds
        .filter((pid) => scopedPetIds.has(pid))
        .every((pid) => Boolean(t.completedByPet[pid]));
      if (allDone) return false;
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

  const filteredFeed = activityFeed.filter(
    (item) => selectedPetId === 'all' || item.petId === selectedPetId
  );

  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  return (
    <View style={styles.screen}>
      {/* Clean Editorial Greeting Header (Reference Image 1 & 2) */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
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
            style={styles.circleBtn}
            onPress={() => router.push('/chat' as Href)}
          >
            <MessageCircle size={19} color={PawlyColors.inkDark} strokeWidth={1.9} />
            {unreadChats > 0 && <View style={styles.unreadDot} />}
          </SpringPressable>
          <SpringPressable
            style={styles.circleBtn}
            onPress={() => router.push('/settings/notifications' as Href)}
          >
            <Bell size={19} color={PawlyColors.inkDark} strokeWidth={1.9} />
          </SpringPressable>
        </View>
      </View>

      {/* Search + Filter Pill Row (Reference Image 2 & 3) */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Search size={17} color={PawlyColors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search care routines..."
            placeholderTextColor={PawlyColors.textMuted}
            style={styles.searchInput}
          />
        </View>
        <SpringPressable
          onPress={() => setOnlyPending((v) => !v)}
          style={[styles.filterBtn, onlyPending && styles.filterBtnActive]}
          accessibilityLabel="Toggle pending tasks filter"
        >
          <SlidersHorizontal
            size={18}
            color={onlyPending ? '#FFFFFF' : PawlyColors.inkDark}
          />
        </SpringPressable>
      </View>

      <PetContextBar />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* High-Contrast Dark Espresso Banner OR Semantic Lost Alert (Image 1 & 3) */}
        <StaggerCard index={0}>
          {lostPets.length > 0 ? (
            <SpringPressable
              onPress={() => router.push('/(tabs)/safety')}
              style={[styles.lostCard, PawlyShadow.card]}
            >
              <View style={styles.lostIconWrap}>
                <AlertTriangle size={22} color={PawlyColors.lostText} />
              </View>
              <View style={styles.flex1}>
                <Text style={styles.lostTitle}>
                  Lost Mode Active ({lostPets.map((p) => p.name).join(', ')})
                </Text>
                <Text style={styles.lostSub}>
                  Emergency phone & GPS unlocked on Smart Tag. Tap to manage.
                </Text>
              </View>
            </SpringPressable>
          ) : (
            <View style={[styles.heroBanner, PawlyShadow.floating]}>
              <View style={styles.heroLeft}>
                <View style={styles.heroStatusPill}>
                  <ShieldCheck size={13} color={PawlyColors.vetVerifiedText} />
                  <Text style={styles.heroStatusText}>Protected</Text>
                </View>
                <Text style={styles.heroTitle}>
                  {selectedPetId === 'all'
                    ? `All ${scopedPets.length} Smart Tags Safe`
                    : `${scopedPets[0]?.name}'s Tag Active`}
                </Text>
                <Text style={styles.heroSub}>
                  Daily progress {progressPct}% • {doneChecks}/{totalChecks} tasks done
                </Text>
                <SpringPressable
                  onPress={() => router.push('/(tabs)/safety')}
                  style={styles.heroCta}
                >
                  <Text style={styles.heroCtaText}>Tag Fleet</Text>
                  <ArrowRight size={14} color="#FFFFFF" />
                </SpringPressable>
              </View>
              <View style={styles.heroAvatarStack}>
                {scopedPets.slice(0, 2).map((pet, i) => (
                  <View key={pet.id} style={i === 1 ? styles.heroAvatarOverlap : undefined}>
                    <PetAvatar
                      avatarUri={pet.avatarUri}
                      presetAvatar={pet.presetAvatar}
                      accentColor="#FFFFFF"
                      size={52}
                      ringWidth={2}
                    />
                  </View>
                ))}
              </View>
            </View>
          )}
        </StaggerCard>

        {/* Featured Pet Cards (Reference Image 1 & 2 Grid Style) */}
        <StaggerCard index={1}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Pack</Text>
            <SpringPressable onPress={() => router.push('/pets' as Href)}>
              <Text style={styles.linkText}>See All</Text>
            </SpringPressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.packRow}
          >
            {scopedPets.map((pet) => (
              <SpringPressable
                key={pet.id}
                onPress={() =>
                  router.push({ pathname: '/pets/[id]', params: { id: pet.id } })
                }
                style={[styles.petTile, PawlyShadow.card]}
              >
                <View style={styles.petTileStage}>
                  <PetAvatar
                    avatarUri={pet.avatarUri}
                    presetAvatar={pet.presetAvatar}
                    accentColor={pet.accentColor}
                    size={72}
                    ringWidth={2.5}
                    lostMode={pet.lostMode}
                  />
                </View>
                <View style={styles.petTileBody}>
                  <Text style={styles.petTileName}>{pet.name}</Text>
                  <Text style={styles.petTileBreed} numberOfLines={1}>
                    {pet.breed}
                  </Text>
                  <View style={styles.petTilePills}>
                    <View style={styles.metaPill}>
                      <Text style={styles.metaPillText}>{pet.ageYears} yrs</Text>
                    </View>
                    <View style={styles.metaPill}>
                      <Text style={styles.metaPillText}>{formatWeight(pet.weightKg)}</Text>
                    </View>
                  </View>
                </View>
              </SpringPressable>
            ))}
          </ScrollView>
        </StaggerCard>

        {/* Today's Checklist (Monochrome Icons + Crisp Pills) */}
        <StaggerCard index={2}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily Checklist</Text>
            <SpringPressable onPress={() => router.push('/care/task-form')}>
              <Text style={styles.linkText}>+ Add Task</Text>
            </SpringPressable>
          </View>

          <View style={styles.stackGap}>
            {scopedTasks.map((task) => {
              const taskScopedIds = task.petIds.filter((pid) => scopedPetIds.has(pid));
              const allTaskDone =
                taskScopedIds.length > 0 &&
                taskScopedIds.every((pid) => Boolean(task.completedByPet[pid]));
              const TaskIcon = TASK_ICON_MAP[task.category];

              return (
                <View key={task.id} style={[styles.taskCard, PawlyShadow.card]}>
                  <View style={styles.taskTopRow}>
                    <View style={styles.taskIconBox}>
                      <TaskIcon size={18} color={PawlyColors.inkDark} strokeWidth={1.9} />
                    </View>
                    <View style={styles.flex1}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      <View style={styles.timeMetaRow}>
                        <Clock size={11} color={PawlyColors.textSecondary} />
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
                          style={[
                            styles.checkChip,
                            done && styles.checkChipDone,
                          ]}
                        >
                          <View
                            style={[
                              styles.checkBox,
                              done && styles.checkBoxDone,
                            ]}
                          >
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
              );
            })}
          </View>
        </StaggerCard>

        {/* Upcoming Health Radar */}
        <StaggerCard index={3}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Health</Text>
            <SpringPressable onPress={() => router.push('/(tabs)/health')}>
              <Text style={styles.linkText}>View All</Text>
            </SpringPressable>
          </View>

          <View style={[styles.card, PawlyShadow.card]}>
            {scopedPets.map((pet, idx) => (
              <SpringPressable
                key={pet.id}
                onPress={() => router.push('/(tabs)/health')}
                style={[styles.radarRow, idx > 0 && styles.rowDivider]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  accentColor={pet.accentColor}
                  size={42}
                  ringWidth={2}
                />
                <View style={styles.flex1}>
                  <Text style={styles.radarTitle}>
                    {pet.name} • {pet.nextVaccineName}
                  </Text>
                  <Text style={styles.radarSub}>Scheduled {pet.nextVaccineDate}</Text>
                </View>
                <View style={styles.monoIconSquare}>
                  <HeartPulse size={17} color={PawlyColors.inkDark} strokeWidth={1.9} />
                </View>
              </SpringPressable>
            ))}
          </View>
        </StaggerCard>

        {/* Family Activity Feed */}
        <StaggerCard index={4}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Family Activity</Text>
          </View>

          <View style={[styles.card, PawlyShadow.card]}>
            {filteredFeed.slice(0, 3).map((item, idx) => {
              const pet = activePets.find((p) => p.id === item.petId);
              return (
                <View
                  key={item.id}
                  style={[styles.feedRow, idx > 0 && styles.rowDivider]}
                >
                  <View style={styles.feedDot} />
                  <View style={styles.flex1}>
                    <Text style={styles.feedText}>
                      <Text style={styles.feedActor}>{item.actorName}</Text> {item.action}
                      {pet ? ` for ${pet.name}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.feedTime}>{item.timestamp}</Text>
                </View>
              );
            })}
          </View>
        </StaggerCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ownerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: PawlyColors.inkDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerInitials: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  welcomeLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: PawlyColors.textSecondary,
  },
  greeting: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: PawlyColors.textPrimary,
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: PawlyColors.primary,
  },
  searchRow: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 8,
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: PawlyColors.textPrimary,
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: {
    backgroundColor: PawlyColors.inkDark,
    borderColor: PawlyColors.inkDark,
  },
  scroll: { flex: 1 },
  content: {
    paddingTop: 10,
    paddingHorizontal: PawlySpacing.lg,
    gap: PawlySpacing.lg,
    paddingBottom: 120,
  },
  flex1: { flex: 1 },
  heroBanner: {
    backgroundColor: PawlyColors.inkDark,
    borderRadius: PawlyRadius.cardLg,
    padding: PawlySpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroLeft: {
    flex: 1,
    gap: 6,
  },
  heroStatusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.vetVerifiedBg,
  },
  heroStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: PawlyColors.vetVerifiedText,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: '#FFFFFF',
  },
  heroSub: {
    fontSize: 12.5,
    color: '#C7BFB7',
  },
  heroCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
  },
  heroCtaText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroAvatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroAvatarOverlap: {
    marginLeft: -18,
  },
  lostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.lg,
    borderRadius: PawlyRadius.cardLg,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1.5,
    borderColor: PawlyColors.lostBorder,
  },
  lostIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostTitle: { fontSize: 15, fontWeight: '700', color: PawlyColors.lostText },
  lostSub: { fontSize: 12.5, color: PawlyColors.textSecondary, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: PawlyColors.textPrimary,
  },
  linkText: { fontSize: 13, fontWeight: '700', color: PawlyColors.primary },
  packRow: { gap: 12 },
  petTile: {
    width: 154,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: 10,
    gap: 10,
  },
  petTileStage: {
    height: 98,
    borderRadius: 14,
    backgroundColor: PawlyColors.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petTileBody: {
    gap: 4,
    paddingHorizontal: 2,
  },
  petTileName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
  },
  petTileBreed: {
    fontSize: 12,
    color: PawlyColors.textSecondary,
  },
  petTilePills: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  metaPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: PawlyColors.textPrimary,
  },
  stackGap: { gap: 10 },
  taskCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
    gap: 12,
  },
  taskTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  taskIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
  },
  timeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeMetaText: {
    fontSize: 12,
    color: PawlyColors.textSecondary,
    fontWeight: '500',
  },
  quickAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  quickAllBtnDone: {
    backgroundColor: PawlyColors.inkDark,
  },
  quickAllText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: PawlyColors.inkDark,
  },
  checkChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  checkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  checkChipDone: {
    backgroundColor: PawlyColors.primarySoft,
    borderColor: PawlyColors.primary,
  },
  checkBox: {
    width: 17,
    height: 17,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: PawlyColors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxDone: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
  checkChipText: { fontSize: 12.5, fontWeight: '600', color: PawlyColors.textPrimary },
  checkChipTextDone: { fontWeight: '700', color: PawlyColors.primary },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 6,
  },
  radarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: PawlyColors.border,
  },
  radarTitle: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  radarSub: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 2 },
  monoIconSquare: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  feedDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: PawlyColors.primary,
  },
  feedText: { fontSize: 13, lineHeight: 18, color: PawlyColors.textSecondary },
  feedActor: { fontWeight: '700', color: PawlyColors.textPrimary },
  feedTime: { fontSize: 11.5, fontWeight: '600', color: PawlyColors.textMuted },
});
