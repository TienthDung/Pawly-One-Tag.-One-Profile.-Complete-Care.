import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { PawPrint, Plus } from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

interface PetContextBarProps {
  showHeader?: boolean;
}

/**
 * Circular Category / Pet Selector matching user's Figma mockup:
 * [ All (orange paw) ] [ Bo ] [ Mit ] [ Soc ] [ Add more (+) ]
 */
export function PetContextBar({ showHeader = false }: PetContextBarProps) {
  const pets = usePetStore((s) => s.pets);
  const selectedPetId = usePetStore((s) => s.selectedPetId);
  const selectPet = usePetStore((s) => s.selectPet);

  const activePets = pets.filter((p) => !p.archived);
  const anyLost = activePets.some((p) => p.lostMode);

  return (
    <View style={styles.wrapper}>
      {showHeader && (
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Category</Text>
          <SpringPressable onPress={() => router.push('/pets' as Href)}>
            <Text style={styles.seeAll}>See All</Text>
          </SpringPressable>
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {/* All Circle */}
        <SpringPressable onPress={() => selectPet('all')} style={styles.itemCol}>
          <View
            style={[
              styles.circle,
              selectedPetId === 'all' ? styles.circleAllActive : styles.circleNeutral,
            ]}
          >
            <PawPrint
              size={24}
              color={selectedPetId === 'all' ? '#FFFFFF' : PawlyColors.neutral50}
              fill={selectedPetId === 'all' ? '#FFFFFF' : 'none'}
            />
            {anyLost && <View style={styles.lostMiniDot} />}
          </View>
          <Text
            style={[
              styles.itemLabel,
              selectedPetId === 'all' && styles.itemLabelActive,
            ]}
          >
            All
          </Text>
        </SpringPressable>

        {/* Pet Circles */}
        {activePets.map((pet) => {
          const isSelected = selectedPetId === pet.id;
          return (
            <SpringPressable
              key={pet.id}
              onPress={() => selectPet(pet.id)}
              style={styles.itemCol}
            >
              <View
                style={[
                  styles.petCircleWrap,
                  isSelected && styles.petCircleSelected,
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  accentColor={isSelected ? PawlyColors.primary : PawlyColors.neutral30}
                  size={56}
                  ringWidth={isSelected ? 2.5 : 1.5}
                  lostMode={pet.lostMode}
                />
              </View>
              <Text
                style={[styles.itemLabel, isSelected && styles.itemLabelActive]}
                numberOfLines={1}
              >
                {pet.name}
              </Text>
            </SpringPressable>
          );
        })}

        {/* Add More Outlined Circle (matches mockup) */}
        <SpringPressable
          onPress={() => router.push('/pets/new')}
          style={styles.itemCol}
          accessibilityLabel="Add more pets"
        >
          <View style={styles.addCircle}>
            <Plus size={24} color={PawlyColors.inkDark} strokeWidth={1.8} />
          </View>
          <Text style={styles.itemLabel}>Add more</Text>
        </SpringPressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PawlySpacing.lg,
  },
  headerTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: PawlyColors.neutral50,
  },
  row: {
    paddingHorizontal: PawlySpacing.lg,
    gap: 16,
    alignItems: 'flex-start',
  },
  itemCol: {
    alignItems: 'center',
    gap: 7,
    minWidth: 58,
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  circleAllActive: {
    backgroundColor: PawlyColors.primary,
  },
  circleNeutral: {
    backgroundColor: PawlyColors.neutral20,
  },
  petCircleWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petCircleSelected: {
    transform: [{ scale: 1.04 }],
  },
  addCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: PawlyColors.inkDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lostMiniDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: PawlyColors.lostBorder,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  itemLabel: {
    fontSize: 12.5,
    fontWeight: '500',
    color: PawlyColors.textPrimary,
  },
  itemLabelActive: {
    fontWeight: '700',
    color: PawlyColors.primary,
  },
});

export default PetContextBar;
