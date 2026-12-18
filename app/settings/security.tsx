import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PawlySwitch } from '@/components/PawlySwitch';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SettingsSecurityScreen() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const [biometric, setBiometric] = useState(true);
  const [loggedOutAll, setLoggedOutAll] = useState(false);

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader title="Security" />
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
              <Text style={[styles.title, { color: palette.textPrimary }]}>Face ID / App PIN</Text>
              <Text style={[styles.sub, { color: palette.textSecondary }]}>
                Require biometric unlock for sensitive settings
              </Text>
            </View>
            <PawlySwitch
              value={biometric}
              onValueChange={setBiometric}
              accessibilityLabel="Toggle Face ID or App PIN"
            />
          </View>
        </View>

        <SpringPressable
          style={[styles.dangerBtn, { backgroundColor: palette.lostBg }]}
          onPress={() => setLoggedOutAll(true)}
        >
          <Text style={[styles.dangerText, { color: palette.lostText }]}>
            {loggedOutAll ? 'All Other Devices Logged Out' : 'Log Out All Other Devices'}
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
  title: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  sub: { fontSize: 12.5, color: PawlyColors.textSecondary, marginTop: 2 },
  dangerBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1,
    borderColor: '#FAD4D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: { fontSize: 14.5, fontWeight: '800', color: PawlyColors.lostText },
});
