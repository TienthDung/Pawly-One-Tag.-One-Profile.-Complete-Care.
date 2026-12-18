import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, PawPrint, QrCode } from 'lucide-react-native';
import { DemoDogAvatar } from '@/components/DemoDogAvatar';
import { PawlyLogo } from '@/components/PawlyLogo';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const signInMock = usePetStore((s) => s.signInMock);

  const handleGetStarted = () => {
    signInMock();
    router.replace('/(tabs)/home');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(insets.top, 16) + 12 },
      ]}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      {/* Top Brand Pill */}
      <View style={styles.topRow}>
        <View style={styles.brandChip}>
          <PawlyLogo size="sm" color={PawlyColors.inkDark} />
        </View>
        <SpringPressable
          onPress={() => router.push('/safety/scan-qr')}
          style={styles.scanChip}
        >
          <QrCode size={15} color={PawlyColors.inkDark} />
          <Text style={styles.scanChipText}>Found a Pet?</Text>
        </SpringPressable>
      </View>

      {/* Diagonal Pet Ribbons Stage (inspired by Reference Image 1 & 2) */}
      <StaggerCard index={0} style={styles.stageCard}>
        <View style={styles.ribbonsRow}>
          <View style={[styles.ribbon, { backgroundColor: '#F5EFE8', height: 184 }]}>
            <DemoDogAvatar breed="golden" size={62} ringColor="#FFFFFF" ringWidth={2.5} />
            <Text style={styles.ribbonName}>Mit</Text>
          </View>
          <View style={[styles.ribbon, { backgroundColor: '#FFB87A', height: 224 }]}>
            <DemoDogAvatar breed="corgi" size={74} ringColor="#FFFFFF" ringWidth={3} />
            <Text style={[styles.ribbonName, { color: '#FFFFFF' }]}>Bo</Text>
          </View>
          <View style={[styles.ribbon, { backgroundColor: '#FFE8D2', height: 196 }]}>
            <DemoDogAvatar breed="poodle" size={62} ringColor="#FFFFFF" ringWidth={2.5} />
            <Text style={styles.ribbonName}>Soc</Text>
          </View>
        </View>
      </StaggerCard>

      {/* Editorial Headline */}
      <StaggerCard index={1} style={styles.copyBlock}>
        <Text style={styles.title}>Care smarter for{'\n'}your best friend</Text>
        <Text style={styles.subtitle}>
          Unified daily routines, vet-verified health timelines, and Smart QR/NFC protection for every pet in your family.
        </Text>
        <View style={styles.dotsRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </StaggerCard>

      {/* Signature Pill CTA with Dark Paw Circle (Reference Image 2) */}
      <StaggerCard index={2} style={styles.actions}>
        <SpringPressable
          style={[styles.pillCta, PawlyShadow.floating]}
          onPress={handleGetStarted}
        >
          <View style={styles.pawBadgeCircle}>
            <PawPrint size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.pillCtaText}>Get Started</Text>
          <ArrowRight size={18} color="#FFFFFF" style={{ marginRight: 16 }} />
        </SpringPressable>

        <SpringPressable
          style={styles.outlineBtn}
          onPress={() => router.push('/(auth)/sign-up')}
        >
          <Text style={styles.outlineBtnText}>Create Account</Text>
        </SpringPressable>

        <SpringPressable
          onPress={() => router.push('/(auth)/sign-in')}
          style={styles.signInRow}
        >
          <Text style={styles.signInMuted}>
            Already have an account?{' '}
            <Text style={styles.signInAccent}>Sign In</Text>
          </Text>
        </SpringPressable>
      </StaggerCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: PawlyColors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: PawlySpacing.xl,
    paddingBottom: 36,
    justifyContent: 'space-between',
    gap: PawlySpacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceWarm,
    borderWidth: 1,
    borderColor: PawlyColors.borderWarm,
  },
  scanChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  scanChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: PawlyColors.inkDark,
  },
  stageCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 22,
    alignItems: 'center',
  },
  ribbonsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 12,
  },
  ribbon: {
    width: 88,
    borderRadius: 44,
    borderWidth: 1.5,
    borderColor: PawlyColors.inkDark,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
    gap: 8,
  },
  ribbonName: {
    fontSize: 13,
    fontWeight: '700',
    color: PawlyColors.inkDark,
  },
  copyBlock: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.7,
    lineHeight: 36,
    color: PawlyColors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: PawlyColors.textSecondary,
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: PawlyColors.borderWarm,
  },
  dotActive: {
    width: 22,
    backgroundColor: PawlyColors.inkDark,
  },
  actions: {
    gap: 12,
  },
  pillCta: {
    height: 58,
    borderRadius: 29,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    gap: 12,
  },
  pawBadgeCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.inkDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillCtaText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  outlineBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
  },
  signInRow: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  signInMuted: {
    fontSize: 13.5,
    color: PawlyColors.textSecondary,
  },
  signInAccent: {
    fontWeight: '700',
    color: PawlyColors.primary,
  },
});
