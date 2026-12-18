import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsPrivacyScreen() {
  const { privacyRules, updatePrivacyRules } = usePetStore();
  const [exported, setExported] = useState(false);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Privacy & Tag Defaults" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Default: Hide Phone in Normal Mode</Text>
              <Text style={styles.sub}>Recommended for everyday walks</Text>
            </View>
            <Switch
              value={!privacyRules.showPhoneWhenNormal}
              onValueChange={(v) => updatePrivacyRules({ showPhoneWhenNormal: !v })}
              trackColor={{ false: PawlyColors.border, true: PawlyColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <SpringPressable style={styles.exportBtn} onPress={() => setExported(true)}>
          <Text style={styles.exportText}>
            {exported ? 'Pet Data Exported (JSON Mock)' : 'Export My Pet Data'}
          </Text>
        </SpringPressable>
      </ScrollView>
    </View>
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
