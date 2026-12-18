import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { Calendar, Lock, ShieldCheck, Stethoscope, Weight, X } from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { MedicalRecord, PetProfile, usePetStore } from '@/store/usePetStore';

interface VerifiedRecordSheetProps {
  record: MedicalRecord | null;
  pet?: PetProfile;
  onClose: () => void;
}

/**
 * Slide-up bottom drawer showing full Verified / Owner-entered medical record details
 * inline without navigating away from the current tab/screen.
 */
export function VerifiedRecordSheet({ record, pet, onClose }: VerifiedRecordSheetProps) {
  const settings = usePetStore((s) => s.settings);
  const palette = getPawlyPalette(settings.themeMode);

  const isVet = record?.verification === 'vet-verified';
  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  return (
    <Modal
      visible={Boolean(record)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Animated.View
          entering={SlideInDown.springify().damping(20).stiffness(195)}
          style={[
            styles.sheet,
            PawlyShadow.floating,
            { backgroundColor: palette.surface },
          ]}
        >
          <Pressable onPress={() => {}} style={{ gap: 14 }}>
            <View style={[styles.handle, { backgroundColor: palette.border }]} />

            {record && (
              <>
                <View style={styles.headerRow}>
                  <View style={styles.verifyRow}>
                    <ShieldCheck
                      size={16}
                      color={isVet ? palette.vetVerifiedText : palette.textSecondary}
                    />
                    <Text
                      style={[
                        styles.verifyLabel,
                        { color: isVet ? palette.vetVerifiedText : palette.textSecondary },
                      ]}
                    >
                      {isVet ? 'Vet-verified' : 'Owner-entered'}
                    </Text>
                    {isVet && (
                      <View
                        style={[styles.lockChip, { backgroundColor: palette.surfaceMuted }]}
                      >
                        <Lock size={11} color={palette.textSecondary} />
                        <Text style={[styles.lockText, { color: palette.textSecondary }]}>
                          Read-only
                        </Text>
                      </View>
                    )}
                  </View>

                  <Pressable onPress={onClose} style={styles.closeBtn}>
                    <X size={20} color={palette.textSecondary} />
                  </Pressable>
                </View>

                <View style={styles.titleBlock}>
                  <Text style={[styles.title, { color: palette.textPrimary }]}>
                    {record.title}
                  </Text>
                  <View style={styles.petChipRow}>
                    {pet && (
                      <View style={styles.petChip}>
                        <PetAvatar
                          avatarUri={pet.avatarUri}
                          presetAvatar={pet.presetAvatar}
                          avatarIcon={pet.avatarIcon}
                          accentColor={pet.accentColor}
                          size={24}
                          ringWidth={1.5}
                        />
                        <Text style={[styles.petName, { color: palette.textPrimary }]}>
                          {pet.name}
                        </Text>
                      </View>
                    )}
                    <View
                      style={[styles.categoryChip, { backgroundColor: palette.primary50 }]}
                    >
                      <Text style={styles.categoryText}>{record.category}</Text>
                    </View>
                  </View>
                </View>

                <ScrollView
                  style={styles.detailScroll}
                  contentContainerStyle={styles.detailContent}
                  showsVerticalScrollIndicator={false}
                >
                  <View
                    style={[
                      styles.infoCard,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <View style={styles.infoRow}>
                      <Calendar size={15} color={PawlyColors.primaryPressed} />
                      <Text style={[styles.infoLabel, { color: palette.textSecondary }]}>
                        Recorded
                      </Text>
                      <Text style={[styles.infoVal, { color: palette.textPrimary }]}>
                        {record.date}
                      </Text>
                    </View>

                    {Boolean(record.clinicName) && (
                      <View
                        style={[
                          styles.infoRow,
                          styles.infoDivider,
                          { borderTopColor: palette.border },
                        ]}
                      >
                        <Stethoscope size={15} color={PawlyColors.primaryPressed} />
                        <Text style={[styles.infoLabel, { color: palette.textSecondary }]}>
                          Clinic
                        </Text>
                        <Text
                          style={[styles.infoVal, { color: palette.textPrimary }]}
                          numberOfLines={1}
                        >
                          {record.clinicName}
                          {record.vetName ? ` • ${record.vetName}` : ''}
                        </Text>
                      </View>
                    )}

                    {record.weightKg !== undefined && (
                      <View
                        style={[
                          styles.infoRow,
                          styles.infoDivider,
                          { borderTopColor: palette.border },
                        ]}
                      >
                        <Weight size={15} color={PawlyColors.primaryPressed} />
                        <Text style={[styles.infoLabel, { color: palette.textSecondary }]}>
                          Weight
                        </Text>
                        <Text style={[styles.infoVal, { color: palette.textPrimary }]}>
                          {formatWeight(record.weightKg)}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View
                    style={[
                      styles.notesCard,
                      {
                        backgroundColor: palette.background,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text style={[styles.notesHeader, { color: palette.textSecondary }]}>
                      Clinical & Care Notes
                    </Text>
                    <Text style={[styles.notesBody, { color: palette.textPrimary }]}>
                      {record.notes}
                    </Text>
                  </View>

                  {Boolean(record.nextDueDate) && (
                    <View
                      style={[
                        styles.dueBanner,
                        { backgroundColor: palette.primary50 },
                      ]}
                    >
                      <Text style={styles.dueText}>
                        Next scheduled follow-up: {record.nextDueDate}
                      </Text>
                    </View>
                  )}
                </ScrollView>
              </>
            )}
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 29, 32, 0.42)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PawlySpacing.xl,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '82%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifyLabel: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  lockChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
  },
  lockText: {
    fontSize: 11,
    fontWeight: '600',
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    gap: 8,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  petChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  petChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  petName: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
  },
  categoryText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
    textTransform: 'capitalize',
  },
  detailScroll: {
    maxHeight: 360,
  },
  detailContent: {
    gap: 12,
    paddingBottom: 6,
  },
  infoCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
  },
  infoDivider: {
    borderTopWidth: 1,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '500',
    width: 68,
  },
  infoVal: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'right',
  },
  notesCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  notesHeader: {
    fontSize: 12,
    fontWeight: '700',
  },
  notesBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  dueBanner: {
    borderRadius: 14,
    padding: 12,
  },
  dueText: {
    fontSize: 13,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
});

export default VerifiedRecordSheet;
