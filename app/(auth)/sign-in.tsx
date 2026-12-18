import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Mail, Lock } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SignInScreen() {
  const signInMock = usePetStore((s) => s.signInMock);
  const [identifier, setIdentifier] = useState('dung@pawly.app');
  const [password, setPassword] = useState('••••••••');

  const handleSignIn = () => {
    signInMock({ email: identifier });
    router.replace('/(tabs)/home');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={PawlyColors.textPrimary} />
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to check on Bo, Mit, and Soc.</Text>
      </View>

      <View style={[styles.formCard, PawlyShadow.card]}>
        <View style={styles.field}>
          <Text style={styles.label}>Email or Phone</Text>
          <View style={styles.inputWrap}>
            <Mail size={18} color={PawlyColors.textSecondary} />
            <TextInput
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="name@pawly.app"
              placeholderTextColor={PawlyColors.textMuted}
              style={styles.input}
              autoCapitalize="none"
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Lock size={18} color={PawlyColors.textSecondary} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              placeholderTextColor={PawlyColors.textMuted}
              secureTextEntry
              style={styles.input}
            />
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/forgot-password')}
          style={styles.forgotLink}
        >
          <Text style={styles.forgotText}>Forgot password?</Text>
        </Pressable>

        <SpringPressable
          style={[styles.primaryBtn, PawlyShadow.floating]}
          onPress={handleSignIn}
        >
          <Text style={styles.primaryBtnText}>Sign In</Text>
        </SpringPressable>
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.divider} />
      </View>

      <View style={styles.socialRow}>
        <SpringPressable style={styles.socialBtn} onPress={handleSignIn}>
          <Text style={styles.socialText}>Google</Text>
        </SpringPressable>
        <SpringPressable style={styles.socialBtn} onPress={handleSignIn}>
          <Text style={styles.socialText}>Apple</Text>
        </SpringPressable>
      </View>

      <Pressable
        onPress={() => router.push('/(auth)/sign-up')}
        style={styles.footerRow}
      >
        <Text style={styles.footerText}>
          New to Pawly? <Text style={styles.footerLink}>Create account</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: PawlyColors.background,
  },
  content: {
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
  header: {
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: PawlyColors.textPrimary,
  },
  subtitle: {
    fontSize: 15,
    color: PawlyColors.textSecondary,
  },
  formCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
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
  forgotLink: {
    alignSelf: 'flex-end',
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '700',
    color: PawlyColors.primary,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: PawlyColors.border,
  },
  dividerText: {
    fontSize: 12.5,
    color: PawlyColors.textSecondary,
    fontWeight: '600',
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
  },
  footerRow: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  footerText: {
    fontSize: 14,
    color: PawlyColors.textSecondary,
  },
  footerLink: {
    fontWeight: '700',
    color: PawlyColors.primary,
  },
});
