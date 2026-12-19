import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Archive, ChevronRight, Plus, Search } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function PetsIndexScreen() {
  const { pets, updatePet } = usePetStore();
  const [query, setQuery] = useState('');

  const filtered = pets.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.breed.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader
        title="My Pets"
        subtitle={`${pets.filter((p) => !p.archived).length} active profiles`}
        rightElement={
          <SpringPressable
            onPress={() => router.push('/pets/new' as Href)}
            style={styles.addBtn}
            accessibilityRole="button"
            accessibilityLabel="Add Pet"
          >
            <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.addBtnText}>Add Pet</Text>
          </SpringPressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.searchWrap}>
          <Search size={18} color={PawlyColors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or breed..."
            placeholderTextColor={PawlyColors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.list}>
          {filtered.map((pet, idx) => (
            <StaggerCard key={pet.id} index={idx}>
              <SpringPressable
                onPress={() =>
                  router.push({
                    pathname: '/pets/[id]',
                    params: { id: pet.id },
                  })
                }
                style={[
                  styles.petCard,
                  PawlyShadow.card,
                  pet.archived && { opacity: 0.55 },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={54}
                  ringWidth={2.5}
                  lostMode={pet.lostMode}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.name}>
                    {pet.name} {pet.archived ? '(Archived)' : ''}
                  </Text>
                  <Text style={styles.meta}>
                    {pet.breed} • {pet.ageYears} yrs • {pet.weightKg} kg
                  </Text>
                  <Text style={styles.tag}>{pet.tagCode}</Text>
                </View>
                <SpringPressable
                  onPress={() => updatePet(pet.id, { archived: !pet.archived })}
                  style={styles.archiveBtn}
                >
                  <Archive size={16} color={PawlyColors.textSecondary} />
                </SpringPressable>
                <ChevronRight size={18} color={PawlyColors.textMuted} />
              </SpringPressable>
            </StaggerCard>
          ))}
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 40 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: PawlyColors.textPrimary },
  list: { gap: 10 },
  petCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
  },
  name: { fontSize: 16, fontWeight: '800', color: PawlyColors.textPrimary },
  meta: { fontSize: 12.5, color: PawlyColors.textSecondary },
  tag: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.primary },
  archiveBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: PawlyColors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: PawlyRadius.pill,
    minHeight: 36,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
