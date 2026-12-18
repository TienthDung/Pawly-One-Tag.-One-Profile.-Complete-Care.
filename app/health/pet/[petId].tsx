import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Plus,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Syringe,
} from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PetAvatar } from '@/components/PetAvatar';
import { VerifiedRecordSheet } from '@/components/VerifiedRecordSheet';
import { FullScreenSlideOverlay, PushScreenSlide } from '@/components/FullScreenSlide';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { MedicalRecord, usePetStore } from '@/store/usePetStore';

type ConfirmMode = 'save' | 'discard' | null;

export default function PetHealthDetailScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { pets, medicalRecords, settings, updatePet } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const pet =
    pets.find((p) => p.id === petId) ?? pets.find((p) => !p.archived) ?? pets[0];
  const petRecords = useMemo(
    () => medicalRecords.filter((r) => r.petId === pet?.id),
    [medicalRecords, pet?.id]
  );

  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<ConfirmMode>(null);

  const [draftWeight, setDraftWeight] = useState(String(pet?.weightKg ?? ''));
  const [draftVaccineName, setDraftVaccineName] = useState(pet?.nextVaccineName ?? '');
  const [draftVaccineDate, setDraftVaccineDate] = useState(pet?.nextVaccineDate ?? '');
  const [draftMicrochip, setDraftMicrochip] = useState(pet?.microchipId ?? '');
  const [draftAllergies, setDraftAllergies] = useState((pet?.allergies ?? []).join(', '));

  useEffect(() => {
    if (customizeOpen && pet) {
      setDraftWeight(String(pet.weightKg));
      setDraftVaccineName(pet.nextVaccineName);
      setDraftVaccineDate(pet.nextVaccineDate);
      setDraftMicrochip(pet.microchipId ?? '');
      setDraftAllergies(pet.allergies.join(', '));
      setConfirmMode(null);
    }
  }, [customizeOpen, pet]);

  if (!pet) return null;

  const parsedAllergies = draftAllergies
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const normalizedDraftWeight = Number(draftWeight);
  const isDirty =
    (!Number.isNaN(normalizedDraftWeight) &&
      draftWeight.trim() !== '' &&
      normalizedDraftWeight !== pet.weightKg) ||
    draftVaccineName.trim() !== pet.nextVaccineName ||
    draftVaccineDate.trim() !== pet.nextVaccineDate ||
    draftMicrochip.trim() !== (pet.microchipId ?? '') ||
    parsedAllergies.join('|') !== pet.allergies.join('|');

  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  const commitSave = () => {
    const validWeight =
      !Number.isNaN(normalizedDraftWeight) && normalizedDraftWeight > 0
        ? normalizedDraftWeight
        : pet.weightKg;
    updatePet(pet.id, {
      weightKg: validWeight,
      nextVaccineName: draftVaccineName.trim() || pet.nextVaccineName,
      nextVaccineDate: draftVaccineDate.trim() || pet.nextVaccineDate,
      microchipId: draftMicrochip.trim() || undefined,
      allergies: parsedAllergies,
    });
  };

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <ScreenHeader
          title={`${pet.name}'s Health`}
          rightElement={
            <SpringPressable
              onPress={() => setCustomizeOpen(true)}
              style={[
                styles.customizeBtn,
                { backgroundColor: palette.primary50 },
              ]}
            >
              <SlidersHorizontal size={14} color={PawlyColors.primaryPressed} />
              <Text style={styles.customizeText}>Customize</Text>
            </SpringPressable>
          }
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Identity & Core Vitals */}
          <StaggerCard index={0}>
            <View
              style={[
                styles.card,
                PawlyShadow.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.heroRow}>
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={62}
                  ringWidth={2.5}
                  lostMode={pet.lostMode}
                />
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={styles.nameWeightRow}>
                    <Text style={[styles.petName, { color: palette.textPrimary }]}>
                      {pet.name}
                    </Text>
                    <Text style={[styles.weightPlain, { color: palette.textPrimary }]}>
                      {formatWeight(pet.weightKg)}
                    </Text>
                  </View>
                  <Text style={[styles.petMeta, { color: palette.textSecondary }]}>
                    {pet.breed} • {pet.ageYears} yrs •{' '}
                    {pet.gender === 'male' ? 'Male' : 'Female'}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.metricsBar,
                  { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
                ]}
              >
                <View style={styles.metricCell}>
                  <View style={styles.metricHead}>
                    <QrCode size={13} color={PawlyColors.primaryPressed} />
                    <Text style={[styles.metricLabel, { color: palette.textSecondary }]}>
                      Smart Tag
                    </Text>
                  </View>
                  <Text style={[styles.metricVal, { color: palette.textPrimary }]}>
                    {pet.tagCode}
                  </Text>
                </View>

                <View style={[styles.metricDiv, { backgroundColor: palette.border }]} />

                <View style={styles.metricCell}>
                  <View style={styles.metricHead}>
                    <Cpu size={13} color={PawlyColors.primaryPressed} />
                    <Text style={[styles.metricLabel, { color: palette.textSecondary }]}>
                      Microchip
                    </Text>
                  </View>
                  <Text
                    style={[styles.metricVal, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {pet.microchipId ?? 'Not linked'}
                  </Text>
                </View>
              </View>
            </View>
          </StaggerCard>

          {/* Vaccine & Allergy Snapshot */}
          <StaggerCard index={1}>
            <View
              style={[
                styles.card,
                PawlyShadow.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={styles.infoRow}>
                <Syringe size={17} color={PawlyColors.primaryPressed} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                    Next Vaccine: {pet.nextVaccineName}
                  </Text>
                  <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
                    Due {pet.nextVaccineDate}
                  </Text>
                </View>
              </View>

              <View style={[styles.divider, { backgroundColor: palette.border }]} />

              <View style={styles.infoRow}>
                {pet.allergies.length > 0 ? (
                  <AlertCircle size={17} color={palette.lostText} />
                ) : (
                  <CheckCircle2 size={17} color={palette.vetVerifiedText} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                    Allergy Profile
                  </Text>
                  <Text
                    style={[
                      styles.rowSub,
                      {
                        color:
                          pet.allergies.length > 0
                            ? palette.lostText
                            : palette.vetVerifiedText,
                      },
                    ]}
                  >
                    {pet.allergies.length > 0
                      ? pet.allergies.join(', ')
                      : 'No known allergies'}
                  </Text>
                </View>
              </View>
            </View>
          </StaggerCard>

          {/* Pet Medical Records */}
          <StaggerCard index={2}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                Health Records ({petRecords.length})
              </Text>
              <SpringPressable
                onPress={() =>
                  router.push({ pathname: '/health/add', params: { petId: pet.id } })
                }
                style={styles.inlineAddBtn}
              >
                <Plus size={14} color={PawlyColors.primaryPressed} />
                <Text style={styles.inlineAddText}>Add Record</Text>
              </SpringPressable>
            </View>

            <View style={{ gap: 10 }}>
              {petRecords.map((rec) => {
                const isVet = rec.verification === 'vet-verified';
                return (
                  <SpringPressable
                    key={rec.id}
                    onPress={() => setSelectedRecord(rec)}
                    style={[
                      styles.recordCard,
                      PawlyShadow.card,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <View style={styles.recordTop}>
                      <Text style={[styles.recordDate, { color: palette.textSecondary }]}>
                        {rec.date} • {rec.category}
                      </Text>
                      <View style={styles.verifyRow}>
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
                    <View style={styles.recordBodyRow}>
                      <Text
                        style={[styles.recordTitle, { color: palette.textPrimary, flex: 1 }]}
                        numberOfLines={1}
                      >
                        {rec.title}
                      </Text>
                      <ChevronRight size={17} color={palette.textMuted} />
                    </View>
                  </SpringPressable>
                );
              })}
            </View>
          </StaggerCard>
        </ScrollView>

        {/* Slide-up Verified Record Detail */}
        <VerifiedRecordSheet
          record={selectedRecord}
          pet={pet}
          onClose={() => setSelectedRecord(null)}
        />

        {/* Full-Screen Customize Health Drawer (slides Right -> Left, with save/discard warning panel) */}
        <FullScreenSlideOverlay
          visible={customizeOpen}
          direction="right-to-left"
          title="Customize Health Info"
          subtitle={pet.name}
          onBeforeClose={() => {
            if (isDirty) {
              setConfirmMode('discard');
              return false;
            }
            return true;
          }}
          onClose={() => setCustomizeOpen(false)}
        >
          {({ close }) => (
            <View style={{ flex: 1 }}>
              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.editorContent}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Weight (kg)
                  </Text>
                  <TextInput
                    value={draftWeight}
                    onChangeText={setDraftWeight}
                    keyboardType="decimal-pad"
                    placeholder="e.g. 11.4"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Next Vaccine
                  </Text>
                  <TextInput
                    value={draftVaccineName}
                    onChangeText={setDraftVaccineName}
                    placeholder="e.g. Rabies Booster"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Next Vaccine Due Date (YYYY-MM-DD)
                  </Text>
                  <TextInput
                    value={draftVaccineDate}
                    onChangeText={setDraftVaccineDate}
                    placeholder="2026-12-28"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Microchip ID
                  </Text>
                  <TextInput
                    value={draftMicrochip}
                    onChangeText={setDraftMicrochip}
                    placeholder="Optional 15-digit ID"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Known Allergies (comma separated)
                  </Text>
                  <TextInput
                    value={draftAllergies}
                    onChangeText={setDraftAllergies}
                    placeholder="e.g. Chicken protein, Dairy"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <SpringPressable
                  onPress={() => {
                    if (isDirty) {
                      setConfirmMode('save');
                    } else {
                      close();
                    }
                  }}
                  style={[styles.saveBtn, PawlyShadow.floating]}
                >
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </SpringPressable>
              </ScrollView>

              {/* Warning Confirm Dialog inside Customize Overlay (Save Confirm / Unsaved Exit) */}
              {confirmMode !== null && (
                <Pressable
                  style={styles.warnBackdrop}
                  onPress={() => setConfirmMode(null)}
                >
                  <Pressable
                    style={[
                      styles.warnCard,
                      PawlyShadow.floating,
                      { backgroundColor: palette.surface },
                    ]}
                    onPress={() => {}}
                  >
                    <View
                      style={[
                        styles.warnIconBadge,
                        {
                          backgroundColor:
                            confirmMode === 'discard'
                              ? palette.lostBg
                              : palette.primary50,
                        },
                      ]}
                    >
                      {confirmMode === 'discard' ? (
                        <AlertTriangle size={24} color={palette.lostText} />
                      ) : (
                        <ShieldCheck size={24} color={PawlyColors.primaryPressed} />
                      )}
                    </View>

                    <Text style={[styles.warnTitle, { color: palette.textPrimary }]}>
                      {confirmMode === 'discard'
                        ? 'Unsaved changes'
                        : 'Save health updates?'}
                    </Text>

                    <Text style={[styles.warnBody, { color: palette.textSecondary }]}>
                      {confirmMode === 'discard'
                        ? `You edited ${pet.name}'s health details without saving. Do you want to save before exiting?`
                        : `Apply these updated health details for ${pet.name}?`}
                    </Text>

                    {confirmMode === 'save' ? (
                      <View style={styles.warnActions}>
                        <SpringPressable
                          onPress={() => setConfirmMode(null)}
                          style={[
                            styles.warnSecondaryBtn,
                            { backgroundColor: palette.surfaceMuted },
                          ]}
                        >
                          <Text
                            style={[styles.warnSecondaryText, { color: palette.textPrimary }]}
                          >
                            Cancel
                          </Text>
                        </SpringPressable>
                        <SpringPressable
                          onPress={() => {
                            commitSave();
                            setConfirmMode(null);
                            close();
                          }}
                          style={styles.warnPrimaryBtn}
                        >
                          <Text style={styles.warnPrimaryText}>Confirm Save</Text>
                        </SpringPressable>
                      </View>
                    ) : (
                      <View style={styles.warnStackActions}>
                        <SpringPressable
                          onPress={() => {
                            commitSave();
                            setConfirmMode(null);
                            close();
                          }}
                          style={styles.warnPrimaryFullBtn}
                        >
                          <Text style={styles.warnPrimaryText}>Save & Exit</Text>
                        </SpringPressable>

                        <View style={styles.warnActions}>
                          <SpringPressable
                            onPress={() => {
                              setConfirmMode(null);
                              close();
                            }}
                            style={[
                              styles.warnSecondaryBtn,
                              { backgroundColor: palette.lostBg },
                            ]}
                          >
                            <Text style={[styles.warnDiscardText, { color: palette.lostText }]}>
                              Discard
                            </Text>
                          </SpringPressable>

                          <SpringPressable
                            onPress={() => setConfirmMode(null)}
                            style={[
                              styles.warnSecondaryBtn,
                              { backgroundColor: palette.surfaceMuted },
                            ]}
                          >
                            <Text
                              style={[styles.warnSecondaryText, { color: palette.textPrimary }]}
                            >
                              Keep Editing
                            </Text>
                          </SpringPressable>
                        </View>
                      </View>
                    )}
                  </Pressable>
                </Pressable>
              )}
            </View>
          )}
        </FullScreenSlideOverlay>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.md, paddingBottom: 48 },
  customizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: PawlyRadius.pill,
  },
  customizeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: PawlySpacing.lg,
    gap: 14,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  nameWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  petName: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  weightPlain: {
    fontSize: 15,
    fontWeight: '600',
  },
  petMeta: {
    fontSize: 13,
  },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 12,
  },
  metricCell: { flex: 1, gap: 3 },
  metricHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metricLabel: { fontSize: 11.5, fontWeight: '500' },
  metricVal: { fontSize: 13, fontWeight: '700' },
  metricDiv: { width: 1, height: 28 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTitle: { fontSize: 14.5, fontWeight: '700' },
  rowSub: { fontSize: 12.5, marginTop: 2 },
  divider: { height: 1 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  inlineAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  inlineAddText: {
    fontSize: 13,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  recordCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: PawlySpacing.md,
    gap: 8,
  },
  recordTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recordDate: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  verifyRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifyText: { fontSize: 12, fontWeight: '700' },
  recordBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recordTitle: { fontSize: 15.5, fontWeight: '700' },
  editorContent: {
    padding: PawlySpacing.xl,
    gap: 14,
    paddingBottom: 40,
  },
  field: { gap: 6 },
  fieldLabel: { fontSize: 12.5, fontWeight: '600' },
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  saveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  saveBtnText: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
  warnBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 29, 32, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.xl,
  },
  warnCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 26,
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 12,
  },
  warnIconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  warnBody: {
    fontSize: 13.5,
    lineHeight: 19.5,
    textAlign: 'center',
  },
  warnActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  warnStackActions: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  warnPrimaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnPrimaryFullBtn: {
    width: '100%',
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  warnSecondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  warnDiscardText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
