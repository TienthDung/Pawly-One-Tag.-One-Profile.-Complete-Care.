import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Lock, ShieldCheck, Stethoscope, Calendar } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function HealthRecordDetailScreen() {
  const { recordId } = useLocalSearchParams<{ recordId: string }>();
  const { medicalRecords, pets } = usePetStore();
  const record = medicalRecords.find((r) => r.id === recordId) ?? medicalRecords[0];
  const pet = pets.find((p) => p.id === record?.petId);
  const isVet = record?.verification === 'vet-verified';

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Medical Record"
        subtitle={pet ? `${pet.name} • ${record?.category}` : undefined}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {record ? (
          <View style={[styles.card, PawlyShadow.card]}>
            <View style={styles.topRow}>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: isVet
                      ? PawlyColors.vetVerifiedBg
                      : PawlyColors.ownerEnteredBg,
                  },
                ]}
              >
                {isVet && <ShieldCheck size={14} color={PawlyColors.vetVerifiedText} />}
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color: isVet
                        ? PawlyColors.vetVerifiedText
                        : PawlyColors.ownerEnteredText,
                    },
                  ]}
                >
                  {isVet ? 'Vet-verified' : 'Owner-entered'}
                </Text>
              </View>
              {isVet && (
                <View style={styles.lockPill}>
                  <Lock size={12} color={PawlyColors.textSecondary} />
                  <Text style={styles.lockText}>Read-only</Text>
                </View>
              )}
            </View>

            <Text style={styles.title}>{record.title}</Text>

            <View style={styles.metaRow}>
              <Calendar size={15} color={PawlyColors.primary} />
              <Text style={styles.metaText}>Recorded on {record.date}</Text>
            </View>

            {record.clinicName && (
              <View style={styles.metaRow}>
                <Stethoscope size={15} color={PawlyColors.petAccents.mit} />
                <Text style={styles.metaText}>
                  {record.clinicName} {record.vetName ? `• ${record.vetName}` : ''}
                </Text>
              </View>
            )}

            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Clinical Notes</Text>
              <Text style={styles.notesText}>{record.notes}</Text>
            </View>

            {record.nextDueDate && (
              <View style={styles.dueBanner}>
                <Text style={styles.dueText}>
                  Next scheduled follow-up: {record.nextDueDate}
                </Text>
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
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
    gap: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: PawlyRadius.pill,
  },
  badgeText: { fontSize: 12.5, fontWeight: '800' },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  lockText: { fontSize: 11.5, fontWeight: '700', color: PawlyColors.textSecondary },
  title: { fontSize: 22, fontWeight: '800', color: PawlyColors.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { fontSize: 14, fontWeight: '600', color: PawlyColors.textSecondary },
  notesBox: {
    backgroundColor: PawlyColors.background,
    borderRadius: PawlyRadius.md,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  notesLabel: { fontSize: 12, fontWeight: '800', color: PawlyColors.textSecondary },
  notesText: { fontSize: 14.5, lineHeight: 21, color: PawlyColors.textPrimary },
  dueBanner: {
    backgroundColor: PawlyColors.primarySoft,
    borderRadius: PawlyRadius.md,
    padding: 12,
  },
  dueText: { fontSize: 13.5, fontWeight: '700', color: PawlyColors.primary },
});
