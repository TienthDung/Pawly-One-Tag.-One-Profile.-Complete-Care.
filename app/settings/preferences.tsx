import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PawlySelect } from '@/components/PawlySelect';
import { getPawlyPalette, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type OpenKey = 'language' | 'weightUnit' | 'theme' | null;

export default function SettingsPreferencesScreen() {
  const { settings, updateSettings } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const [openKey, setOpenKey] = useState<OpenKey>(null);

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader title="Preferences" subtitle="Language, Weight Unit & Theme" />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <PawlySelect
            label="Language"
            options={[
              { key: 'en', label: 'English' },
              { key: 'vi', label: 'Tiếng Việt' },
            ]}
            value={settings.language}
            open={openKey === 'language'}
            onToggleOpen={() => setOpenKey((p) => (p === 'language' ? null : 'language'))}
            onChange={(language) => updateSettings({ language })}
          />

          <PawlySelect
            label="Weight Unit"
            options={[
              { key: 'kg', label: 'Kilograms (kg)' },
              { key: 'lb', label: 'Pounds (lb)' },
            ]}
            value={settings.weightUnit}
            open={openKey === 'weightUnit'}
            onToggleOpen={() => setOpenKey((p) => (p === 'weightUnit' ? null : 'weightUnit'))}
            onChange={(weightUnit) => updateSettings({ weightUnit })}
          />

          <PawlySelect
            label="Theme"
            options={[
              { key: 'light', label: 'Light' },
              { key: 'dark', label: 'Dark' },
            ]}
            value={settings.themeMode}
            open={openKey === 'theme'}
            onToggleOpen={() => setOpenKey((p) => (p === 'theme' ? null : 'theme'))}
            onChange={(themeMode) => updateSettings({ themeMode })}
          />
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg },
  card: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    padding: PawlySpacing.lg,
    gap: 10,
  },
});
