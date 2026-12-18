import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PetAvatarPicker } from '@/components/PetAvatarPicker';
import { DemoDogBreed } from '@/components/DemoDogAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function NewPetScreen() {
  const { pets, addPet, careTasks, addCareTask } = usePetStore();
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('Shiba Inu');
  const [age, setAge] = useState('1');
  const [weight, setWeight] = useState('8.2');
  const [accentColor, setAccentColor] = useState<string>(PawlyColors.accentPalette[3]);
  const [avatarUri, setAvatarUri] = useState<string | undefined>();
  const [presetAvatar, setPresetAvatar] = useState<DemoDogBreed | undefined>('corgi');
  const [copySchedule, setCopySchedule] = useState(true);

  const handleCreate = () => {
    const petName = name.trim() || 'Milo';
    const newId = addPet({
      name: petName,
      species: 'dog',
      breed: breed.trim() || 'Mixed',
      ageYears: Number(age) || 1,
      weightKg: Number(weight) || 6,
      gender: 'male',
      accentColor,
      avatarUri,
      presetAvatar,
      lostMode: false,
      allergies: [],
      nextVaccineDate: '2027-02-15',
      nextVaccineName: 'Annual Booster',
    });

    if (copySchedule && careTasks[0]) {
      addCareTask({
        title: `${petName}'s Daily Feeding`,
        category: 'feeding',
        timeSlot: careTasks[0].timeSlot,
        scheduledDate: '2026-12-18',
        durationLabel: '30m',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        petIds: [newId],
        completedByPet: { [newId]: false },
        portionNotes: { [newId]: 'Copied from household feeding schedule' },
      });
    }

    router.back();
  };

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader title="Add New Pet" subtitle="Instant multi-pet sync" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <PetAvatarPicker
            avatarUri={avatarUri}
            presetAvatar={presetAvatar}
            accentColor={accentColor}
            onChange={({ avatarUri: uri, presetAvatar: preset }) => {
              setAvatarUri(uri);
              setPresetAvatar(preset);
            }}
          />

          <View style={styles.field}>
            <Text style={styles.label}>Pet Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Milo"
              placeholderTextColor={PawlyColors.textMuted}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Breed</Text>
            <TextInput value={breed} onChangeText={setBreed} style={styles.input} />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.label}>Age (yrs)</Text>
              <TextInput value={age} onChangeText={setAge} keyboardType="numeric" style={styles.input} />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.label}>Weight (kg)</Text>
              <TextInput value={weight} onChangeText={setWeight} keyboardType="decimal-pad" style={styles.input} />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Accent Color</Text>
            <View style={styles.paletteRow}>
              {PawlyColors.accentPalette.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setAccentColor(color)}
                  style={[
                    styles.dot,
                    { backgroundColor: color },
                    accentColor === color && styles.dotActive,
                  ]}
                />
              ))}
            </View>
          </View>

          <View style={styles.copyRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Copy Feeding Schedule</Text>
              <Text style={styles.sub}>
                Clone feeding times from {pets[0]?.name ?? 'existing pets'}
              </Text>
            </View>
            <Switch
              value={copySchedule}
              onValueChange={setCopySchedule}
              trackColor={{ false: PawlyColors.border, true: PawlyColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <SpringPressable
            style={[styles.saveBtn, PawlyShadow.floating]}
            onPress={handleCreate}
          >
            <Text style={styles.saveText}>Add to Household</Text>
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
  sub: { fontSize: 12, color: PawlyColors.textSecondary },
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
  row: { flexDirection: 'row', gap: 12 },
  paletteRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  dot: { width: 32, height: 32, borderRadius: 16 },
  dotActive: { borderWidth: 3, borderColor: PawlyColors.textPrimary },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 6,
  },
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
