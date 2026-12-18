import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Plus, ArrowRight } from 'lucide-react-native';
import { PetAvatarPicker } from '@/components/PetAvatarPicker';
import { PET_COLOR_PALETTE, type PetAvatarIconKey } from '@/components/PetAvatar';
import { DemoDogBreed } from '@/components/DemoDogAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function CreatePetScreen() {
  const addPet = usePetStore((s) => s.addPet);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('Welsh Corgi');
  const [age, setAge] = useState('2');
  const [weight, setWeight] = useState('10.5');
  const [accentColor, setAccentColor] = useState<string>(PET_COLOR_PALETTE[0]);
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);
  const [presetAvatar, setPresetAvatar] = useState<DemoDogBreed | undefined>('corgi');
  const [avatarIcon, setAvatarIcon] = useState<PetAvatarIconKey | undefined>(undefined);
  const [savedCount, setSavedCount] = useState(0);

  const saveCurrentPet = () => {
    if (!name.trim()) return false;
    addPet({
      name: name.trim(),
      species: 'dog',
      breed: breed.trim() || 'Mixed Breed',
      ageYears: Number(age) || 1,
      weightKg: Number(weight) || 5,
      gender: 'male',
      accentColor,
      avatarUri,
      presetAvatar,
      avatarIcon,
      lostMode: false,
      allergies: [],
      nextVaccineDate: '2027-01-20',
      nextVaccineName: 'Annual Booster',
    });
    return true;
  };

  const handleSaveAndAddAnother = () => {
    if (saveCurrentPet()) {
      setSavedCount((c) => c + 1);
      setName('');
      setAvatarUri(undefined);
      setPresetAvatar('golden');
      setAccentColor(PawlyColors.accentPalette[(savedCount + 1) % PawlyColors.accentPalette.length]);
    }
  };

  const handleContinue = () => {
    if (name.trim()) {
      saveCurrentPet();
    }
    router.push('/(onboarding)/link-tag');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.stepLabel}>STEP 1 OF 2</Text>
        <Text style={styles.title}>Meet your best friend</Text>
        <Text style={styles.subtitle}>
          Add a real photo or pick a Pawly preset. You can add multiple pets right away.
        </Text>
      </View>

      {savedCount > 0 && (
        <View style={styles.savedBanner}>
          <Text style={styles.savedBannerText}>
            Added {savedCount} pet{savedCount > 1 ? 's' : ''} to your household!
          </Text>
        </View>
      )}

      <View style={[styles.card, PawlyShadow.card]}>
        <PetAvatarPicker
          avatarUri={avatarUri}
          presetAvatar={presetAvatar}
          avatarIcon={avatarIcon}
          accentColor={accentColor}
          onAccentColorChange={setAccentColor}
          onChange={({ avatarUri: uri, presetAvatar: preset, avatarIcon: icon }) => {
            setAvatarUri(uri);
            setPresetAvatar(preset);
            setAvatarIcon(icon);
          }}
        />

        <View style={styles.field}>
          <Text style={styles.label}>Pet Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Bo, Mit, Soc"
            placeholderTextColor={PawlyColors.textMuted}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Breed</Text>
          <TextInput
            value={breed}
            onChangeText={setBreed}
            placeholder="e.g. Welsh Corgi"
            placeholderTextColor={PawlyColors.textMuted}
            style={styles.input}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Age (yrs)</Text>
            <TextInput
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              style={styles.input}
            />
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
                  styles.colorDot,
                  { backgroundColor: color },
                  accentColor === color && styles.colorDotActive,
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <SpringPressable style={styles.secondaryBtn} onPress={handleSaveAndAddAnother}>
          <Plus size={18} color={PawlyColors.textPrimary} />
          <Text style={styles.secondaryBtnText}>Save & Add Another</Text>
        </SpringPressable>

        <SpringPressable style={[styles.primaryBtn, PawlyShadow.floating]} onPress={handleContinue}>
          <Text style={styles.primaryBtnText}>Continue to Smart Tag</Text>
          <ArrowRight size={18} color="#FFFFFF" />
        </SpringPressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.xl, paddingTop: 52, gap: PawlySpacing.lg, paddingBottom: 40 },
  header: { gap: 6 },
  stepLabel: { fontSize: 11.5, fontWeight: '800', color: PawlyColors.primary, letterSpacing: 1 },
  title: { fontSize: 26, fontWeight: '800', color: PawlyColors.textPrimary },
  subtitle: { fontSize: 14, lineHeight: 20, color: PawlyColors.textSecondary },
  savedBanner: {
    backgroundColor: PawlyColors.vetVerifiedBg,
    borderRadius: PawlyRadius.md,
    padding: 12,
  },
  savedBannerText: { fontSize: 13.5, fontWeight: '700', color: PawlyColors.vetVerifiedText },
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
  row: { flexDirection: 'row', gap: 12 },
  paletteRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorDotActive: { borderWidth: 3, borderColor: PawlyColors.textPrimary },
  actions: { gap: 10 },
  secondaryBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1.5,
    borderColor: PawlyColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  primaryBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
