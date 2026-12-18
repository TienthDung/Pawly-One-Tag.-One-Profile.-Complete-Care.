import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('dung@pawly.app');

  return (
    <View style={styles.screen}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={PawlyColors.textPrimary} />
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>Reset password</Text>
        <Text style={styles.subtitle}>
          Enter your email or phone number and we will send a 6-digit recovery OTP.
        </Text>
      </View>

      <View style={[styles.card, PawlyShadow.card]}>
        <View style={styles.inputWrap}>
          <Mail size={18} color={PawlyColors.textSecondary} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="name@pawly.app"
            placeholderTextColor={PawlyColors.textMuted}
            style={styles.input}
            autoCapitalize="none"
          />
        </View>

        <SpringPressable
          style={[styles.primaryBtn, PawlyShadow.floating]}
          onPress={() =>
            router.push({ pathname: '/(auth)/verify-otp', params: { mode: 'forgot', target: email } })
          }
        >
          <Text style={styles.primaryBtnText}>Send Recovery OTP</Text>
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
  input: { flex: 1, fontSize: 15, color: PawlyColors.textPrimary },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
