import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsNotificationsScreen() {
  const { settings, updateSettings, pets } = usePetStore();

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
    <View style={styles.screen}>
      <ScreenHeader title="Notifications" subtitle="Categories, Quiet Hours & Per-Pet Mute" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          {(
            [
              ['careReminders', 'Care & Feeding Reminders'],
              ['healthAlerts', 'Vaccine & Health Alerts'],
              ['tagScans', 'Smart Tag Scan Alerts'],
              ['familyActivity', 'Family Care Activity'],
            ] as const
          ).map(([key, label], idx) => (
            <View key={key} style={[styles.row, idx > 0 && styles.divider]}>
              <Text style={styles.title}>{label}</Text>
              <Switch
                value={settings.notifications[key]}
                onValueChange={() => toggleCategory(key)}
                trackColor={{ false: PawlyColors.border, true: PawlyColors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>

        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Quiet Hours ({settings.quietHoursRange})</Text>
              <Text style={styles.sub}>Lost Mode alerts always bypass Quiet Hours</Text>
            </View>
            <Switch
              value={settings.quietHoursEnabled}
              onValueChange={(v) => updateSettings({ quietHoursEnabled: v })}
              trackColor={{ false: PawlyColors.border, true: PawlyColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={[styles.card, PawlyShadow.card]}>
          <Text style={styles.sectionHeader}>Mute Routine Alerts Per Pet</Text>
          {pets.map((pet) => (
            <View key={pet.id} style={[styles.row, styles.divider]}>
              <Text style={styles.title}>{pet.name}</Text>
              <Switch
                value={settings.mutedPetIds.includes(pet.id)}
                onValueChange={() => togglePetMute(pet.id)}
                trackColor={{ false: PawlyColors.border, true: pet.accentColor }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.md, paddingBottom: 40 },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 8,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: PawlyColors.textSecondary,
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: PawlyColors.border },
  title: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  sub: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 2 },
});
