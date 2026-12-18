import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AlertTriangle, Check } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function BulkLostScreen() {
  const { pets, setBulkLostMode } = usePetStore();
  const activePets = pets.filter((p) => !p.archived);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    activePets.filter((p) => p.lostMode).map((p) => p.id)
  );

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleActivate = () => {
    setBulkLostMode(selectedIds, true);
    router.back();
  };

  const handleClearAll = () => {
    setBulkLostMode(
      activePets.map((p) => p.id),
      false
    );
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Report Multiple Lost"
        subtitle="Activate Lost Mode across selected tags"
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.warnBanner}>
          <AlertTriangle size={20} color={PawlyColors.lostText} />
          <Text style={styles.warnText}>
            Selected pets will immediately unlock emergency contact & GPS alert on their QR/NFC tags.
          </Text>
        </View>

        <View style={styles.list}>
          {activePets.map((pet) => {
            const checked = selectedIds.includes(pet.id);
            return (
              <SpringPressable
                key={pet.id}
                onPress={() => toggle(pet.id)}
                style={[
                  styles.petRow,
                  PawlyShadow.card,
                  checked && styles.petRowSelected,
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  accentColor={pet.accentColor}
                  size={48}
                  ringWidth={2}
                  lostMode={checked}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{pet.name}</Text>
                  <Text style={styles.meta}>
                    {pet.breed} • {pet.tagCode}
                  </Text>
                </View>
                <View style={[styles.checkBox, checked && styles.checkBoxActive]}>
                  {checked && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </SpringPressable>
            );
          })}
        </View>

        <SpringPressable
          style={[styles.dangerBtn, PawlyShadow.floating]}
          onPress={handleActivate}
        >
          <Text style={styles.dangerBtnText}>
            Activate Lost Mode ({selectedIds.length})
          </Text>
        </SpringPressable>

        <SpringPressable style={styles.safeBtn} onPress={handleClearAll}>
          <Text style={styles.safeBtnText}>Mark All Pets Safe</Text>
        </SpringPressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg },
  warnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: PawlyRadius.md,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1,
    borderColor: '#FAD4D6',
  },
  warnText: { flex: 1, fontSize: 13, lineHeight: 19, color: PawlyColors.lostText, fontWeight: '600' },
  list: { gap: 10 },
  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.md,
    borderRadius: PawlyRadius.card,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  petRowSelected: {
    borderColor: PawlyColors.lostBorder,
    backgroundColor: PawlyColors.lostBg,
  },
  name: { fontSize: 15.5, fontWeight: '800', color: PawlyColors.textPrimary },
  meta: { fontSize: 12.5, color: PawlyColors.textSecondary },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: PawlyColors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: PawlyColors.lostBorder,
    borderColor: PawlyColors.lostBorder,
  },
  dangerBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: { fontSize: 15.5, fontWeight: '800', color: '#FFFFFF' },
  safeBtn: {
    height: 48,
    borderRadius: 16,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeBtnText: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.vetVerifiedText },
});
