import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { PawPrint, Plus } from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { GlassSurface } from '@/components/GlassSurface';
import { DropletPressable, SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

interface PetContextBarProps {
  showHeader?: boolean;
  title?: string;
  showAddButton?: boolean;
}

/**
 * Circular Pet Selector with pinned "All" on the left and horizontally scrollable pets beside it.
 */
export function PetContextBar({
  showHeader = false,
  title = 'My Pets',
  showAddButton = false,
}: PetContextBarProps) {
  const pets = usePetStore((s) => s.pets);
  const selectedPetId = usePetStore((s) => s.selectedPetId);
  const selectPet = usePetStore((s) => s.selectPet);
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const activePets = pets.filter((p) => !p.archived);
  const anyLost = activePets.some((p) => p.lostMode);

  return (
    <View style={styles.wrapper}>
      {showHeader && (
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: palette.textPrimary }]}>{title}</Text>
          <SpringPressable onPress={() => router.push('/pets' as Href)}>
            <Text style={[styles.seeAll, { color: palette.textMuted }]}>See All</Text>
          </SpringPressable>
        </View>
      )}

      <View style={styles.pinnedContainer}>
        {/* Pinned All Circle fixed on the left */}
        <DropletPressable
          onPress={() => {
            triggerHaptic('selection');
            selectPet('all');
          }}
          onLongPress={() => router.push('/pets' as Href)}
          style={styles.pinnedAllCol}
        >
          <View
            style={[
              styles.circle,
              selectedPetId === 'all' ? styles.circleAllActive : styles.circleNeutral,
            ]}
          >
            <PawPrint
              size={24}
              color="#FFFFFF"
              fill={selectedPetId === 'all' ? '#FFFFFF' : 'none'}
            />
            {anyLost && (
              <View style={[styles.lostMiniDot, { borderColor: palette.background }]} />
            )}
          </View>
          <Text
            style={[
              styles.itemLabel,
              { color: palette.textPrimary },
              selectedPetId === 'all' && styles.itemLabelActive,
            ]}
          >
            All
          </Text>
        </DropletPressable>

        {/* Scrollable Pet Circles */}
        <ScrollView
          horizontal
          style={styles.scrollRow}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          {activePets.map((pet) => {
            const isSelected = selectedPetId === pet.id;
            return (
              <DropletPressable
                key={pet.id}
                onPress={() => {
                  triggerHaptic('selection');
                  selectPet(pet.id);
                }}
                onLongPress={() =>
                  router.push({ pathname: '/pets/[id]', params: { id: pet.id } })
                }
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
                    avatarIcon={pet.avatarIcon}
                    accentColor={isSelected ? PawlyColors.primary : palette.border}
                    iconColor={pet.accentColor}
                    size={56}
                    ringWidth={isSelected ? 2.5 : 1.5}
                    lostMode={pet.lostMode}
                  />
                </View>
                <Text
                  style={[
                    styles.itemLabel,
                    { color: palette.textPrimary, fontWeight: '700' },
                  ]}
                  numberOfLines={1}
                >
                  {pet.name}
                </Text>
              </DropletPressable>
            );
          })}

          {showAddButton && (
            <DropletPressable
              onPress={() => {
                triggerHaptic('light');
                router.push('/pets/new' as Href);
              }}
              style={styles.itemCol}
              accessibilityLabel="Add Pet"
              accessibilityRole="button"
            >
              <GlassSurface
                variant="pill"
                borderRadius={28}
                contentStyle={styles.addCircleInner}
              >
                <Plus size={24} color={PawlyColors.primary} strokeWidth={2.4} />
              </GlassSurface>
              <Text
                style={[styles.itemLabel, { color: palette.textSecondary }]}
                numberOfLines={1}
              >
                Add Pet
              </Text>
            </DropletPressable>
          )}
        </ScrollView>
      </View>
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
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  pinnedContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: PawlySpacing.lg,
  },
  pinnedAllCol: {
    alignItems: 'center',
    gap: 7,
    minWidth: 58,
    marginRight: -18,
    zIndex: 2,
  },
  scrollRow: {
    flex: 1,
    zIndex: 1,
  },
  row: {
    paddingLeft: 32,
    paddingRight: PawlySpacing.lg,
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
    backgroundColor: PawlyColors.primary200,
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
  lostMiniDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: PawlyColors.lostBorder,
    borderWidth: 2,
  },
  itemLabel: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  itemLabelActive: {
    fontWeight: '700',
    color: PawlyColors.primary,
  },
  addCircleInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2.4,
    borderColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PetContextBar;
