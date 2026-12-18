import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { MedicalCategory, usePetStore } from '@/store/usePetStore';

const CATEGORIES: MedicalCategory[] = ['deworming', 'vaccine', 'checkup', 'weight', 'allergy'];

export default function AddHealthRecordScreen() {
  const { pets, addMedicalRecord } = usePetStore();
  const activePets = pets.filter((p) => !p.archived);

  const [selectedIds, setSelectedIds] = useState<string[]>(activePets.map((p) => p.id));
  const [category, setCategory] = useState<MedicalCategory>('deworming');
  const [title, setTitle] = useState('Monthly Heartworm & Flea Chew');
  const [notes, setNotes] = useState('Administered with evening meal.');

  const togglePet = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    const targets = selectedIds.length > 0 ? selectedIds : [activePets[0].id];
    addMedicalRecord(
      {
        petId: targets[0],
        title: title.trim() || 'Health Log',
        category,
        date: '2026-12-17',
        verification: 'owner-entered',
        notes: notes.trim() || 'Logged by owner.',
      },
      targets
    );
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Add Medical Record"
        subtitle="Supports Batch Entry for multiple pets"
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.field}>
            <Text style={styles.label}>Select Pets (Batch Entry)</Text>
            <View style={styles.chipRow}>
              {activePets.map((pet) => {
                const active = selectedIds.includes(pet.id);
                return (
                  <SpringPressable
                    key={pet.id}
                    onPress={() => togglePet(pet.id)}
                    style={[
                      styles.petChip,
                      active && {
                        backgroundColor: pet.accentColor,
                        borderColor: pet.accentColor,
                      },
                    ]}
                  >
                    {active && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                    <Text style={[styles.petChipText, active && { color: '#FFFFFF' }]}>
                      {pet.name}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <SpringPressable
                    key={c}
                    onPress={() => setCategory(c)}
                    style={[styles.catChip, active && styles.catChipActive]}
                  >
                    <Text style={[styles.catText, active && { color: '#FFFFFF' }]}>
                      {c}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Record Title</Text>
            <TextInput value={title} onChangeText={setTitle} style={styles.input} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              style={[styles.input, styles.textArea]}
            />
          </View>

          <SpringPressable style={[styles.saveBtn, PawlyShadow.floating]} onPress={handleSave}>
            <Text style={styles.saveText}>
              Save for {selectedIds.length || 1} Pet{selectedIds.length > 1 ? 's' : ''}
            </Text>
          </SpringPressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700', color: PawlyColors.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  petChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  petChipText: { fontSize: 13, fontWeight: '700', color: PawlyColors.textPrimary },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  catChipActive: { backgroundColor: PawlyColors.textPrimary },
  catText: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.textSecondary, textTransform: 'capitalize' },
  input: {
    height: 48,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    backgroundColor: PawlyColors.background,
    paddingHorizontal: 14,
    fontSize: 15,
    color: PawlyColors.textPrimary,
  },
  textArea: { height: 96, paddingTop: 12, textAlignVertical: 'top' },
  saveBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveText: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
});
