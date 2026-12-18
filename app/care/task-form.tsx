import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function CareTaskFormScreen() {
  const { pets, addCareTask } = usePetStore();
  const activePets = pets.filter((p) => !p.archived);

  const [title, setTitle] = useState('Evening Brush & Teeth');
  const [timeSlot, setTimeSlot] = useState('20:00');
  const [selectedIds, setSelectedIds] = useState<string[]>(activePets.map((p) => p.id));
  const [notesByPet, setNotesByPet] = useState<Record<string, string>>({});

  const togglePet = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    const petIds = selectedIds.length > 0 ? selectedIds : [activePets[0].id];
    const completedByPet: Record<string, boolean> = {};
    const portionNotes: Record<string, string> = {};
    petIds.forEach((id) => {
      completedByPet[id] = false;
      portionNotes[id] = notesByPet[id]?.trim() || 'Standard routine';
    });

    addCareTask({
      title: title.trim() || 'Care Task',
      category: 'grooming',
      timeSlot: timeSlot.trim() || '19:00',
      scheduledDate: '2026-12-18',
      durationLabel: '20m',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      petIds,
      completedByPet,
      portionNotes,
    });
    router.back();
  };

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader title="New Shared Task" subtitle="Per-pet portion & dosage notes" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.field}>
            <Text style={styles.label}>Task Name</Text>
            <TextInput value={title} onChangeText={setTitle} style={styles.input} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Time Slot</Text>
            <TextInput value={timeSlot} onChangeText={setTimeSlot} style={styles.input} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Assign Pets</Text>
            <View style={styles.chipRow}>
              {activePets.map((pet) => {
                const active = selectedIds.includes(pet.id);
                return (
                  <SpringPressable
                    key={pet.id}
                    onPress={() => togglePet(pet.id)}
                    style={[
                      styles.petChip,
                      active && { backgroundColor: pet.accentColor, borderColor: pet.accentColor },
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

          {activePets
            .filter((p) => selectedIds.includes(p.id))
            .map((pet) => (
              <View key={pet.id} style={styles.field}>
                <Text style={styles.label}>{pet.name}'s Portion / Dosage Note</Text>
                <TextInput
                  value={notesByPet[pet.id] ?? ''}
                  onChangeText={(txt) => setNotesByPet((prev) => ({ ...prev, [pet.id]: txt }))}
                  placeholder={`Custom note for ${pet.name}...`}
                  placeholderTextColor={PawlyColors.textMuted}
                  style={styles.input}
                />
              </View>
            ))}

          <SpringPressable style={[styles.saveBtn, PawlyShadow.floating]} onPress={handleSave}>
            <Text style={styles.saveText}>Create Shared Task</Text>
          </SpringPressable>
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, paddingBottom: 40 },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: PawlyColors.textPrimary },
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
  saveBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
