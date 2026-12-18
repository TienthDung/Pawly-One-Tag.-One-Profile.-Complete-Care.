import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, User, Mail, Phone, Lock } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SignUpScreen() {
  const updateUser = usePetStore((s) => s.updateUser);
  const [displayName, setDisplayName] = useState('Dung Tran');
  const [email, setEmail] = useState('dung@pawly.app');
  const [phone, setPhone] = useState('+84 90 123 4567');
  const [password, setPassword] = useState('pawly1234');

  const handleContinue = () => {
    updateUser({ displayName, email, emergencyPhone: phone });
    router.push({ pathname: '/(auth)/verify-otp', params: { mode: 'signup', target: email } });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={PawlyColors.textPrimary} />
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>
          Your emergency phone is kept private until Lost Mode is turned on.
        </Text>
      </View>

      <View style={[styles.formCard, PawlyShadow.card]}>
        <View style={styles.field}>
          <Text style={styles.label}>Display Name</Text>
          <View style={styles.inputWrap}>
            <User size={18} color={PawlyColors.textSecondary} />
            <TextInput value={displayName} onChangeText={setDisplayName} style={styles.input} />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Mail size={18} color={PawlyColors.textSecondary} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              autoCapitalize="none"
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Emergency Phone</Text>
          <View style={styles.inputWrap}>
            <Phone size={18} color={PawlyColors.textSecondary} />
            <TextInput value={phone} onChangeText={setPhone} style={styles.input} keyboardType="phone-pad" />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Lock size={18} color={PawlyColors.textSecondary} />
            <TextInput value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
          </View>
        </View>

        <SpringPressable style={[styles.primaryBtn, PawlyShadow.floating]} onPress={handleContinue}>
          <Text style={styles.primaryBtnText}>Send Verification Code</Text>
        </SpringPressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.xl, paddingTop: 52, gap: PawlySpacing.xl },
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
  header: { gap: 6 },
  title: { fontSize: 28, fontWeight: '800', color: PawlyColors.textPrimary },
  subtitle: { fontSize: 14.5, lineHeight: 21, color: PawlyColors.textSecondary },
  formCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: PawlyColors.textPrimary },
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
    marginTop: 8,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
