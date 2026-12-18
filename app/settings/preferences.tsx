import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SlidingPillTabs } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsPreferencesScreen() {
  const { settings, updateSettings } = usePetStore();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Preferences" subtitle="Language, Weight Unit & Theme" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.group}>
            <Text style={styles.label}>Language</Text>
            <SlidingPillTabs
              options={[
                { key: 'en', label: 'English' },
                { key: 'vi', label: 'Tiếng Việt' },
              ]}
              value={settings.language}
              onChange={(language) => updateSettings({ language })}
            />
          </View>

          <View style={styles.group}>
            <Text style={styles.label}>Weight Unit</Text>
            <SlidingPillTabs
              options={[
                { key: 'kg', label: 'Kilograms (kg)' },
                { key: 'lb', label: 'Pounds (lb)' },
              ]}
              value={settings.weightUnit}
              onChange={(weightUnit) => updateSettings({ weightUnit })}
            />
          </View>

          <View style={styles.group}>
            <Text style={styles.label}>Appearance</Text>
            <SlidingPillTabs
              options={[
                { key: 'light', label: 'Warm Cream' },
                { key: 'dark', label: 'Dark Preview' },
              ]}
              value={settings.themeMode}
              onChange={(themeMode) => updateSettings({ themeMode })}
            />
          </View>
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
    gap: PawlySpacing.xl,
  },
  group: { gap: 10 },
  label: { fontSize: 14, fontWeight: '800', color: PawlyColors.textPrimary },
});
