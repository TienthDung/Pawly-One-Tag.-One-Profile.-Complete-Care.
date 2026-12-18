import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsAccountScreen() {
  const { user, updateUser } = usePetStore();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [householdName, setHouseholdName] = useState(user.householdName);
  const [phone, setPhone] = useState(user.emergencyPhone);

  const handleSave = () => {
    updateUser({
      displayName: displayName.trim() || user.displayName,
      householdName: householdName.trim() || user.householdName,
      emergencyPhone: phone.trim() || user.emergencyPhone,
    });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Account & Household" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.field}>
            <Text style={styles.label}>Display Name</Text>
            <TextInput value={displayName} onChangeText={setDisplayName} style={styles.input} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Household Name</Text>
            <TextInput value={householdName} onChangeText={setHouseholdName} style={styles.input} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Emergency Contact Phone</Text>
            <TextInput value={phone} onChangeText={setPhone} style={styles.input} />
          </View>
          <SpringPressable style={[styles.saveBtn, PawlyShadow.floating]} onPress={handleSave}>
            <Text style={styles.saveText}>Save Profile</Text>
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
