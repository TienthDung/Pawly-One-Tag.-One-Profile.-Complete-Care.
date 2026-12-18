/* Lucian UX/UI Prompt #023 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#023 */
import React, { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { LinearTransition } from 'react-native-reanimated';
import {
  Bell,
  ChevronRight,
  HeartPulse,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { PawlySelect } from '@/components/PawlySelect';
import { PawlySwitch } from '@/components/PawlySwitch';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type OpenDropdownKey = 'language' | 'weightUnit' | 'theme' | null;

export default function SettingsIndexScreen() {
  const { user, settings, privacyRules, updateSettings, updatePrivacyRules } =
    usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdownKey>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const initials = user.displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const toggleNotificationKey = (key: keyof typeof settings.notifications, value: boolean) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: value,
      },
    });
  };

  /**
   * Ported from Lucian #023 sequential cascade off action.
   * Mutes routine alerts one by one while keeping Smart Tag emergency scans untouched.
   */
  const handleTurnRoutineOff = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    const steps: (() => void)[] = [
      () => toggleNotificationKey('careReminders', false),
      () => toggleNotificationKey('healthAlerts', false),
      () => toggleNotificationKey('familyActivity', false),
    ];
    steps.forEach((fn, idx) => {
      const id = setTimeout(fn, idx * 110);
      timersRef.current.push(id);
    });
  };

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <PawlyAmbientBackground />
      <ScreenHeader title="Settings" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Summary Row */}
        <StaggerCard index={0}>
          <SpringPressable
            onPress={() => router.push('/settings/account' as Href)}
            scaleTo={0.97}
          >
            <GlassSurface
              variant="card"
              borderRadius={PawlyRadius.card}
              contentStyle={[styles.accountCard, { borderWidth: 0 }]}
            >
              <View style={styles.miniAvatar}>
                {user.avatarUri ? (
                  <Image source={{ uri: user.avatarUri }} style={styles.miniAvatarImg} />
                ) : (
                  <LinearGradient
                    colors={[PawlyColors.primary300, PawlyColors.primary500]}
                    style={styles.miniAvatarGrad}
                  >
                    <Text style={styles.miniInitials}>{initials}</Text>
                  </LinearGradient>
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.accountName, { color: palette.textPrimary }]} numberOfLines={1}>
                  {user.displayName}
                </Text>
                <Text style={[styles.accountSub, { color: palette.textSecondary }]} numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
              <ChevronRight size={18} color={palette.textMuted} />
            </GlassSurface>
          </SpringPressable>
        </StaggerCard>

        {/* Notifications Card — Lucian UX/UI #023 */}
        <StaggerCard index={1}>
          <Animated.View layout={LinearTransition.springify().damping(18)}>
            <GlassSurface
              variant="card"
              borderRadius={PawlyRadius.card}
              contentStyle={[styles.card, { borderWidth: 0 }]}
            >
            <View style={styles.cardHeaderRow}>
              <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
                Notifications
              </Text>
            </View>

            <View style={[styles.settingRow, styles.rowDivider, { borderTopColor: palette.border }]}>
              <ShieldAlert
                size={19}
                color={palette.textPrimary}
                strokeWidth={1.9}
                style={{ opacity: settings.notifications.tagScans ? 1 : 0.38 }}
              />
              <View style={styles.rowTextWrap}>
                <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                  Smart Tag Scans
                </Text>
              </View>
              <PawlySwitch
                value={settings.notifications.tagScans}
                onValueChange={(v) => toggleNotificationKey('tagScans', v)}
                accessibilityLabel="Toggle Smart Tag Scan alerts"
              />
            </View>

            <View style={[styles.settingRow, styles.rowDivider, { borderTopColor: palette.border }]}>
              <Bell
                size={19}
                color={palette.textPrimary}
                strokeWidth={1.9}
                style={{ opacity: settings.notifications.careReminders ? 1 : 0.38 }}
              />
              <View style={styles.rowTextWrap}>
                <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                  Care Reminders
                </Text>
              </View>
              <PawlySwitch
                value={settings.notifications.careReminders}
                onValueChange={(v) => toggleNotificationKey('careReminders', v)}
                accessibilityLabel="Toggle Care Reminders"
              />
            </View>

            <View style={[styles.settingRow, styles.rowDivider, { borderTopColor: palette.border }]}>
              <HeartPulse
                size={19}
                color={palette.textPrimary}
                strokeWidth={1.9}
                style={{ opacity: settings.notifications.healthAlerts ? 1 : 0.38 }}
              />
              <View style={styles.rowTextWrap}>
                <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                  Health & Vaccines
                </Text>
              </View>
              <PawlySwitch
                value={settings.notifications.healthAlerts}
                onValueChange={(v) => toggleNotificationKey('healthAlerts', v)}
                accessibilityLabel="Toggle Health Alerts"
              />
            </View>

            <View
              style={[
                styles.cardFooterRow,
                styles.rowDivider,
                { borderTopColor: palette.border },
              ]}
            >
              <SpringPressable
                onPress={() => router.push('/settings/notifications' as Href)}
                style={styles.footerLinkBtn}
              >
                <Text style={styles.footerLinkText}>Per-pet rules</Text>
                <ChevronRight size={15} color={PawlyColors.primaryPressed} />
              </SpringPressable>

              <SpringPressable
                onPress={handleTurnRoutineOff}
                style={[styles.turnOffBtn, { backgroundColor: palette.surfaceMuted }]}
              >
                <Text style={[styles.turnOffText, { color: palette.textSecondary }]}>
                  Mute routine
                </Text>
              </SpringPressable>
            </View>
            </GlassSurface>
          </Animated.View>
        </StaggerCard>

        {/* Preferences Card — Dropdowns + Dark/Light Theme */}
        <StaggerCard index={2}>
          <Animated.View layout={LinearTransition.springify().damping(18)}>
            <GlassSurface
              variant="card"
              borderRadius={PawlyRadius.card}
              contentStyle={[styles.card, { borderWidth: 0, gap: 10 }]}
            >
            <Text style={[styles.cardTitle, { color: palette.textPrimary, marginBottom: 4 }]}>
              Preferences
            </Text>

            <PawlySelect
              label="Language"
              options={[
                { key: 'en', label: 'English' },
                { key: 'vi', label: 'Tiếng Việt' },
              ]}
              value={settings.language}
              open={openDropdown === 'language'}
              onToggleOpen={() =>
                setOpenDropdown((prev) => (prev === 'language' ? null : 'language'))
              }
              onChange={(language) => updateSettings({ language })}
            />

            <PawlySelect
              label="Weight Unit"
              options={[
                { key: 'kg', label: 'Kilograms (kg)' },
                { key: 'lb', label: 'Pounds (lb)' },
              ]}
              value={settings.weightUnit}
              open={openDropdown === 'weightUnit'}
              onToggleOpen={() =>
                setOpenDropdown((prev) => (prev === 'weightUnit' ? null : 'weightUnit'))
              }
              onChange={(weightUnit) => updateSettings({ weightUnit })}
            />

            <PawlySelect
              label="Theme"
              options={[
                { key: 'light', label: 'Light' },
                { key: 'dark', label: 'Dark' },
              ]}
              value={settings.themeMode}
              open={openDropdown === 'theme'}
              onToggleOpen={() =>
                setOpenDropdown((prev) => (prev === 'theme' ? null : 'theme'))
              }
              onChange={(themeMode) => updateSettings({ themeMode })}
            />
            </GlassSurface>
          </Animated.View>
        </StaggerCard>

        {/* Privacy & Security Card */}
        <StaggerCard index={3}>
          <GlassSurface
            variant="card"
            borderRadius={PawlyRadius.card}
            contentStyle={[styles.card, { borderWidth: 0 }]}
          >
            <Text style={[styles.cardTitle, { color: palette.textPrimary, marginBottom: 8 }]}>
              Privacy & Security
            </Text>

            <View style={[styles.settingRow, styles.rowDivider, { borderTopColor: palette.border }]}>
              <ShieldCheck size={19} color={palette.textPrimary} strokeWidth={1.9} />
              <View style={styles.rowTextWrap}>
                <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                  Hide Phone in Normal Mode
                </Text>
              </View>
              <PawlySwitch
                value={!privacyRules.showPhoneWhenNormal}
                onValueChange={(v) => updatePrivacyRules({ showPhoneWhenNormal: !v })}
                accessibilityLabel="Hide phone when Smart Tag is in Normal Mode"
              />
            </View>

            <SpringPressable
              onPress={() => router.push('/settings/privacy' as Href)}
              style={[styles.settingRow, styles.rowDivider, { borderTopColor: palette.border }]}
            >
              <Text style={[styles.rowTitle, { flex: 1, color: palette.textPrimary }]}>
                Privacy & Export Pet Data
              </Text>
              <ChevronRight size={18} color={palette.textMuted} />
            </SpringPressable>

            <SpringPressable
              onPress={() => router.push('/settings/security' as Href)}
              style={[styles.settingRow, styles.rowDivider, { borderTopColor: palette.border }]}
            >
              <Lock size={18} color={palette.textPrimary} strokeWidth={1.9} />
              <View style={styles.rowTextWrap}>
                <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                  Security & App PIN
                </Text>
              </View>
              <ChevronRight size={18} color={palette.textMuted} />
            </SpringPressable>
          </GlassSurface>
        </StaggerCard>

        <Text style={[styles.versionFoot, { color: palette.textMuted }]}>
          Pawly v1.0 • Smart Tag Sync Ready
        </Text>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    padding: PawlySpacing.lg,
    gap: PawlySpacing.md,
    paddingBottom: 48,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: PawlySpacing.md,
  },
  miniAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  miniAvatarImg: {
    width: '100%',
    height: '100%',
  },
  miniAvatarGrad: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniInitials: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  accountName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  accountSub: {
    fontSize: 12.5,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
  },
  rowDivider: {
    borderTopWidth: 1,
  },
  rowTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 2,
  },
  footerLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  footerLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: PawlyColors.primaryPressed,
  },
  turnOffBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: PawlyRadius.pill,
  },
  turnOffText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  versionFoot: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 6,
  },
});
