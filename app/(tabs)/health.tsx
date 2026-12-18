import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  QrCode,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { MedicalCategory, usePetStore } from '@/store/usePetStore';

const CATEGORIES: { key: 'all' | MedicalCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'vaccine', label: 'Vaccines' },
  { key: 'deworming', label: 'Deworming' },
  { key: 'checkup', label: 'Checkup' },
  { key: 'weight', label: 'Weight' },
];

export default function HealthTabScreen() {
  const insets = useSafeAreaInsets();
  const { pets, selectedPetId, medicalRecords, settings } = usePetStore();
  const [categoryFilter, setCategoryFilter] = useState<'all' | MedicalCategory>('all');
  const [vetOnly, setVetOnly] = useState(false);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);
  const scopedIds = new Set(scopedPets.map((p) => p.id));

  const filteredRecords = medicalRecords.filter((rec) => {
    if (!scopedIds.has(rec.petId)) return false;
    if (categoryFilter !== 'all' && rec.category !== categoryFilter) return false;
    if (vetOnly && rec.verification !== 'vet-verified') return false;
    return true;
  });

  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <View>
          <Text style={styles.subtitle}>Medical Passport</Text>
          <Text style={styles.title}>Health Records</Text>
        </View>
        <View style={styles.headerBtns}>
          <SpringPressable
            style={styles.iconPill}
            onPress={() => router.push('/safety/scan-qr')}
          >
            <QrCode size={16} color={PawlyColors.inkDark} />
            <Text style={styles.iconPillText}>Vet QR</Text>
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

      <PetContextBar />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Health Passport Cards (Reference Image 1 & 2 Stat Capsule) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.overviewRow}
        >
          {scopedPets.map((pet) => (
            <SpringPressable
              key={pet.id}
              onPress={() =>
                router.push({ pathname: '/pets/[id]', params: { id: pet.id } })
              }
              style={[styles.overviewCard, PawlyShadow.card]}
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
                  <Text style={styles.petName}>{pet.name}</Text>
                  <Text style={styles.petBreed}>{pet.breed}</Text>
                </View>
                <View style={styles.weightChip}>
                  <Text style={styles.weightChipText}>{formatWeight(pet.weightKg)}</Text>
                </View>
              </View>

              <View style={styles.passportStrip}>
                <View style={styles.passportStat}>
                  <Text style={styles.statLabel}>Next Vaccine</Text>
                  <Text style={styles.statValue} numberOfLines={1}>
                    {pet.nextVaccineName}
                  </Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.passportStat}>
                  <Text style={styles.statLabel}>Due Date</Text>
                  <Text style={styles.statValue}>{pet.nextVaccineDate}</Text>
                </View>
              </View>

              {pet.allergies.length > 0 ? (
                <View style={styles.allergyPill}>
                  <AlertCircle size={13} color={PawlyColors.lostText} />
                  <Text style={styles.allergyText} numberOfLines={1}>
                    Allergy: {pet.allergies.join(', ')}
                  </Text>
                </View>
              ) : (
                <View style={styles.okPill}>
                  <CheckCircle2 size={13} color={PawlyColors.vetVerifiedText} />
                  <Text style={styles.okText}>No known allergies</Text>
                </View>
              )}
            </SpringPressable>
          ))}
        </ScrollView>

        {/* Category Pills + Vet Verified Filter */}
        <View style={styles.filterSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catRow}
          >
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.key;
              return (
                <SpringPressable
                  key={cat.key}
                  onPress={() => setCategoryFilter(cat.key)}
                  style={[styles.catChip, active && styles.catChipActive]}
                >
                  <Text style={[styles.catText, active && styles.catTextActive]}>
                    {cat.label}
                  </Text>
                </SpringPressable>
              );
            })}
          </ScrollView>

          <SpringPressable
            onPress={() => setVetOnly((v) => !v)}
            style={[styles.vetToggle, vetOnly && styles.vetToggleActive]}
          >
            <ShieldCheck
              size={14}
              color={vetOnly ? '#FFFFFF' : PawlyColors.vetVerifiedText}
            />
            <Text style={[styles.vetToggleText, vetOnly && { color: '#FFFFFF' }]}>
              Vet-verified only
            </Text>
          </SpringPressable>
        </View>

        {/* Medical Timeline */}
        <View style={styles.timeline}>
          {filteredRecords.map((rec, index) => {
            const pet = activePets.find((p) => p.id === rec.petId);
            const isVet = rec.verification === 'vet-verified';
            return (
              <StaggerCard key={rec.id} index={index}>
                <SpringPressable
                  onPress={() =>
                    router.push({
                      pathname: '/health/[recordId]',
                      params: { recordId: rec.id },
                    })
                  }
                  style={[styles.recordCard, PawlyShadow.card]}
                >
                  <View style={styles.recordTop}>
                    {pet && (
                      <View style={styles.petTagPill}>
                        <View
                          style={[styles.petDot, { backgroundColor: pet.accentColor }]}
                        />
                        <Text style={styles.petTagText}>{pet.name}</Text>
                      </View>
                    )}
                    <View
                      style={[
                        styles.verifyBadge,
                        {
                          backgroundColor: isVet
                            ? PawlyColors.vetVerifiedBg
                            : PawlyColors.ownerEnteredBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.verifyText,
                          {
                            color: isVet
                              ? PawlyColors.vetVerifiedText
                              : PawlyColors.ownerEnteredText,
                          },
                        ]}
                      >
                        {isVet ? 'Vet-verified' : 'Owner-entered'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.recordTitle}>{rec.title}</Text>
                  <Text style={styles.recordNotes} numberOfLines={2}>
                    {rec.notes}
                  </Text>

                  <View style={styles.recordFooter}>
                    <View style={styles.clinicRow}>
                      <Stethoscope size={13} color={PawlyColors.textSecondary} />
                      <Text style={styles.recordMeta}>
                        {rec.clinicName ?? 'Home log'}
                      </Text>
                    </View>
                    <Text style={styles.recordDate}>{rec.date}</Text>
                  </View>
                </SpringPressable>
              </StaggerCard>
            );
          })}
        </View>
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
  headerBtns: { flexDirection: 'row', gap: 8 },
  iconPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    height: 38,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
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
  petName: { fontSize: 15.5, fontWeight: '700', color: PawlyColors.textPrimary },
  petBreed: { fontSize: 12, color: PawlyColors.textSecondary },
  weightChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  weightChipText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.inkDark },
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
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: PawlyColors.lostBg,
  },
  allergyText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.lostText, flex: 1 },
  okPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: PawlyColors.vetVerifiedBg,
  },
  okText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  filterSection: { gap: 10 },
  catRow: { paddingHorizontal: PawlySpacing.lg, gap: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  catChipActive: {
    backgroundColor: PawlyColors.inkDark,
    borderColor: PawlyColors.inkDark,
  },
  catText: { fontSize: 12.5, fontWeight: '600', color: PawlyColors.textSecondary },
  catTextActive: { color: '#FFFFFF', fontWeight: '700' },
  vetToggle: {
    alignSelf: 'flex-start',
    marginLeft: PawlySpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.vetVerifiedBg,
  },
  vetToggleActive: { backgroundColor: PawlyColors.vetVerifiedText },
  vetToggleText: { fontSize: 12, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  timeline: { paddingHorizontal: PawlySpacing.lg, gap: 10 },
  recordCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
    gap: 8,
  },
  recordTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  petTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  petDot: { width: 7, height: 7, borderRadius: 3.5 },
  petTagText: { fontSize: 12, fontWeight: '700', color: PawlyColors.textPrimary },
  verifyBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: PawlyRadius.pill },
  verifyText: { fontSize: 11.5, fontWeight: '700' },
  recordTitle: { fontSize: 15.5, fontWeight: '700', color: PawlyColors.textPrimary },
  recordNotes: { fontSize: 13, lineHeight: 19, color: PawlyColors.textSecondary },
  recordFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  clinicRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  recordMeta: { fontSize: 12, color: PawlyColors.textSecondary, fontWeight: '600' },
  recordDate: { fontSize: 12, color: PawlyColors.textMuted, fontWeight: '600' },
});
