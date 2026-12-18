import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Check, Receipt, ShieldCheck } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { SubscriptionPlanId, usePetStore } from '@/store/usePetStore';

const PLANS: {
  id: SubscriptionPlanId;
  name: string;
  price: string;
  features: string[];
  highlight?: boolean;
}[] = [
  {
    id: 'free',
    name: 'Free',
    price: '0₫ / month',
    features: ['1 Pet Profile', 'Basic Smart Tag & Lost Mode', 'Owner-entered health log'],
  },
  {
    id: 'plus',
    name: 'Pawly Plus',
    price: '79,000₫ / month',
    features: ['Up to 3 Pets', 'PDF Medical Export', 'In-app Vet Connect Chat'],
  },
  {
    id: 'family',
    name: 'Pawly Family',
    price: '149,000₫ / month',
    features: [
      'Unlimited Multi-Pet Fleet',
      'Up to 8 Family Care Members',
      'Priority Vet Chat & Tag Replacement Discount',
    ],
    highlight: true,
  },
];

export default function BillingPlansScreen() {
  const { currentPlan } = usePetStore();

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Billing & Plans"
        subtitle="Upgrade or order Smart Tags"
        rightElement={
          <SpringPressable
            onPress={() => router.push('/billing/history')}
            style={styles.historyBtn}
          >
            <Receipt size={18} color={PawlyColors.textPrimary} />
          </SpringPressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.safetyPromise}>
          <ShieldCheck size={18} color={PawlyColors.vetVerifiedText} />
          <Text style={styles.safetyText}>
            Safety Promise: Pawly never locks Lost Mode or deletes medical records if a plan expires.
          </Text>
        </View>

        {PLANS.map((plan, idx) => {
          const isCurrent = currentPlan === plan.id;
          return (
            <StaggerCard key={plan.id} index={idx}>
              <View
                style={[
                  styles.planCard,
                  PawlyShadow.card,
                  plan.highlight && styles.planHighlight,
                ]}
              >
                <View style={styles.planTop}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  {isCurrent && (
                    <View style={styles.currentBadge}>
                      <Text style={styles.currentText}>Current</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.price}>{plan.price}</Text>
                <View style={styles.featList}>
                  {plan.features.map((f) => (
                    <View key={f} style={styles.featRow}>
                      <Check size={15} color={PawlyColors.primary} />
                      <Text style={styles.featText}>{f}</Text>
                    </View>
                  ))}
                </View>

                <SpringPressable
                  style={[styles.selectBtn, isCurrent && styles.selectBtnMuted]}
                  onPress={() =>
                    router.push({ pathname: '/billing/checkout', params: { plan: plan.id } })
                  }
                >
                  <Text
                    style={[
                      styles.selectBtnText,
                      isCurrent && { color: PawlyColors.textPrimary },
                    ]}
                  >
                    {isCurrent ? 'Renew / Buy Smart Tag' : `Choose ${plan.name}`}
                  </Text>
                </SpringPressable>
              </View>
            </StaggerCard>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  historyBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.md, paddingBottom: 40 },
  safetyPromise: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: PawlyColors.vetVerifiedBg,
    borderRadius: PawlyRadius.md,
    padding: 12,
  },
  safetyText: { flex: 1, fontSize: 12.5, lineHeight: 18, fontWeight: '700', color: PawlyColors.vetVerifiedText },
  planCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: 10,
  },
  planHighlight: { borderColor: PawlyColors.primary, borderWidth: 1.8 },
  planTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  planName: { fontSize: 18, fontWeight: '800', color: PawlyColors.textPrimary },
  currentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primarySoft,
  },
  currentText: { fontSize: 11.5, fontWeight: '800', color: PawlyColors.primary },
  price: { fontSize: 22, fontWeight: '800', color: PawlyColors.primary },
  featList: { gap: 6, marginVertical: 4 },
  featRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featText: { fontSize: 13.5, color: PawlyColors.textSecondary },
  selectBtn: {
    height: 46,
    borderRadius: 14,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  selectBtnMuted: { backgroundColor: PawlyColors.surfaceMuted },
  selectBtnText: { fontSize: 14.5, fontWeight: '800', color: '#FFFFFF' },
});
