import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  FilePlus2,
  QrCode,
  ShieldCheck,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { VerifiedRecordSheet } from '@/components/VerifiedRecordSheet';
import { DirectionalTabScene } from '@/components/FullScreenSlide';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { MedicalCategory, MedicalRecord, usePetStore } from '@/store/usePetStore';

const SCROLL_CATEGORIES: { key: MedicalCategory; label: string }[] = [
  { key: 'vaccine', label: 'Vaccines' },
  { key: 'deworming', label: 'Deworming' },
  { key: 'checkup', label: 'Checkup' },
  { key: 'weight', label: 'Weight' },
];

export default function HealthTabScreen() {
  const insets = useSafeAreaInsets();
  const { pets, selectedPetId, medicalRecords, settings } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const [categoryFilter, setCategoryFilter] = useState<'all' | MedicalCategory>('all');
  const [activeRecord, setActiveRecord] = useState<MedicalRecord | null>(null);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);
  const scopedIds = new Set(scopedPets.map((p) => p.id));

  const filteredRecords = medicalRecords.filter((rec) => {
    if (!scopedIds.has(rec.petId)) return false;
    if (categoryFilter !== 'all' && rec.category !== categoryFilter) return false;
    return true;
  });

  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  const activeRecordPet = activeRecord
    ? activePets.find((p) => p.id === activeRecord.petId)
    : undefined;

  return (
    <DirectionalTabScene tabKey="health">
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <Text style={[styles.title, { color: palette.textPrimary }]}>Health Records</Text>
          <View style={styles.headerBtns}>
            <SpringPressable
              style={styles.iconPill}
              onPress={() => router.push('/safety/scan-qr')}
            >
              <QrCode size={16} color={palette.inkDark} />
              <Text style={[styles.iconPillText, { color: palette.inkDark }]}>Vet QR</Text>
            </SpringPressable>
            <SpringPressable
              style={styles.addBtn}
              onPress={() => router.push('/health/add')}
            >
              <FilePlus2 size={15} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add</Text>
            </SpringPressable>
          </View>
        </View>

        <PetContextBar showAdd={false} />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Pet Health Overview Cards -> Tap to open complete Pet Health Detail */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.overviewRow}
          >
            {scopedPets.map((pet) => (
              <SpringPressable
                key={pet.id}
                onPress={() =>
                  router.push({
                    pathname: '/health/pet/[petId]',
                    params: { petId: pet.id },
                  })
                }
                style={[
                  styles.overviewCard,
                  PawlyShadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.overviewTop}>
                  <PetAvatar
                    avatarUri={pet.avatarUri}
                    presetAvatar={pet.presetAvatar}
                    accentColor={pet.accentColor}
                    size={44}
                    ringWidth={2}
                  />
                  <View style={{ flex: 1 }}>
                    <View style={styles.nameWeightRow}>
                      <Text style={[styles.petName, { color: palette.textPrimary }]}>{pet.name}</Text>
                      <Text style={[styles.weightInlineText, { color: palette.inkDark }]}>
                        {formatWeight(pet.weightKg)}
                      </Text>
                    </View>
                    <Text style={[styles.petBreed, { color: palette.textSecondary }]}>{pet.breed}</Text>
                  </View>
                </View>

                <View style={[styles.passportStrip, { backgroundColor: palette.surfaceWarm }]}>
                  <View style={styles.passportStat}>
                    <Text style={[styles.statLabel, { color: palette.textSecondary }]}>Next Vaccine</Text>
                    <Text style={[styles.statValue, { color: palette.textPrimary }]} numberOfLines={1}>
                      {pet.nextVaccineName}
                    </Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.passportStat}>
                    <Text style={[styles.statLabel, { color: palette.textSecondary }]}>Due Date</Text>
                    <Text style={[styles.statValue, { color: palette.textPrimary }]}>
                      {pet.nextVaccineDate}
                    </Text>
                  </View>
                </View>

                {pet.allergies.length > 0 ? (
                  <View style={styles.allergyPill}>
                    <AlertCircle size={13} color={palette.lostText} />
                    <Text style={[styles.allergyText, { color: palette.lostText }]} numberOfLines={1}>
                      Allergy: {pet.allergies.join(', ')}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.okPill}>
                    <CheckCircle2 size={13} color={palette.vetVerifiedText} />
                    <Text style={[styles.okText, { color: palette.vetVerifiedText }]}>
                      No known allergies
                    </Text>
                  </View>
                )}
              </SpringPressable>
            ))}
          </ScrollView>

          {/* Pinned All + Scrollable Categories */}
          <View style={styles.filterSection}>
            <View style={styles.catFilterRow}>
              <SpringPressable
                onPress={() => setCategoryFilter('all')}
                style={[
                  styles.catChip,
                  styles.catChipPinned,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                  categoryFilter === 'all' && {
                    backgroundColor: palette.inkDark,
                    borderColor: palette.inkDark,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    { color: palette.textSecondary },
                    categoryFilter === 'all' && { color: palette.background, fontWeight: '700' },
                  ]}
                >
                  All
                </Text>
              </SpringPressable>

              <ScrollView
                horizontal
                style={{ flex: 1 }}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.catRow}
              >
                {SCROLL_CATEGORIES.map((cat) => {
                  const active = categoryFilter === cat.key;
                  return (
                    <SpringPressable
                      key={cat.key}
                      onPress={() => setCategoryFilter(cat.key)}
                      style={[
                        styles.catChip,
                        { backgroundColor: palette.surface, borderColor: palette.border },
                        active && {
                          backgroundColor: palette.inkDark,
                          borderColor: palette.inkDark,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.catText,
                          { color: palette.textSecondary },
                          active && { color: palette.background, fontWeight: '700' },
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </SpringPressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          {/* Minimalist Health Records -> Tap to slide up VerifiedRecordSheet */}
          <View style={styles.timeline}>
            {filteredRecords.map((rec, index) => {
              const pet = activePets.find((p) => p.id === rec.petId);
              const isVet = rec.verification === 'vet-verified';
              return (
                <StaggerCard key={rec.id} index={index}>
                  <SpringPressable
                    onPress={() => setActiveRecord(rec)}
                    style={[
                      styles.recordCard,
                      PawlyShadow.card,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <View style={styles.recordTop}>
                      <View style={styles.petTagPill}>
                        {pet && (
                          <View
                            style={[styles.petDot, { backgroundColor: pet.accentColor }]}
                          />
                        )}
                        <Text style={[styles.petTagText, { color: palette.textPrimary }]}>
                          {pet?.name ?? 'Pet'} • {rec.date}
                        </Text>
                      </View>
                      <View style={styles.verifyBadge}>
                        {isVet && <ShieldCheck size={13} color={palette.vetVerifiedText} />}
                        <Text
                          style={[
                            styles.verifyText,
                            {
                              color: isVet
                                ? palette.vetVerifiedText
                                : palette.textSecondary,
                            },
                          ]}
                        >
                          {isVet ? 'Vet-verified' : 'Owner-entered'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.recordMainRow}>
                      <Text
                        style={[styles.recordTitle, { color: palette.textPrimary, flex: 1 }]}
                        numberOfLines={1}
                      >
                        {rec.title}
                      </Text>
                      <ChevronRight size={17} color={palette.textMuted} />
                    </View>
                  </SpringPressable>
                </StaggerCard>
              );
            })}
          </View>
        </ScrollView>

        {/* Slide-up Verified Record Sheet (no new tab push) */}
        <VerifiedRecordSheet
          record={activeRecord}
          pet={activeRecordPet}
          onClose={() => setActiveRecord(null)}
        />
      </View>
    </DirectionalTabScene>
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
  title: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: PawlyColors.textPrimary,
  },
  headerBtns: { flexDirection: 'row', gap: 8 },
  iconPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    height: 36,
  },
  iconPillText: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.inkDark },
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
  scroll: { flex: 1 },
  content: { paddingVertical: 12, gap: PawlySpacing.lg, paddingBottom: 120 },
  overviewRow: { paddingHorizontal: PawlySpacing.lg, gap: 12 },
  overviewCard: {
    width: 260,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: 14,
    gap: 10,
  },
  overviewTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  petName: { fontSize: 15.5, fontWeight: '700', color: PawlyColors.textPrimary },
  weightInlineText: { fontSize: 13.5, fontWeight: '600', color: PawlyColors.inkDark },
  petBreed: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 1 },
  passportStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PawlyColors.surfaceWarm,
    borderRadius: 14,
    padding: 10,
    gap: 10,
  },
  passportStat: { flex: 1, gap: 2 },
  statDivider: { width: 1, height: 26, backgroundColor: PawlyColors.borderWarm },
  statLabel: { fontSize: 10.5, fontWeight: '600', color: PawlyColors.textSecondary },
  statValue: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.textPrimary },
  allergyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  allergyText: { fontSize: 12, fontWeight: '700', color: PawlyColors.lostText, flex: 1 },
  okPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  okText: { fontSize: 12, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  filterSection: { gap: 10 },
  catFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: PawlySpacing.lg,
  },
  catChipPinned: {
    marginRight: 8,
  },
  catRow: { paddingRight: PawlySpacing.lg, gap: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
  },
  catText: { fontSize: 12.5, fontWeight: '600' },
  timeline: { paddingHorizontal: PawlySpacing.lg, gap: 10 },
  recordCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: PawlySpacing.md,
    gap: 8,
  },
  recordTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  petTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  petDot: { width: 7, height: 7, borderRadius: 3.5 },
  petTagText: { fontSize: 12.5, fontWeight: '700' },
  verifyBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifyText: { fontSize: 12, fontWeight: '700' },
  recordTitle: { fontSize: 15.5, fontWeight: '700' },
  recordMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
