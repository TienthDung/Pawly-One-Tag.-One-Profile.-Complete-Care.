import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, PawPrint, QrCode, ShieldCheck } from 'lucide-react-native';
import { PetAvatarPicker } from '@/components/PetAvatarPicker';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function PetDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pets, updatePet, updatePetAvatar, settings } = usePetStore();
  const pet = pets.find((p) => p.id === id) ?? pets[0];

  const [name, setName] = useState(pet.name);
  const [breed, setBreed] = useState(pet.breed);
  const [weight, setWeight] = useState(String(pet.weightKg));
  const [accentColor, setAccentColor] = useState(pet.accentColor);

  const handleSave = () => {
    updatePet(pet.id, {
      name: name.trim() || pet.name,
      breed: breed.trim() || pet.breed,
      weightKg: Number(weight) || pet.weightKg,
      accentColor,
    });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Pastel Hero Stage (Reference Image 1 & 2) */}
        <View style={[styles.heroStage, { paddingTop: Math.max(insets.top, 14) + 8 }]}>
          <View style={styles.topNav}>
            <SpringPressable onPress={() => router.back()} style={styles.circleNavBtn}>
              <ArrowLeft size={19} color={PawlyColors.inkDark} />
            </SpringPressable>
            <SpringPressable
              onPress={() => router.push('/safety/public-preview')}
              style={styles.circleNavBtn}
            >
              <QrCode size={19} color={PawlyColors.inkDark} />
            </SpringPressable>
          </View>

          <PetAvatarPicker
            avatarUri={pet.avatarUri}
            presetAvatar={pet.presetAvatar}
            accentColor={accentColor}
            onChange={(payload) => updatePetAvatar(pet.id, payload)}
          />
        </View>

        {/* Overlapping Rounded White Detail Sheet */}
        <View style={styles.sheet}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.petName}>{pet.name}</Text>
              <Text style={styles.petSub}>
                {pet.breed} • {pet.tagCode}
              </Text>
            </View>
            <View style={styles.verifiedPill}>
              <ShieldCheck size={13} color={PawlyColors.vetVerifiedText} />
              <Text style={styles.verifiedText}>Active Tag</Text>
            </View>
          </View>

          {/* 3-Column Stat Tiles (Reference Image 2) */}
          <View style={styles.statsRow}>
            <View style={[styles.statTile, { backgroundColor: PawlyColors.surfaceMuted }]}>
              <Text style={styles.statValue}>
                {pet.gender === 'male' ? 'Male' : 'Female'}
              </Text>
              <Text style={styles.statLabel}>Sex</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: PawlyColors.surfaceWarm }]}>
              <Text style={styles.statValue}>{pet.ageYears} yrs</Text>
              <Text style={styles.statLabel}>Age</Text>
            </View>
            <View style={[styles.statTile, { backgroundColor: PawlyColors.vetVerifiedBg }]}>
              <Text style={styles.statValue}>
                {pet.weightKg} {settings.weightUnit}
              </Text>
              <Text style={styles.statLabel}>Weight</Text>
            </View>
          </View>

          {/* Editable Form */}
          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Pet Name</Text>
              <TextInput value={name} onChangeText={setName} style={styles.input} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Breed</Text>
              <TextInput value={breed} onChangeText={setBreed} style={styles.input} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Weight (kg)</Text>
              <TextInput
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Identifier Ring Color</Text>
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
          </View>

          <SpringPressable
            style={[styles.savePillBtn, PawlyShadow.floating]}
            onPress={handleSave}
          >
            <View style={styles.saveIconCircle}>
              <PawPrint size={18} color="#FFFFFF" />
            </View>
            <Text style={styles.saveText}>Save Pet Profile</Text>
          </SpringPressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.surface },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  heroStage: {
    backgroundColor: PawlyColors.surfaceWarm,
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 38,
    gap: 14,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleNavBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: PawlyColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...PawlyShadow.card,
  },
  sheet: {
    flex: 1,
    marginTop: -22,
    backgroundColor: PawlyColors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.lg,
    paddingBottom: 40,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  petName: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: PawlyColors.textPrimary,
  },
  petSub: {
    fontSize: 13.5,
    color: PawlyColors.textSecondary,
    marginTop: 2,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.vetVerifiedBg,
  },
  verifiedText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statTile: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  statLabel: { fontSize: 11.5, fontWeight: '500', color: PawlyColors.textSecondary },
  form: { gap: PawlySpacing.md },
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
  paletteRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  dot: { width: 32, height: 32, borderRadius: 16 },
  dotActive: { borderWidth: 3, borderColor: PawlyColors.inkDark },
  savePillBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    paddingRight: 20,
    gap: 12,
    marginTop: 4,
  },
  saveIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: PawlyColors.inkDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15.5,
    fontWeight: '700',
    color: '#FFFFFF',
    marginRight: 22,
  },
});
