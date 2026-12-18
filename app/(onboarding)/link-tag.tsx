import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { QrCode, Nfc, CheckCircle2 } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function LinkTagScreen() {
  const completeOnboarding = usePetStore((s) => s.completeOnboarding);
  const [linked, setLinked] = useState(false);

  const handleFinish = () => {
    completeOnboarding();
    router.replace('/(tabs)/home');
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.stepLabel}>STEP 2 OF 2</Text>
        <Text style={styles.title}>Link Pawly Smart Tag</Text>
        <Text style={styles.subtitle}>
          Pair your QR/NFC collar tag so anyone who scans it can reach you safely in Lost Mode.
        </Text>
      </View>

      <View style={[styles.card, PawlyShadow.card]}>
        <View style={styles.scannerBox}>
          {linked ? (
            <>
              <CheckCircle2 size={54} color={PawlyColors.vetVerifiedText} />
              <Text style={styles.linkedTitle}>Smart Tag Paired!</Text>
              <Text style={styles.linkedSub}>Tag ID: PW-TAG-2026 • Active 1:1 Protection</Text>
            </>
          ) : (
            <>
              <View style={styles.iconRow}>
                <View style={styles.iconCircle}>
                  <QrCode size={32} color={PawlyColors.primary} />
                </View>
                <View style={styles.iconCircle}>
                  <Nfc size={32} color={PawlyColors.petAccents.mit} />
                </View>
              </View>
              <Text style={styles.scanTitle}>Ready to Scan QR or Tap NFC</Text>
              <Text style={styles.scanSub}>Hold the Pawly Tag near the top of your phone</Text>
            </>
          )}
        </View>

        {!linked && (
          <SpringPressable
            style={[styles.primaryBtn, PawlyShadow.floating]}
            onPress={() => setLinked(true)}
          >
            <Text style={styles.primaryBtnText}>Simulate Tag Pairing</Text>
          </SpringPressable>
        )}

        {linked && (
          <SpringPressable style={[styles.primaryBtn, PawlyShadow.floating]} onPress={handleFinish}>
            <Text style={styles.primaryBtnText}>Enter Pawly Home</Text>
          </SpringPressable>
        )}
      </View>

      <SpringPressable style={styles.skipBtn} onPress={handleFinish}>
        <Text style={styles.skipText}>Skip for now — I will link a tag later</Text>
      </SpringPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: PawlyColors.background,
    padding: PawlySpacing.xl,
    paddingTop: 52,
    gap: PawlySpacing.xl,
  },
  header: { gap: 6 },
  stepLabel: { fontSize: 11.5, fontWeight: '800', color: PawlyColors.primary, letterSpacing: 1 },
  title: { fontSize: 26, fontWeight: '800', color: PawlyColors.textPrimary },
  subtitle: { fontSize: 14.5, lineHeight: 21, color: PawlyColors.textSecondary },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.lg,
  },
  scannerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 32,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: PawlyColors.background,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: PawlyColors.border,
  },
  iconRow: { flexDirection: 'row', gap: 16, marginBottom: 4 },
  iconCircle: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: PawlyColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  scanTitle: { fontSize: 16, fontWeight: '800', color: PawlyColors.textPrimary },
  scanSub: { fontSize: 13, color: PawlyColors.textSecondary, textAlign: 'center' },
  linkedTitle: { fontSize: 18, fontWeight: '800', color: PawlyColors.vetVerifiedText },
  linkedSub: { fontSize: 13, color: PawlyColors.textSecondary },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  skipBtn: { alignItems: 'center', paddingVertical: 10 },
  skipText: { fontSize: 14, fontWeight: '700', color: PawlyColors.textSecondary },
});
