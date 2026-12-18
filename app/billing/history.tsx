import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, RotateCcw } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function BillingHistoryScreen() {
  const { invoices } = usePetStore();
  const [restored, setRestored] = useState(false);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Invoices & History" subtitle="Receipts & Restore Purchases" />
      <ScrollView contentContainerStyle={styles.content}>
        <SpringPressable
          style={styles.restoreBtn}
          onPress={() => setRestored(true)}
        >
          <RotateCcw size={16} color={PawlyColors.primary} />
          <Text style={styles.restoreText}>
            {restored ? 'Purchases Restored Successfully' : 'Restore Purchases'}
          </Text>
        </SpringPressable>

        {invoices.map((inv) => (
          <View key={inv.id} style={[styles.invCard, PawlyShadow.card]}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.invTitle}>{inv.title}</Text>
              <Text style={styles.invMeta}>
                {inv.date} • {inv.method}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={styles.invAmount}>{inv.amountVnd.toLocaleString('en-US')}₫</Text>
              <View style={styles.paidChip}>
                <CheckCircle2 size={11} color={PawlyColors.vetVerifiedText} />
                <Text style={styles.paidText}>Paid</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: 12 },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 14,
    backgroundColor: PawlyColors.primarySoft,
  },
  restoreText: { fontSize: 13.5, fontWeight: '800', color: PawlyColors.primary },
  invCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
  },
  invTitle: { fontSize: 14.5, fontWeight: '800', color: PawlyColors.textPrimary },
  invMeta: { fontSize: 12, color: PawlyColors.textSecondary },
  invAmount: { fontSize: 15, fontWeight: '800', color: PawlyColors.textPrimary },
  paidChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.vetVerifiedBg,
  },
  paidText: { fontSize: 11, fontWeight: '700', color: PawlyColors.vetVerifiedText },
});
