import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { TopSheetSlide } from '@/components/TopSheetSlide';
import { router } from 'expo-router';
import { SlidingPillTabs, SpringPressable } from '@/components/MotionPrimitives';
import { PawlySelect, PawlySelectOption } from '@/components/PawlySelect';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import {
  MedicalCategory,
  RecordVerification,
  usePetStore,
} from '@/store/usePetStore';

const CATEGORY_OPTIONS: PawlySelectOption<MedicalCategory>[] = [
  { key: 'vaccine', label: 'Vaccine' },
  { key: 'deworming', label: 'Deworming' },
  { key: 'checkup', label: 'Checkup' },
  { key: 'weight', label: 'Weight' },
  { key: 'allergy', label: 'Allergy' },
];

function AddHealthRecordForm() {
  const { petId: initialPetParam } = useLocalSearchParams<{ petId?: string }>();
  const { pets, selectedPetId, settings, addMedicalRecord, updatePet } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const activePets = pets.filter((p) => !p.archived);
  const petOptions: PawlySelectOption<string>[] = activePets.map((p) => ({
    key: p.id,
    label: p.name,
  }));

  const initialValidPet =
    typeof initialPetParam === 'string' && activePets.some((p) => p.id === initialPetParam)
      ? initialPetParam
      : undefined;
  const scopedPet =
    selectedPetId !== 'all' && activePets.some((p) => p.id === selectedPetId)
      ? selectedPetId
      : undefined;

  const [petId, setPetId] = useState<string>(
    initialValidPet ?? scopedPet ?? activePets[0]?.id ?? ''
  );
  const [category, setCategory] = useState<MedicalCategory>('vaccine');
  const [openDropdown, setOpenDropdown] = useState<'pet' | 'category' | null>(null);
  const [verification, setVerification] = useState<RecordVerification>('owner-entered');
  const [title, setTitle] = useState('');
  const [recordDate, setRecordDate] = useState('2026-12-18');
  const [nextDueDate, setNextDueDate] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [vetName, setVetName] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = (): boolean => {
    const targetPetId = petId || activePets[0]?.id;
    if (!targetPetId) return false;

    const parsedWeight = Number(weightInput.replace(',', '.'));
    const hasValidWeight =
      weightInput.trim() !== '' && !Number.isNaN(parsedWeight) && parsedWeight > 0;

    addMedicalRecord({
      petId: targetPetId,
      title: title.trim() || `${category.charAt(0).toUpperCase()}${category.slice(1)} Log`,
      category,
      date: recordDate.trim() || '2026-12-18',
      verification,
      clinicName: clinicName.trim() || undefined,
      vetName: vetName.trim() || undefined,
      weightKg: hasValidWeight ? parsedWeight : undefined,
      nextDueDate: nextDueDate.trim() || undefined,
      notes: notes.trim() || 'Logged in Pawly.',
    });

    if (hasValidWeight) {
      updatePet(targetPetId, { weightKg: parsedWeight });
    }

    return true;
  };

  const handleSaveFromBottom = () => {
    const ok = handleSave();
    if (ok !== false && router.canGoBack()) {
      router.back();
    }
  };

  return (
    <TopSheetSlide title="Add Health Record" onDone={handleSave}>
      <View style={[styles.screen, { backgroundColor: 'transparent' }]}>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          {/* Pet Dropdown (Single-Pet Selection) */}
          {petOptions.length > 0 && (
            <PawlySelect
              label="Pets"
              options={petOptions}
              value={petId}
              open={openDropdown === 'pet'}
              onToggleOpen={() =>
                setOpenDropdown((cur) => (cur === 'pet' ? null : 'pet'))
              }
              onChange={setPetId}
            />
          )}

          {/* Category Dropdown */}
          <PawlySelect
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            open={openDropdown === 'category'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'category' ? null : 'category'))
            }
            onChange={setCategory}
          />

          {/* Record Title */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Rabies Booster / Annual Checkup"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
          </View>

          {/* Date & Next Due Date */}
          <View style={styles.twoCol}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>Date</Text>
              <TextInput
                value={recordDate}
                onChangeText={setRecordDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>

            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>Next Due Date</Text>
              <TextInput
                value={nextDueDate}
                onChangeText={setNextDueDate}
                placeholder="YYYY-MM-DD (optional)"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
          </View>

          {/* Verification Source */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Verification</Text>
            <SlidingPillTabs
              options={[
                { key: 'owner-entered', label: 'Owner-entered' },
                { key: 'vet-verified', label: 'Vet-verified' },
              ]}
              value={verification}
              onChange={setVerification}
            />
          </View>

          {/* Clinic & Vet */}
          <View style={styles.twoCol}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>Clinic Name</Text>
              <TextInput
                value={clinicName}
                onChangeText={setClinicName}
                placeholder="e.g. Saigon Pet Care"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>

            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>Veterinarian</Text>
              <TextInput
                value={vetName}
                onChangeText={setVetName}
                placeholder="e.g. Dr. Minh"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
          </View>

          {/* Weight */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Weight (kg, optional)
            </Text>
            <TextInput
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="decimal-pad"
              placeholder="e.g. 11.4"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
          </View>

          {/* Notes */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Clinical Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Dosage, observations, injection site..."
              placeholderTextColor={palette.textMuted}
              multiline
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
          </View>

          <SpringPressable style={[styles.saveBtn, PawlyShadow.floating]} onPress={handleSaveFromBottom}>
            <Text style={styles.saveText}>Save</Text>
          </SpringPressable>
        </View>
      </ScrollView>
      </View>
    </TopSheetSlide>
  );
}

export default function AddHealthRecordScreen() {
  return <AddHealthRecordForm />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, paddingBottom: 48 },
  card: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: { gap: 7 },
  twoCol: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    height: 46,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  textArea: { height: 92, paddingTop: 12, textAlignVertical: 'top' },
  saveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveText: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
});
