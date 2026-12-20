import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  Calendar,
  Lock,
  ShieldCheck,
  Stethoscope,
  Weight,
  X,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { MedicalRecord, PetProfile, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

interface VerifiedRecordSheetProps {
  record: MedicalRecord | null;
  pet?: PetProfile;
  onClose: () => void;
}

const SPRING_OPEN = { damping: 28, stiffness: 170, mass: 1.0 };
const SPRING_CLOSE = { damping: 28, stiffness: 190, mass: 0.92 };

/**
 * Shared-style DetailOverlay popup for Verified / Owner-entered Medical Records.
 * Matches TaskDetailOverlay aesthetics: dimmed backdrop, centered rounded card,
 * smooth spring pop-up, circular orange X button, and swipe-down to close.
 */
export function VerifiedRecordSheet({
  record,
  pet,
  onClose,
}: VerifiedRecordSheetProps) {
  const settings = usePetStore((s) => s.settings);
  const palette = getPawlyPalette(settings.themeMode);
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();

  const [mounted, setMounted] = useState(Boolean(record));
  const [cachedRecord, setCachedRecord] = useState<MedicalRecord | null>(record);
  const [cachedPet, setCachedPet] = useState<PetProfile | undefined>(pet);

  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (record) {
      closingRef.current = false;
      setCachedRecord(record);
      setCachedPet(pet);
      setMounted(true);
      progress.value = 0;
      dragY.value = 0;
      progress.value = withSpring(1, SPRING_OPEN);
    } else if (mounted && !closingRef.current) {
      closingRef.current = true;
      progress.value = withSpring(0, SPRING_CLOSE, (finished) => {
        if (finished) {
          runOnJS(finishUnmount)();
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record, pet]);

  const finishUnmount = () => {
    closingRef.current = false;
    setMounted(false);
    setCachedRecord(null);
    onCloseRef.current();
  };

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    triggerHaptic('light');
    dragY.value = withTiming(0, { duration: 150, easing: Easing.out(Easing.cubic) });
    progress.value = withSpring(0, SPRING_CLOSE, (finished) => {
      if (finished) {
        runOnJS(finishUnmount)();
      }
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) =>
          g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2,
        onPanResponderMove: (_evt, g) => {
          if (g.dy > 0) {
            dragY.value = g.dy;
          }
        },
        onPanResponderRelease: (_evt, g) => {
          if (g.dy > 76 || g.vy > 0.65) {
            handleClose();
          } else {
            dragY.value = withSpring(0, { damping: 24, stiffness: 220 });
          }
        },
        onPanResponderTerminate: () => {
          dragY.value = withSpring(0, { damping: 24, stiffness: 220 });
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dragY]
  );

  const backdropStyle = useAnimatedStyle(() => {
    const dragFade = Math.max(0.35, 1 - dragY.value / 320);
    return {
      opacity: progress.value * dragFade,
    };
  });

  const cardStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.35, 1], [0, 1, 1]),
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [48, 0]) + dragY.value },
      { scale: interpolate(progress.value, [0, 1], [0.92, 1]) },
    ],
  }));

  if (!mounted || !cachedRecord) return null;

  const isVet = cachedRecord.verification === 'vet-verified';
  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  const maxCardW = Math.min(winW - 24, 520);
  const topSafe = Math.max(insets.top, 20) + 16;
  const bottomSafe = Math.max(insets.bottom, 20) + 16;
  const maxCardH = Math.min(winH - topSafe - bottomSafe, 560);

  return (
    <Modal
      visible={mounted}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
            accessibilityLabel="Close medical record"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.overlayCard,
            PawlyShadow.floating,
            {
              width: maxCardW,
              maxHeight: maxCardH,
              backgroundColor: palette.surface,
            },
            cardStyle,
          ]}
        >
          {/* Draggable Grabber + Header */}
          <View {...panResponder.panHandlers} style={styles.headerZone}>
            <View style={styles.grabberRow}>
              <View
                style={[
                  styles.grabber,
                  {
                    backgroundColor:
                      palette.mode === 'dark'
                        ? 'rgba(255,255,255,0.24)'
                        : 'rgba(60,60,67,0.2)',
                  },
                ]}
              />
            </View>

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
                  <View style={styles.lockChip}>
                    <Lock size={11} color={palette.textSecondary} />
                    <Text style={[styles.lockText, { color: palette.textSecondary }]}>
                      Read-only
                    </Text>
                  </View>
                )}
              </View>

              <Pressable
                onPress={handleClose}
                style={({ pressed }) => [
                  styles.closeCircleBtn,
                  pressed && { opacity: 0.84, transform: [{ scale: 0.94 }] },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={8}
              >
                <X size={17} color="#FFFFFF" strokeWidth={2.6} />
              </Pressable>
            </View>

            <View style={styles.titleBlock}>
              <Text style={[styles.title, { color: palette.textPrimary }]}>
                {cachedRecord.title}
              </Text>
              {cachedPet && (
                <View style={styles.petChip}>
                  <PetAvatar
                    avatarUri={cachedPet.avatarUri}
                    presetAvatar={cachedPet.presetAvatar}
                    avatarIcon={cachedPet.avatarIcon}
                    accentColor={cachedPet.accentColor}
                    size={26}
                    ringWidth={1.5}
                  />
                  <Text style={[styles.petName, { color: palette.textPrimary }]}>
                    {cachedPet.name}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: palette.border }]} />

          <ScrollView
            style={styles.detailScroll}
            contentContainerStyle={styles.detailContent}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              entering={FadeInDown.delay(90).duration(260)}
              style={[
                styles.infoCard,
                {
                  backgroundColor: palette.surfaceMuted,
                  borderColor: palette.border,
                },
              ]}
            >
              <View style={styles.infoRow}>
                <Calendar size={15} color={palette.textSecondary} />
                <Text style={[styles.infoLabel, { color: palette.textSecondary }]}>
                  Recorded
                </Text>
                <Text style={[styles.infoVal, { color: palette.textPrimary }]}>
                  {cachedRecord.date}
                </Text>
              </View>

              {Boolean(cachedRecord.clinicName) && (
                <View
                  style={[
                    styles.infoRow,
                    styles.infoDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Stethoscope size={15} color={palette.textSecondary} />
                  <Text style={[styles.infoLabel, { color: palette.textSecondary }]}>
                    Clinic
                  </Text>
                  <Text
                    style={[styles.infoVal, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {cachedRecord.clinicName}
                    {cachedRecord.vetName ? ` • ${cachedRecord.vetName}` : ''}
                  </Text>
                </View>
              )}

              {cachedRecord.weightKg !== undefined && (
                <View
                  style={[
                    styles.infoRow,
                    styles.infoDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Weight size={15} color={palette.textSecondary} />
                  <Text style={[styles.infoLabel, { color: palette.textSecondary }]}>
                    Weight
                  </Text>
                  <Text style={[styles.infoVal, { color: palette.textPrimary }]}>
                    {formatWeight(cachedRecord.weightKg)}
                  </Text>
                </View>
              )}
            </Animated.View>

            <Animated.View
              entering={FadeInDown.delay(130).duration(260)}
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
                {cachedRecord.notes}
              </Text>
            </Animated.View>

            {Boolean(cachedRecord.nextDueDate) && (
              <Animated.View
                entering={FadeInDown.delay(160).duration(260)}
                style={[
                  styles.notesCard,
                  {
                    backgroundColor:
                      palette.mode === 'dark' ? palette.surfaceMuted : '#FFFFFF',
                    borderColor: palette.border,
                  },
                ]}
              >
                <Text style={[styles.notesHeader, { color: palette.textSecondary }]}>
                  Next Scheduled Follow-up
                </Text>
                <Text style={[styles.notesBody, { color: palette.textSecondary }]}>
                  {cachedRecord.nextDueDate}
                </Text>
              </Animated.View>
            )}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  overlayCard: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  headerZone: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 14,
    gap: 10,
  },
  grabberRow: {
    alignItems: 'center',
    paddingTop: 10,
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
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
  },
  lockText: {
    fontSize: 11,
    fontWeight: '600',
  },
  closeCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  petChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  petName: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  detailScroll: {
    flexGrow: 0,
  },
  detailContent: {
    padding: PawlySpacing.lg,
    gap: 12,
  },
  infoCard: {
    borderRadius: PawlyRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '500',
    width: 72,
  },
  infoVal: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'right',
  },
  notesCard: {
    borderRadius: PawlyRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 5,
  },
  notesHeader: {
    fontSize: 12,
    fontWeight: '600',
  },
  notesBody: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default VerifiedRecordSheet;
