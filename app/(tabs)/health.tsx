import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  Pill,
  Scale,
  ShieldCheck,
  Stethoscope,
  Syringe,
  UserCheck,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { VerifiedRecordSheet } from '@/components/VerifiedRecordSheet';
import { DirectionalTabScene } from '@/components/FullScreenSlide';
import {
  InsetGroupedSection,
  IOSListRow,
  PillButton,
  ResponsiveContainer,
  StatusBadge,
} from '@/components/ui/PawlyPrimitives';
import { PawlyEmptyState } from '@/components/ui/PawlyEmptyState';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyLayout,
  PawlyRadius,
  PawlySpacing,
  PawlyTypography,
} from '@/constants/theme';
import { MedicalCategory, MedicalRecord, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

const SCROLL_CATEGORIES: { key: MedicalCategory; label: string }[] = [
  { key: 'vaccine', label: 'Vaccines' },
  { key: 'deworming', label: 'Deworming' },
  { key: 'checkup', label: 'Checkup' },
  { key: 'weight', label: 'Weight' },
];

function CategoryIcon({
  category,
  color,
}: {
  category: MedicalCategory;
  color: string;
}) {
  switch (category) {
    case 'vaccine':
      return <Syringe size={16} color={color} strokeWidth={2} />;
    case 'deworming':
      return <Pill size={16} color={color} strokeWidth={2} />;
    case 'weight':
      return <Scale size={16} color={color} strokeWidth={2} />;
    default:
      return <Stethoscope size={16} color={color} strokeWidth={2} />;
  }
}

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
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{
            paddingTop: Math.max(insets.top, 14) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 96,
          }}
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer style={styles.container}>
            {/* Apple Health Large Title Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: palette.textPrimary }]}>
                Health Records
              </Text>
              <PillButton
                label="Add"
                icon={<FilePlus2 size={15} color="#FFFFFF" />}
                onPress={() => router.push('/health/add')}
                variant="primary"
              />
            </View>

            {/* Compact Pet Selector directly above Category Chips */}
            <View style={styles.selectorCluster}>
              <View style={{ marginHorizontal: -PawlySpacing.lg }}>
                <PetContextBar />
              </View>

              <View style={styles.catFilterRow}>
                <Pressable
                  onPress={() => {
                    triggerHaptic('selection');
                    setCategoryFilter('all');
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: categoryFilter === 'all' }}
                  style={[
                    styles.catChip,
                    styles.catChipPinned,
                    {
                      backgroundColor:
                        categoryFilter === 'all'
                          ? PawlyColors.primary
                          : palette.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catText,
                      {
                        color:
                          categoryFilter === 'all'
                            ? '#FFFFFF'
                            : palette.textSecondary,
                      },
                      categoryFilter === 'all' && styles.catTextActive,
                    ]}
                  >
                    All
                  </Text>
                </Pressable>

                <ScrollView
                  horizontal
                  style={styles.catScroll}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.catRow}
                >
                  {SCROLL_CATEGORIES.map((cat) => {
                    const active = categoryFilter === cat.key;
                    return (
                      <Pressable
                        key={cat.key}
                        onPress={() => {
                          triggerHaptic('selection');
                          setCategoryFilter(cat.key);
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor: active
                              ? PawlyColors.primary
                              : palette.surface,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.catText,
                            { color: active ? '#FFFFFF' : palette.textSecondary },
                            active && styles.catTextActive,
                          ]}
                        >
                          {cat.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </View>

            {/* Compact iOS InsetGrouped Pet Health Overview */}
            <InsetGroupedSection
              title="Pets"
              footer="Tap a pet to inspect vaccines, weight, allergies, and medical profile."
            >
              {scopedPets.map((pet, idx) => (
                <IOSListRow
                  key={pet.id}
                  leading={
                    <PetAvatar
                      avatarUri={pet.avatarUri}
                      presetAvatar={pet.presetAvatar}
                      avatarIcon={pet.avatarIcon}
                      accentColor={pet.accentColor}
                      size={38}
                      ringWidth={1.5}
                    />
                  }
                  title={pet.name}
                  subtitle={`${pet.nextVaccineName} • Due ${pet.nextVaccineDate}`}
                  showChevron
                  showSeparator={idx < scopedPets.length - 1}
                  onPress={() =>
                    router.push({
                      pathname: '/health/pet/[petId]',
                      params: { petId: pet.id },
                    })
                  }
                />
              ))}
            </InsetGroupedSection>

            {/* iOS InsetGrouped Medical Records Timeline */}
            {filteredRecords.length > 0 ? (
              <InsetGroupedSection title="Medical Records">
                {filteredRecords.map((rec, idx) => {
                  const pet = activePets.find((p) => p.id === rec.petId);
                  const isVet = rec.verification === 'vet-verified';
                  return (
                    <IOSListRow
                      key={rec.id}
                      leading={
                        <View
                          style={[
                            styles.catIconPill,
                            { backgroundColor: PawlyColors.primary },
                          ]}
                        >
                          <CategoryIcon
                            category={rec.category}
                            color="#FFFFFF"
                          />
                        </View>
                      }
                      title={rec.title}
                      subtitle={`${pet?.name ?? 'Pet'} • ${rec.date}`}
                      trailing={
                        <StatusBadge
                          tone={isVet ? 'success' : 'neutral'}
                          label={isVet ? 'Verified' : 'Owner'}
                          icon={
                            isVet ? (
                              <ShieldCheck
                                size={12}
                                color={palette.vetVerifiedText}
                              />
                            ) : (
                              <UserCheck
                                size={12}
                                color={palette.textSecondary}
                              />
                            )
                          }
                        />
                      }
                      showChevron
                      showSeparator={idx < filteredRecords.length - 1}
                      onPress={() => setActiveRecord(rec)}
                    />
                  );
                })}
              </InsetGroupedSection>
            ) : (
              <PawlyEmptyState
                icon={
                  <Activity size={24} color={PawlyColors.primaryPressed} />
                }
                title="No health records"
                description="Add a vaccine, checkup, or weight entry for this filter."
                actionLabel="Add Record"
                onAction={() => router.push('/health/add')}
              />
            )}
          </ResponsiveContainer>
        </ScrollView>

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
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  container: {
    gap: PawlySpacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    ...PawlyTypography.title1,
    flex: 1,
  },
  selectorCluster: {
    gap: 10,
  },
  catFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catChipPinned: {
    zIndex: 2,
    marginRight: -14,
  },
  catScroll: {
    flex: 1,
    zIndex: 1,
    marginRight: -PawlySpacing.lg,
  },
  catRow: {
    gap: 8,
    paddingLeft: 22,
    paddingRight: PawlySpacing.lg,
  },
  catChip: {
    minHeight: PawlyLayout.minTouchTarget - 6,
    paddingHorizontal: 14,
    borderRadius: PawlyRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catText: {
    ...PawlyTypography.subheadline,
    fontWeight: '500',
  },
  catTextActive: {
    fontWeight: '700',
  },
  catIconPill: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
