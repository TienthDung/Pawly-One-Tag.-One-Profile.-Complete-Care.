import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PawlySwitch } from '@/components/PawlySwitch';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsPrivacyScreen() {
  const { privacyRules, settings, updatePrivacyRules } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const [exported, setExported] = useState(false);

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader title="Privacy & Tag Defaults" />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: palette.textPrimary }]}>
                Default: Hide Phone in Normal Mode
              </Text>
              <Text style={[styles.sub, { color: palette.textSecondary }]}>
                Recommended for everyday walks
              </Text>
            </View>
            <PawlySwitch
              value={!privacyRules.showPhoneWhenNormal}
              onValueChange={(v) => updatePrivacyRules({ showPhoneWhenNormal: !v })}
              accessibilityLabel="Hide phone when Smart Tag is in Normal Mode"
            />
          </View>
        </View>

        <SpringPressable
          style={[styles.exportBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
          onPress={() => setExported(true)}
        >
          <Text style={styles.exportText}>
            {exported ? 'Pet Data Exported (JSON Mock)' : 'Export My Pet Data'}
          </Text>
        </SpringPressable>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  sub: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 2 },
  exportBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportText: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.primary },
});
