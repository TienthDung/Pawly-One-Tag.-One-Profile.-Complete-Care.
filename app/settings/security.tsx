import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';

export default function SettingsSecurityScreen() {
  const [biometric, setBiometric] = useState(true);
  const [loggedOutAll, setLoggedOutAll] = useState(false);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Security" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Face ID / App PIN</Text>
              <Text style={styles.sub}>Require biometric unlock for sensitive settings</Text>
            </View>
            <Switch
              value={biometric}
              onValueChange={setBiometric}
              trackColor={{ false: PawlyColors.border, true: PawlyColors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <SpringPressable
          style={styles.dangerBtn}
          onPress={() => setLoggedOutAll(true)}
        >
          <Text style={styles.dangerText}>
            {loggedOutAll ? 'All Other Devices Logged Out' : 'Log Out All Other Devices'}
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
