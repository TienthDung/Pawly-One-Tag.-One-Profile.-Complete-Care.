import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PawlySwitch } from '@/components/PawlySwitch';
import { getPawlyPalette, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsNotificationsScreen() {
  const { settings, updateSettings, pets } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const toggleCategory = (key: keyof typeof settings.notifications) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
  };

  const togglePetMute = (petId: string) => {
    const muted = settings.mutedPetIds.includes(petId)
      ? settings.mutedPetIds.filter((id) => id !== petId)
      : [...settings.mutedPetIds, petId];
    updateSettings({ mutedPetIds: muted });
  };

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader title="Notifications" subtitle="Categories & Per-Pet Mute" />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          {(
            [
              ['careReminders', 'Care & Feeding Reminders'],
              ['healthAlerts', 'Vaccine & Health Alerts'],
              ['tagScans', 'Smart Tag Scan Alerts'],
              ['familyActivity', 'Family Care Activity'],
            ] as const
          ).map(([key, label], idx) => (
            <View
              key={key}
              style={[
                styles.row,
                idx > 0 && [styles.divider, { borderTopColor: palette.border }],
              ]}
            >
              <Text style={[styles.title, { color: palette.textPrimary }]}>{label}</Text>
              <PawlySwitch
                value={settings.notifications[key]}
                onValueChange={() => toggleCategory(key)}
                accessibilityLabel={label}
              />
            </View>
          ))}
        </View>

        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionHeader, { color: palette.textSecondary }]}>
            Mute Routine Alerts Per Pet
          </Text>
          {pets.map((pet) => (
            <View
              key={pet.id}
              style={[styles.row, styles.divider, { borderTopColor: palette.border }]}
            >
              <Text style={[styles.title, { color: palette.textPrimary }]}>{pet.name}</Text>
              <PawlySwitch
                value={settings.mutedPetIds.includes(pet.id)}
                onValueChange={() => togglePetMute(pet.id)}
                activeColor={pet.accentColor}
                accessibilityLabel={`Mute routine alerts for ${pet.name}`}
              />
            </View>
          ))}
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.md, paddingBottom: 40 },
  card: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 8,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  divider: { borderTopWidth: 1 },
  title: { fontSize: 14.5, fontWeight: '600' },
});
