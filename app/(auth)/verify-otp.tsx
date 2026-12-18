import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function VerifyOtpScreen() {
  const { mode, target } = useLocalSearchParams<{ mode?: string; target?: string }>();
  const signInMock = usePetStore((s) => s.signInMock);
  const [code, setCode] = useState('482910');

  const handleVerify = () => {
    signInMock();
    if (mode === 'forgot') {
      router.replace('/(auth)/sign-in');
    } else {
      router.replace('/(onboarding)/create-pet');
    }
  };

  return (
    <View style={styles.screen}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={PawlyColors.textPrimary} />
      </Pressable>

      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <ShieldCheck size={26} color={PawlyColors.primary} />
        </View>
        <Text style={styles.title}>Enter 6-digit code</Text>
        <Text style={styles.subtitle}>
          We sent a verification code to {target || 'dung@pawly.app'}.
        </Text>
      </View>

      <View style={[styles.card, PawlyShadow.card]}>
        <TextInput
          value={code}
          onChangeText={(t) => setCode(t.replace(/[^0-9]/g, '').slice(0, 6))}
          keyboardType="number-pad"
          maxLength={6}
          style={styles.otpInput}
          placeholder="000000"
          placeholderTextColor={PawlyColors.textMuted}
        />

        <View style={styles.digitRow}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View
              key={i}
              style={[
                styles.digitBox,
                code.length === i && styles.digitBoxActive,
              ]}
            >
              <Text style={styles.digitText}>{code[i] ?? ''}</Text>
            </View>
          ))}
        </View>

        <SpringPressable style={[styles.primaryBtn, PawlyShadow.floating]} onPress={handleVerify}>
          <Text style={styles.primaryBtnText}>Verify & Continue</Text>
        </SpringPressable>
      </View>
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
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { gap: 8 },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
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
  otpInput: {
    borderWidth: 1,
    borderColor: PawlyColors.border,
    borderRadius: PawlyRadius.md,
    backgroundColor: PawlyColors.background,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 16,
    letterSpacing: 6,
    textAlign: 'center',
    fontWeight: '700',
    color: PawlyColors.textPrimary,
  },
  digitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  digitBox: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: PawlyColors.background,
    borderWidth: 1.5,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitBoxActive: {
    borderColor: PawlyColors.primary,
    backgroundColor: PawlyColors.primarySoft,
  },
  digitText: {
    fontSize: 20,
    fontWeight: '800',
    color: PawlyColors.textPrimary,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
