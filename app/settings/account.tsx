import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsAccountScreen() {
  const { user, settings, updateUser } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [email, setEmail] = useState(user.email);
  const [householdName, setHouseholdName] = useState(user.householdName);
  const [bio, setBio] = useState(user.bio ?? '');
  const [phone, setPhone] = useState(user.emergencyPhone);

  const handleSave = () => {
    updateUser({
      displayName: displayName.trim() || user.displayName,
      email: email.trim() || user.email,
      householdName: householdName.trim() || user.householdName,
      bio: bio.trim(),
      emergencyPhone: phone.trim() || user.emergencyPhone,
    });
    router.back();
  };

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader title="Account & Household" />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Display Name</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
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
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Google Mail</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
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
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Household Name</Text>
            <TextInput
              value={householdName}
              onChangeText={setHouseholdName}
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
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Short Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              multiline
              maxLength={120}
              style={[
                styles.input,
                {
                  height: 74,
                  paddingTop: 12,
                  textAlignVertical: 'top',
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
          </View>
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Emergency Contact Phone
            </Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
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
          <SpringPressable style={[styles.saveBtn, PawlyShadow.floating]} onPress={handleSave}>
            <Text style={styles.saveText}>Save Profile</Text>
          </SpringPressable>
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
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
  saveBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveText: { fontSize: 15.5, fontWeight: '800', color: '#FFFFFF' },
});
