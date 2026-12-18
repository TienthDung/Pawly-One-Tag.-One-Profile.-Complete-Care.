import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Clock, Plus, UserPlus } from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { SlidingPillTabs, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

const DAYS = [
  { idx: 1, short: 'Mon', date: 14 },
  { idx: 2, short: 'Tue', date: 15 },
  { idx: 3, short: 'Wed', date: 16 },
  { idx: 4, short: 'Thu', date: 17 },
  { idx: 5, short: 'Fri', date: 18 },
  { idx: 6, short: 'Sat', date: 19 },
  { idx: 0, short: 'Sun', date: 20 },
];

export default function CareTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    careTasks,
    familyMembers,
    activityFeed,
    toggleCareTaskCheckIn,
  } = usePetStore();

  const [segment, setSegment] = useState<'schedule' | 'family'>('schedule');
  const [selectedDay, setSelectedDay] = useState<number>(4);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);
  const scopedIds = new Set(scopedPets.map((p) => p.id));

  const dayTasks = careTasks.filter(
    (t) =>
      t.daysOfWeek.includes(selectedDay) &&
      t.petIds.some((pid) => scopedIds.has(pid))
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <View>
          <Text style={styles.subtitle}>Routines & Household</Text>
          <Text style={styles.title}>Care & Family</Text>
        </View>
        <SpringPressable
          style={styles.addBtn}
          onPress={() =>
            router.push(segment === 'schedule' ? '/care/task-form' : '/care/invite-family')
          }
        >
          {segment === 'schedule' ? (
            <Plus size={16} color="#FFFFFF" />
          ) : (
            <UserPlus size={15} color="#FFFFFF" />
          )}
          <Text style={styles.addBtnText}>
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
          <>
            {/* 7-day horizontal numbered strip (Reference Image 5 style) */}
            <View style={styles.weekRow}>
              {DAYS.map((d) => {
                const isSelected = selectedDay === d.idx;
                return (
                  <SpringPressable
                    key={d.short}
                    onPress={() => setSelectedDay(d.idx)}
                    style={[styles.dayCard, isSelected && styles.dayCardActive]}
                  >
                    <Text style={[styles.dayShort, isSelected && styles.dayTextActive]}>
                      {d.short}
                    </Text>
                    <Text style={[styles.dayDate, isSelected && styles.dayTextActive]}>
                      {d.date}
                    </Text>
                    <View style={styles.dayDots}>
                      {scopedPets.slice(0, 3).map((pet) => (
                        <View
                          key={pet.id}
                          style={[
                            styles.dayDot,
                            { backgroundColor: isSelected ? '#FFFFFF' : pet.accentColor },
                          ]}
                        />
                      ))}
                    </View>
                  </SpringPressable>
                );
              })}
            </View>

            <View style={styles.listGap}>
              {dayTasks.map((task, idx) => (
                <StaggerCard key={task.id} index={idx}>
                  <View style={[styles.card, PawlyShadow.card]}>
                    <View style={styles.taskHeader}>
                      <View style={styles.timePill}>
                        <Clock size={12} color={PawlyColors.inkDark} />
                        <Text style={styles.timeText}>{task.timeSlot}</Text>
                      </View>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                    </View>

                    {task.petIds
                      .filter((pid) => scopedIds.has(pid))
                      .map((pid) => {
                        const pet = activePets.find((p) => p.id === pid);
                        if (!pet) return null;
                        const done = Boolean(task.completedByPet[pid]);
                        return (
                          <SpringPressable
                            key={pid}
                            onPress={() => toggleCareTaskCheckIn(task.id, pid)}
                            style={[styles.portionRow, done && styles.portionRowDone]}
                          >
                            <View
                              style={[
                                styles.checkCircle,
                                done && styles.checkCircleDone,
                              ]}
                            >
                              {done && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.portionPet}>{pet.name}</Text>
                              <Text style={styles.portionNote}>
                                {task.portionNotes[pid] || 'Standard routine'}
                              </Text>
                            </View>
                          </SpringPressable>
                        );
                      })}
                  </View>
                </StaggerCard>
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={styles.listGap}>
              {familyMembers.map((member, idx) => (
                <StaggerCard key={member.id} index={idx}>
                  <View style={[styles.memberCard, PawlyShadow.card]}>
                    <View style={styles.memberAvatar}>
                      <Text style={styles.memberInitials}>{member.avatarInitials}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.memberName}>{member.name}</Text>
                      <Text style={styles.memberEmail}>{member.email}</Text>
                    </View>
                    <View style={styles.roleCol}>
                      <View style={styles.roleBadge}>
                        <Text style={styles.roleText}>{member.role}</Text>
                      </View>
                      <Text style={styles.scopeText}>
                        {member.petScope === 'all'
                          ? 'All pets'
                          : `${member.petScope.length} pets`}
                      </Text>
                    </View>
                  </View>
                </StaggerCard>
              ))}
            </View>

            <Text style={styles.subSectionTitle}>Household Activity Log</Text>
            <View style={[styles.card, PawlyShadow.card]}>
              {activityFeed
                .filter((a) => selectedPetId === 'all' || a.petId === selectedPetId)
                .map((item, idx) => (
                  <View
                    key={item.id}
                    style={[styles.logRow, idx > 0 && styles.logDivider]}
                  >
                    <Text style={styles.logText}>
                      <Text style={styles.logActor}>{item.actorName}</Text> {item.action}
                    </Text>
                    <Text style={styles.logTime}>{item.timestamp}</Text>
                  </View>
                ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: { fontSize: 12, fontWeight: '500', color: PawlyColors.textSecondary },
  title: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: PawlyColors.textPrimary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
  },
  addBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  segmentWrap: { paddingHorizontal: PawlySpacing.lg, paddingTop: 8 },
  scroll: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 120 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  dayCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    gap: 4,
  },
  dayCardActive: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
  dayShort: { fontSize: 11, fontWeight: '600', color: PawlyColors.textSecondary },
  dayDate: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  dayTextActive: { color: '#FFFFFF' },
  dayDots: { flexDirection: 'row', gap: 3, marginTop: 2 },
  dayDot: { width: 5, height: 5, borderRadius: 2.5 },
  listGap: { gap: 10 },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
    gap: 10,
  },
  taskHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  timeText: { fontSize: 12, fontWeight: '700', color: PawlyColors.inkDark },
  taskTitle: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  portionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  portionRowDone: {
    backgroundColor: PawlyColors.surfaceWarm,
    borderColor: PawlyColors.borderWarm,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: PawlyColors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleDone: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
  portionPet: { fontSize: 13.5, fontWeight: '700', color: PawlyColors.textPrimary },
  portionNote: { fontSize: 12, color: PawlyColors.textSecondary },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.inkDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInitials: { fontSize: 14.5, fontWeight: '700', color: '#FFFFFF' },
  memberName: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  memberEmail: { fontSize: 12.5, color: PawlyColors.textSecondary },
  roleCol: { alignItems: 'flex-end', gap: 4 },
  roleBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceWarm,
  },
  roleText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.primary },
  scopeText: { fontSize: 11, fontWeight: '600', color: PawlyColors.textSecondary },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6 },
  logDivider: { borderTopWidth: 1, borderTopColor: PawlyColors.border, paddingTop: 10 },
  logText: { flex: 1, fontSize: 13, color: PawlyColors.textSecondary },
  logActor: { fontWeight: '700', color: PawlyColors.textPrimary },
  logTime: { fontSize: 11.5, fontWeight: '600', color: PawlyColors.textMuted },
});
