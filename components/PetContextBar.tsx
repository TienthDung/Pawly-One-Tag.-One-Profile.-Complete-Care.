import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PawPrint, Plus } from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

/**
 * Vertical Capsule Pet Selector inspired by reference Image 2 (Categories)
 */
export function PetContextBar() {
  const pets = usePetStore((s) => s.pets);
  const selectedPetId = usePetStore((s) => s.selectedPetId);
  const selectPet = usePetStore((s) => s.selectPet);

  const activePets = pets.filter((p) => !p.archived);
  const anyLost = activePets.some((p) => p.lostMode);

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        <SpringPressable
          onPress={() => selectPet('all')}
          style={[
            styles.capsule,
            selectedPetId === 'all' && styles.capsuleAllActive,
          ]}
        >
          <View
            style={[
              styles.avatarCircle,
              selectedPetId === 'all' && styles.avatarCircleActive,
            ]}
          >
            <PawPrint
              size={20}
              color={selectedPetId === 'all' ? PawlyColors.inkDark : PawlyColors.textPrimary}
            />
            {anyLost && <View style={styles.lostMiniDot} />}
          </View>
          <Text
            style={[
              styles.capsuleLabel,
              selectedPetId === 'all' && styles.capsuleLabelActive,
            ]}
          >
            All ({activePets.length})
          </Text>
        </SpringPressable>

        {activePets.map((pet) => {
          const isSelected = selectedPetId === pet.id;
          return (
            <SpringPressable
              key={pet.id}
              onPress={() => selectPet(pet.id)}
              style={[
                styles.capsule,
                isSelected && styles.capsulePetActive,
              ]}
            >
              <View style={styles.avatarRing}>
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  accentColor={isSelected ? '#FFFFFF' : pet.accentColor}
                  size={44}
                  ringWidth={2}
                  lostMode={pet.lostMode}
                />
              </View>
              <Text
                style={[
                  styles.capsuleLabel,
                  isSelected && styles.capsuleLabelActive,
                ]}
                numberOfLines={1}
              >
                {pet.name}
              </Text>
            </SpringPressable>
          );
        })}

        <SpringPressable
          onPress={() => router.push('/pets/new')}
          style={styles.addCapsule}
          accessibilityLabel="Add new pet"
        >
          <View style={styles.addCircle}>
            <Plus size={18} color={PawlyColors.primary} />
          </View>
          <Text style={styles.addLabel}>Add</Text>
        </SpringPressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 6,
  },
  row: {
    paddingHorizontal: PawlySpacing.lg,
    gap: 10,
    alignItems: 'center',
  },
  capsule: {
    width: 64,
    paddingTop: 6,
    paddingBottom: 9,
    borderRadius: 32,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    gap: 5,
  },
  capsuleAllActive: {
    backgroundColor: PawlyColors.inkDark,
    borderColor: PawlyColors.inkDark,
  },
  capsulePetActive: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarCircleActive: {
    backgroundColor: '#FFFFFF',
  },
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostMiniDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PawlyColors.lostBorder,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  capsuleLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: PawlyColors.textPrimary,
  },
  capsuleLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  addCapsule: {
    width: 58,
    paddingTop: 6,
    paddingBottom: 9,
    borderRadius: 30,
    backgroundColor: PawlyColors.primarySoft,
    borderWidth: 1,
    borderColor: PawlyColors.borderWarm,
    alignItems: 'center',
    gap: 5,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: PawlyColors.primary,
  },
});

export default PetContextBar;
