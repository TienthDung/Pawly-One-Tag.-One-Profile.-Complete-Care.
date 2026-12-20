import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { triggerHaptic } from '@/utils/haptics';

type VerifyStep = 'otp' | 'new-password' | 'success';

/**
 * Original clean grouped layout for Verify OTP & Forget Password:
 * - No ShieldCheck icon badge above the title
 * - mode === 'forgot': OTP -> Set New Password -> Updated Successfully (4s redirect to login)
 */
export default function VerifyOtpScreen() {
  const { mode, target } = useLocalSearchParams<{ mode?: string; target?: string }>();
  const isForgot = mode === 'forgot';

  const [step, setStep] = useState<VerifyStep>('otp');
  const [code, setCode] = useState('482910');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [redirectSecs, setRedirectSecs] = useState(4);

  useEffect(() => {
    if (step !== 'success') return;
    if (redirectSecs <= 0) {
      router.replace('/(auth)/login' as Href);
      return;
    }
    const timer = setTimeout(() => {
      setRedirectSecs((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [step, redirectSecs]);

  const handleVerify = () => {
    triggerHaptic('success');
    if (isForgot) {
      setStep('new-password');
    } else {
      router.replace('/(onboarding)/create-pet');
    }
  };

  const handleUpdatePassword = () => {
    triggerHaptic('success');
    setRedirectSecs(4);
    setStep('success');
  };

  return (
    <View style={styles.screen}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={PawlyColors.textPrimary} />
      </Pressable>

      {/* STEP 1: Original Digit Code UI (without icon badge) */}
      {step === 'otp' && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.block}>
          <View style={styles.header}>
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

            <SpringPressable
              style={[styles.primaryBtn, PawlyShadow.floating]}
              onPress={handleVerify}
            >
              <Text style={styles.primaryBtnText}>Verify & Continue</Text>
            </SpringPressable>
          </View>
        </Animated.View>
      )}

      {/* STEP 2: Set New Password */}
      {step === 'new-password' && (
        <Animated.View entering={FadeInRight.duration(240)} style={styles.block}>
          <View style={styles.header}>
            <Text style={styles.title}>Set New Password</Text>
            <Text style={styles.subtitle}>
              Enter a new password for your Pawly account.
            </Text>
          </View>

          <View style={[styles.card, PawlyShadow.card]}>
            <View style={styles.field}>
              <Text style={styles.label}>New Password</Text>
              <View style={styles.inputWrap}>
                <Lock size={18} color={PawlyColors.textSecondary} />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="••••••••••••"
                  placeholderTextColor={PawlyColors.textMuted}
                  secureTextEntry={!showNewPass}
                  style={styles.input}
                />
                <Pressable
                  onPress={() => setShowNewPass((v) => !v)}
                  style={styles.eyeBtn}
                  accessibilityLabel="Toggle new password visibility"
                >
                  {showNewPass ? (
                    <Eye size={18} color={PawlyColors.textSecondary} />
                  ) : (
                    <EyeOff size={18} color={PawlyColors.textSecondary} />
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.inputWrap}>
                <Lock size={18} color={PawlyColors.textSecondary} />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="••••••••••••"
                  placeholderTextColor={PawlyColors.textMuted}
                  secureTextEntry={!showConfirmPass}
                  style={styles.input}
                />
                <Pressable
                  onPress={() => setShowConfirmPass((v) => !v)}
                  style={styles.eyeBtn}
                  accessibilityLabel="Toggle confirm password visibility"
                >
                  {showConfirmPass ? (
                    <Eye size={18} color={PawlyColors.textSecondary} />
                  ) : (
                    <EyeOff size={18} color={PawlyColors.textSecondary} />
                  )}
                </Pressable>
              </View>
            </View>

            <SpringPressable
              style={[styles.primaryBtn, PawlyShadow.floating]}
              onPress={handleUpdatePassword}
            >
              <Text style={styles.primaryBtnText}>Update Password</Text>
            </SpringPressable>
          </View>
        </Animated.View>
      )}

      {/* STEP 3: Update Successfully -> Auto Redirect in 4s */}
      {step === 'success' && (
        <Animated.View entering={FadeIn.duration(240)} style={styles.successBlock}>
          <View style={[styles.card, PawlyShadow.card, styles.successCard]}>
            <View style={styles.successBadge}>
              <CheckCircle2 size={38} color={PawlyColors.vetVerifiedText} strokeWidth={2.2} />
            </View>
            <Text style={styles.successTitle}>Updated Successfully</Text>
            <Text style={styles.successSub}>
              Vui lòng đăng nhập lại bằng mật khẩu mới của bạn.
            </Text>
            <Text style={styles.redirectText}>
              Returning to login in{' '}
              <Text style={styles.redirectCount}>{redirectSecs}s</Text>...
            </Text>

            <SpringPressable
              style={[styles.primaryBtn, PawlyShadow.floating, { width: '100%', marginTop: 6 }]}
              onPress={() => router.replace('/(auth)/login' as Href)}
            >
              <Text style={styles.primaryBtnText}>Back to Login</Text>
            </SpringPressable>
          </View>
        </Animated.View>
      )}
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
  block: {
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
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: PawlyColors.border,
    backgroundColor: PawlyColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitBoxActive: {
    borderColor: PawlyColors.primary,
    backgroundColor: PawlyColors.primary50,
  },
  digitText: {
    fontSize: 20,
    fontWeight: '800',
    color: PawlyColors.textPrimary,
  },
  field: { gap: 6 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: PawlyColors.textPrimary,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    borderRadius: PawlyRadius.md,
    paddingHorizontal: 14,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: PawlyColors.textPrimary,
  },
  eyeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  successBlock: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 64,
  },
  successCard: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 32,
  },
  successBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(52, 199, 89, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  successTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: PawlyColors.textPrimary,
    textAlign: 'center',
  },
  successSub: {
    fontSize: 14.5,
    lineHeight: 21,
    color: PawlyColors.textSecondary,
    textAlign: 'center',
    maxWidth: 270,
  },
  redirectText: {
    fontSize: 13.5,
    color: PawlyColors.textMuted,
  },
  redirectCount: {
    color: PawlyColors.primary,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
