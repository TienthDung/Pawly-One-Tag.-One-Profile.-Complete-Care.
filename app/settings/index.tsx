import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Lock,
  Shield,
  Sliders,
  UserRound,
} from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';

const ITEMS = [
  {
    title: 'Account & Household',
    sub: 'Owner name, emergency phone, household title',
    icon: UserRound,
    route: '/settings/account' as const,
  },
  {
    title: 'Security',
    sub: 'Password, Face ID / PIN, active devices',
    icon: Lock,
    route: '/settings/security' as const,
  },
  {
    title: 'Notifications',
    sub: 'Care reminders, per-pet mute, Quiet Hours',
    icon: Bell,
    route: '/settings/notifications' as const,
  },
  {
    title: 'Privacy & Tag Defaults',
    sub: 'Device permissions, Public Tag rules, export data',
    icon: Shield,
    route: '/settings/privacy' as const,
  },
  {
    title: 'Preferences',
    sub: 'Language, weight unit (kg/lb), theme',
    icon: Sliders,
    route: '/settings/preferences' as const,
  },
];

export default function SettingsIndexScreen() {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Settings" subtitle="Manage your Pawly experience" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, PawlyShadow.card]}>
          {ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <SpringPressable
                key={item.title}
                onPress={() => router.push(item.route)}
                style={[styles.row, idx > 0 && styles.divider]}
              >
                <View style={styles.iconBox}>
                  <Icon size={18} color={PawlyColors.inkDark} strokeWidth={1.9} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.sub}>{item.sub}</Text>
                </View>
                <ChevronRight size={18} color={PawlyColors.textMuted} />
              </SpringPressable>
            );
          })}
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
    paddingHorizontal: PawlySpacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15 },
  divider: { borderTopWidth: 1, borderTopColor: PawlyColors.border },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 15, fontWeight: '700', color: PawlyColors.textPrimary },
  sub: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 1 },
});
