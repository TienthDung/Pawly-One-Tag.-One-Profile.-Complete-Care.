import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function InviteFamilyScreen() {
  const { pets, inviteFamilyMember } = usePetStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Co-Caregiver' | 'Pet Sitter'>('Co-Caregiver');
  const [scope, setScope] = useState<'all' | 'selected'>('all');

  const handleInvite = () => {
    const cleanName = name.trim() || 'Minh Vo';
    inviteFamilyMember({
      name: cleanName,
      email: email.trim() || 'minh@pawly.app',
      role,
      petScope: scope === 'all' ? 'all' : [pets[0]?.id ?? 'pet-bo'],
      avatarInitials: cleanName.slice(0, 2).toUpperCase(),
      color: PawlyColors.petAccents.mit,
    });
    router.back();
  };

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader title="Invite Family Care" subtitle="Share real-time routines & alerts" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.field}>
            <Text style={styles.label}>Member Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Minh Vo"
              placeholderTextColor={PawlyColors.textMuted}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="minh@pawly.app"
              placeholderTextColor={PawlyColors.textMuted}
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <View style={styles.row}>
              {(['Co-Caregiver', 'Pet Sitter'] as const).map((r) => (
                <SpringPressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={[styles.choice, role === r && styles.choiceActive]}
                >
                  <Text style={[styles.choiceText, role === r && { color: '#FFFFFF' }]}>
                    {r}
                  </Text>
                </SpringPressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Pet Permissions</Text>
            <View style={styles.row}>
              <SpringPressable
                onPress={() => setScope('all')}
                style={[styles.choice, scope === 'all' && styles.choiceActive]}
              >
                <Text style={[styles.choiceText, scope === 'all' && { color: '#FFFFFF' }]}>
                  All Pets ({pets.length})
                </Text>
              </SpringPressable>
              <SpringPressable
                onPress={() => setScope('selected')}
                style={[styles.choice, scope === 'selected' && styles.choiceActive]}
              >
                <Text style={[styles.choiceText, scope === 'selected' && { color: '#FFFFFF' }]}>
                  Bo Only
                </Text>
              </SpringPressable>
            </View>
          </View>

          <SpringPressable style={[styles.saveBtn, PawlyShadow.floating]} onPress={handleInvite}>
            <Text style={styles.saveText}>Send Family Invite</Text>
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
  row: { flexDirection: 'row', gap: 10 },
  choice: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceActive: { backgroundColor: PawlyColors.primary, borderColor: PawlyColors.primary },
  choiceText: { fontSize: 13.5, fontWeight: '700', color: PawlyColors.textPrimary },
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
