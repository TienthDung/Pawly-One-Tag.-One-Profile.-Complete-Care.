import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AlertTriangle, Check, ShieldCheck } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide, usePushSlideBack } from '@/components/FullScreenSlide';
import { PetAvatar } from '@/components/PetAvatar';
import { LostPinModal } from '@/components/LostPinModal';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

function BulkLostForm() {
  const slideBack = usePushSlideBack();
  const { petId: initialPetParam } = useLocalSearchParams<{ petId?: string }>();
  const { pets, settings, setBulkLostMode } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const activePets = pets.filter((p) => !p.archived);
  const initialSelected = () => {
    const existingLost = activePets.filter((p) => p.lostMode).map((p) => p.id);
    if (
      typeof initialPetParam === 'string' &&
      activePets.some((p) => p.id === initialPetParam) &&
      !existingLost.includes(initialPetParam)
    ) {
      return [...existingLost, initialPetParam];
    }
    return existingLost;
  };

  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelected);
  const [pinOpen, setPinOpen] = useState(false);

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRequestActivate = () => {
    if (selectedIds.length === 0) return;
    setPinOpen(true);
  };

  const handleConfirmLost = () => {
    setBulkLostMode(selectedIds, true);
    setPinOpen(false);
    slideBack();
  };

  const handleClearAll = () => {
    setBulkLostMode(
      activePets.map((p) => p.id),
      false
    );
    slideBack();
  };

  const selectedNames = activePets
    .filter((p) => selectedIds.includes(p.id))
    .map((p) => p.name)
    .join(', ');

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader
        title="Report Lost"
        subtitle="Select missing pet(s) and confirm with owner PIN"
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.warnBanner,
            { backgroundColor: palette.lostBg, borderColor: '#FAD4D6' },
          ]}
        >
          <AlertTriangle size={20} color={palette.lostText} />
          <Text style={[styles.warnText, { color: palette.lostText }]}>
            Selected pets will immediately unlock emergency contact & live GPS alert on their Smart Tags.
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
                  {
                    backgroundColor: checked ? palette.lostBg : palette.surface,
                    borderColor: checked
                      ? PawlyColors.lostBorder
                      : palette.border,
                  },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={48}
                  ringWidth={2}
                  lostMode={checked}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: palette.textPrimary }]}>
                    {pet.name}
                  </Text>
                  <Text style={[styles.meta, { color: palette.textSecondary }]}>
                    {pet.breed} • {pet.tagCode}
                  </Text>
                </View>
                <View
                  style={[
                    styles.checkBox,
                    { borderColor: palette.textMuted },
                    checked && styles.checkBoxActive,
                  ]}
                >
                  {checked && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </SpringPressable>
            );
          })}
        </View>

        <SpringPressable
          disabled={selectedIds.length === 0}
          style={[
            styles.dangerBtn,
            PawlyShadow.floating,
            selectedIds.length === 0 && { opacity: 0.45 },
          ]}
          onPress={handleRequestActivate}
        >
          <AlertTriangle size={18} color="#FFFFFF" />
          <Text style={styles.dangerBtnText}>
            Report Lost{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
          </Text>
        </SpringPressable>

        <SpringPressable
          style={[
            styles.safeBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
          onPress={handleClearAll}
        >
          <ShieldCheck size={17} color={palette.vetVerifiedText} />
          <Text style={[styles.safeBtnText, { color: palette.vetVerifiedText }]}>
            Mark All Safe
          </Text>
        </SpringPressable>
      </ScrollView>

      <LostPinModal
        visible={pinOpen}
        targetLabel={selectedNames || undefined}
        onCancel={() => setPinOpen(false)}
        onConfirmSuccess={handleConfirmLost}
      />
    </View>
  );
}

export default function BulkLostScreen() {
  return (
    <PushScreenSlide>
      <BulkLostForm />
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 42 },
  warnBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
  },
  warnText: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  list: { gap: 10 },
  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.md,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
  },
  name: { fontSize: 15.5, fontWeight: '800' },
  meta: { fontSize: 12.5 },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: PawlyColors.lostBorder,
    borderColor: PawlyColors.lostBorder,
  },
  dangerBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: PawlyColors.lostBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerBtnText: { fontSize: 15.5, fontWeight: '800', color: '#FFFFFF' },
  safeBtn: {
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  safeBtnText: { fontSize: 14.5, fontWeight: '700' },
});
