/* Lucian UX/UI Prompt #015 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#015 */
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { Check, ShieldCheck } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { SlidingPillTabs, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { SubscriptionPlanId, usePetStore } from '@/store/usePetStore';

interface PlanDef {
  id: SubscriptionPlanId;
  name: string;
  tagline: string;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  badge?: string;
}

const PLANS: PlanDef[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: '1 pet profile · Basic Smart Tag',
    monthlyPrice: '0₫',
    yearlyPrice: '0₫',
    features: ['1 Pet Profile', 'Basic Smart Tag & Lost Mode', 'Owner-entered health log'],
  },
  {
    id: 'plus',
    name: 'Pawly Plus',
    tagline: 'Up to 3 pets · PDF export & Vet Chat',
    monthlyPrice: '79,000₫',
    yearlyPrice: '63,000₫',
    badge: 'Popular',
    features: ['Up to 3 Pets', 'PDF Medical Export', 'In-app Vet Connect Chat'],
  },
  {
    id: 'family',
    name: 'Pawly Family',
    tagline: 'Unlimited pets · Up to 8 caregivers',
    monthlyPrice: '149,000₫',
    yearlyPrice: '119,000₫',
    features: [
      'Unlimited Multi-Pet Fleet',
      'Up to 8 Family Care Members',
      'Priority Vet Chat & Tag Care',
    ],
  },
];

/**
 * Membership Plan screen ported from Lucian UX/UI Prompt #015 (Plan radio cards).
 * Features interactive radio selection, full-strength pricing focus on the active plan,
 * Monthly/Yearly switch, clean CTA bar, and concise safety reassurance.
 */
export default function MembershipPlanScreen() {
  const { currentPlan, settings } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId>(currentPlan);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const activeDef = PLANS.find((p) => p.id === selectedPlan) ?? PLANS[2];
  const isCurrent = currentPlan === selectedPlan;
  const priceDisplay =
    billingCycle === 'yearly' ? activeDef.yearlyPrice : activeDef.monthlyPrice;

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader title="Membership Plan" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Billing Cycle Toggle */}
        <StaggerCard index={0}>
          <SlidingPillTabs
            options={[
              { key: 'monthly', label: 'Monthly' },
              { key: 'yearly', label: 'Yearly · Save 20%' },
            ]}
            value={billingCycle}
            onChange={setBillingCycle}
          />
        </StaggerCard>

        {/* Plan Radio Cards — Lucian UX/UI #015 */}
        <StaggerCard index={1}>
          <View style={styles.planList} accessibilityRole="radiogroup">
            {PLANS.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              const isOwned = currentPlan === plan.id;
              const unitPrice =
                billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;

              return (
                <Animated.View
                  key={plan.id}
                  layout={LinearTransition.springify().damping(18)}
                >
                  <SpringPressable
                    scaleTo={0.985}
                    onPress={() => setSelectedPlan(plan.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    style={[
                      styles.planCard,
                      PawlyShadow.card,
                      {
                        backgroundColor: isSelected ? palette.surfaceWarm : palette.surface,
                        borderColor: isSelected ? PawlyColors.primary : palette.border,
                        borderWidth: isSelected ? 1.8 : 1,
                      },
                    ]}
                  >
                    <View style={styles.planHeader}>
                      {/* Radio Indicator Circle */}
                      <View
                        style={[
                          styles.radioOuter,
                          {
                            borderColor: isSelected ? PawlyColors.primary : palette.border,
                          },
                        ]}
                      >
                        {isSelected && <View style={styles.radioInner} />}
                      </View>

                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View style={styles.titleLine}>
                          <Text style={[styles.planName, { color: palette.textPrimary }]}>
                            {plan.name}
                          </Text>
                          {isOwned ? (
                            <View
                              style={[styles.pillBadge, { backgroundColor: palette.primary50 }]}
                            >
                              <Text style={styles.pillBadgeText}>Current</Text>
                            </View>
                          ) : plan.badge ? (
                            <View
                              style={[styles.pillBadge, { backgroundColor: palette.primary50 }]}
                            >
                              <Text style={styles.pillBadgeText}>{plan.badge}</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text
                          style={[styles.planTagline, { color: palette.textSecondary }]}
                          numberOfLines={1}
                        >
                          {plan.tagline}
                        </Text>
                      </View>

                      <View style={styles.priceBlock}>
                        <Text
                          style={[
                            styles.priceValue,
                            {
                              color: isSelected ? palette.textPrimary : palette.textMuted,
                            },
                          ]}
                        >
                          {unitPrice}
                        </Text>
                        {unitPrice !== '0₫' && (
                          <Text style={[styles.priceUnit, { color: palette.textMuted }]}>
                            / mo
                          </Text>
                        )}
                      </View>
                    </View>

                    {isSelected && (
                      <Animated.View
                        entering={FadeIn.duration(180)}
                        style={[styles.featList, { borderTopColor: palette.border }]}
                      >
                        {plan.features.map((feat) => (
                          <View key={feat} style={styles.featRow}>
                            <Check size={14} color={PawlyColors.primaryPressed} strokeWidth={2.4} />
                            <Text style={[styles.featText, { color: palette.textSecondary }]}>
                              {feat}
                            </Text>
                          </View>
                        ))}
                      </Animated.View>
                    )}
                  </SpringPressable>
                </Animated.View>
              );
            })}
          </View>
        </StaggerCard>

        {/* Simplified Safety Note */}
        <StaggerCard index={2}>
          <View style={styles.safetyRow}>
            <ShieldCheck size={15} color={palette.vetVerifiedText} strokeWidth={2.1} />
            <Text style={[styles.safetyText, { color: palette.textSecondary }]}>
              Lost Mode and medical records never expire.
            </Text>
          </View>
        </StaggerCard>

        {/* Primary Action CTA + Minimal History Link */}
        <StaggerCard index={3}>
          <View style={styles.ctaBlock}>
            <SpringPressable
              onPress={() =>
                router.push({ pathname: '/billing/checkout', params: { plan: selectedPlan } })
              }
              style={[
                styles.ctaBtn,
                PawlyShadow.floating,
                isCurrent && { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <Text
                style={[
                  styles.ctaText,
                  isCurrent && { color: palette.textPrimary },
                ]}
              >
                {isCurrent
                  ? `Renew ${activeDef.name}`
                  : `Continue with ${activeDef.name} · ${priceDisplay}${priceDisplay === '0₫' ? '' : '/mo'}`}
              </Text>
            </SpringPressable>

            <Pressable
              onPress={() => router.push('/billing/history')}
              style={styles.historyLinkWrap}
            >
              <Text style={[styles.historyLinkText, { color: palette.textSecondary }]}>
                Payment history
              </Text>
            </Pressable>
          </View>
        </StaggerCard>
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
    gap: PawlySpacing.lg,
    paddingBottom: 44,
  },
  planList: {
    gap: 12,
  },
  planCard: {
    borderRadius: 22,
    padding: PawlySpacing.lg,
    gap: 12,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: PawlyColors.primary,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  planName: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  pillBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: PawlyRadius.pill,
  },
  pillBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  planTagline: {
    fontSize: 12.5,
    marginTop: 2,
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontSize: 16.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
  },
  priceUnit: {
    fontSize: 11,
    fontWeight: '500',
  },
  featList: {
    borderTopWidth: 1,
    paddingTop: 10,
    paddingLeft: 34,
    gap: 6,
  },
  featRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featText: {
    fontSize: 13,
    fontWeight: '500',
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 2,
  },
  safetyText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  ctaBlock: {
    gap: 12,
    marginTop: 4,
  },
  ctaBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  historyLinkWrap: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  historyLinkText: {
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
