import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle2, QrCode, Tag } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { SubscriptionPlanId, usePetStore } from '@/store/usePetStore';

export default function BillingCheckoutScreen() {
  const { plan } = useLocalSearchParams<{ plan?: SubscriptionPlanId }>();
  const { setPlan, addInvoice } = usePetStore();
  const targetPlan: SubscriptionPlanId = plan ?? 'family';

  const [coupon, setCoupon] = useState('PAWLY20');
  const [method, setMethod] = useState<'VietQR' | 'In-App Purchase'>('VietQR');
  const [paid, setPaid] = useState(false);

  const basePrice = targetPlan === 'family' ? 149000 : targetPlan === 'plus' ? 79000 : 0;
  const discount = coupon.trim().toUpperCase() === 'PAWLY20' ? Math.round(basePrice * 0.2) : 0;
  const total = Math.max(0, basePrice - discount);

  const handlePay = () => {
    setPlan(targetPlan);
    addInvoice({
      title: `Pawly ${targetPlan.toUpperCase()} Plan`,
      amountVnd: total,
      date: '2026-12-17',
      status: 'paid',
      method,
    });
    setPaid(true);
  };

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader title="Checkout" subtitle="VietQR & In-App Purchase Mockup" />
      <ScrollView contentContainerStyle={styles.content}>
        {paid ? (
          <View style={[styles.successCard, PawlyShadow.card]}>
            <CheckCircle2 size={56} color={PawlyColors.vetVerifiedText} />
            <Text style={styles.successTitle}>Payment Confirmed!</Text>
            <Text style={styles.successSub}>
              Your {targetPlan.toUpperCase()} subscription is now active.
            </Text>
            <SpringPressable
              style={styles.payBtn}
              onPress={() => router.replace('/billing/history')}
            >
              <Text style={styles.payBtnText}>View Invoices</Text>
            </SpringPressable>
          </View>
        ) : (
          <View style={[styles.card, PawlyShadow.card]}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <View style={styles.methodRow}>
              {(['VietQR', 'In-App Purchase'] as const).map((m) => (
                <SpringPressable
                  key={m}
                  onPress={() => setMethod(m)}
                  style={[styles.methodChip, method === m && styles.methodChipActive]}
                >
                  <Text style={[styles.methodText, method === m && { color: '#FFFFFF' }]}>
                    {m}
                  </Text>
                </SpringPressable>
              ))}
            </View>

            <View style={styles.couponWrap}>
              <Tag size={16} color={PawlyColors.primary} />
              <TextInput
                value={coupon}
                onChangeText={setCoupon}
                placeholder="Coupon code (try PAWLY20)"
                placeholderTextColor={PawlyColors.textMuted}
                style={styles.couponInput}
                autoCapitalize="characters"
              />
            </View>

            {method === 'VietQR' && (
              <View style={styles.qrBox}>
                <QrCode size={68} color={PawlyColors.textPrimary} />
                <Text style={styles.qrLabel}>VietQR Dynamic Transfer • PAWLY-{targetPlan.toUpperCase()}</Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Due</Text>
              <Text style={styles.summaryTotal}>{total.toLocaleString('en-US')}₫</Text>
            </View>

            <SpringPressable style={[styles.payBtn, PawlyShadow.floating]} onPress={handlePay}>
              <Text style={styles.payBtnText}>Confirm Payment</Text>
            </SpringPressable>
          </View>
        )}
      </ScrollView>
      </View>
    </PushScreenSlide>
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
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: PawlyColors.textPrimary },
  methodRow: { flexDirection: 'row', gap: 10 },
  methodChip: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodChipActive: { backgroundColor: PawlyColors.primary, borderColor: PawlyColors.primary },
  methodText: { fontSize: 13.5, fontWeight: '700', color: PawlyColors.textPrimary },
  couponWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    backgroundColor: PawlyColors.background,
    paddingHorizontal: 14,
  },
  couponInput: { flex: 1, fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  qrBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 20,
    borderRadius: 16,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  qrLabel: { fontSize: 12, fontWeight: '700', color: PawlyColors.textSecondary },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6 },
  summaryLabel: { fontSize: 15, fontWeight: '700', color: PawlyColors.textSecondary },
  summaryTotal: { fontSize: 22, fontWeight: '800', color: PawlyColors.primary },
  payBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  payBtnText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  successCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: 24,
    padding: PawlySpacing.xxl,
    alignItems: 'center',
    gap: 12,
  },
  successTitle: { fontSize: 21, fontWeight: '800', color: PawlyColors.textPrimary },
  successSub: { fontSize: 14, color: PawlyColors.textSecondary, textAlign: 'center' },
});
