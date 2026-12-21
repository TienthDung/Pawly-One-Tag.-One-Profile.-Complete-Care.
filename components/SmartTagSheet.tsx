import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import {
  AlertTriangle,
  BellRing,
  Navigation,
  Nfc,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { PetLocationMap } from '@/components/PetLocationMap';
import { LostPinOverlay } from '@/components/LostPinModal';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { PetProfile, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

/**
 * Plays a gentle collar-tag chime tone on Web using Web Audio API
 * (fails silently on native or browsers blocking autoplay).
 */
export function playSmartTagChime() {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = [880, 1174.66, 1318.51];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = ctx.currentTime + i * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startAt);
      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + 0.26);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore audio context errors on unsupported runtimes
  }
}

interface SmartTagSheetProps {
  pet: PetProfile | null;
  onClose: () => void;
}

/**
 * Slide-up Smart Tag detail drawer:
 * displays simulated Map API location, interactive Ring Tag audio/sonar alert,
 * and Lost Mode (protected by hidden PIN) / Mark as Safe controls.
 */
export function SmartTagSheet({ pet, onClose }: SmartTagSheetProps) {
  const { settings, toggleLostMode } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const [isRinging, setIsRinging] = useState(false);
  const [pinVisible, setPinVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loopRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopRinging = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (loopRef.current) clearInterval(loopRef.current);
    timerRef.current = null;
    loopRef.current = null;
    setIsRinging(false);
  };

  useEffect(() => {
    if (!pet?.id) {
      stopRinging();
      setPinVisible(false);
    }
    return () => stopRinging();
  }, [pet?.id]);

  const handleToggleRing = () => {
    if (isRinging) {
      stopRinging();
      return;
    }
    setIsRinging(true);
    playSmartTagChime();
    loopRef.current = setInterval(() => {
      playSmartTagChime();
    }, 1350);
    timerRef.current = setTimeout(() => {
      stopRinging();
    }, 4500);
  };

  return (
    <Modal
      visible={Boolean(pet)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalWrap}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <Animated.View
            entering={SlideInDown.duration(360).easing(Easing.bezier(0.16, 1, 0.3, 1))}
            style={[
              styles.sheet,
              PawlyShadow.floating,
              { backgroundColor: palette.surface },
            ]}
          >
            <View style={{ gap: 14 }}>
              <View style={[styles.handle, { backgroundColor: palette.border }]} />

              {pet && (
                <>
                  {/* Top Header */}
                  <View style={styles.headerRow}>
                    <View style={styles.petIdentity}>
                      <PetAvatar
                        avatarUri={pet.avatarUri}
                        presetAvatar={pet.presetAvatar}
                        avatarIcon={pet.avatarIcon}
                        accentColor={pet.accentColor}
                        size={48}
                        ringWidth={2}
                        lostMode={pet.lostMode}
                      />
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={styles.nameCodeRow}>
                          <Text style={[styles.petName, { color: palette.textPrimary }]}>
                            {pet.name}
                          </Text>
                          <View style={styles.tagCodeInline}>
                            <Nfc size={12} color={palette.textSecondary} />
                            <Text style={[styles.tagCodeText, { color: palette.textSecondary }]}>
                              {pet.tagCode}
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={[
                            styles.statusLine,
                            {
                              color: pet.lostMode
                                ? palette.lostText
                                : palette.vetVerifiedText,
                            },
                          ]}
                        >
                          {pet.lostMode ? 'Lost' : 'Safe'}
                        </Text>
                      </View>
                    </View>

                    <SpringPressable onPress={onClose} style={styles.closeBtn}>
                      <X size={19} color={palette.textSecondary} />
                    </SpringPressable>
                  </View>

                  <ScrollView
                    style={styles.bodyScroll}
                    contentContainerStyle={{ gap: 14, paddingBottom: 6 }}
                    showsVerticalScrollIndicator={false}
                  >
                    {/* Simulated Map API */}
                    <PetLocationMap
                      pets={[pet]}
                      focusedPetId={pet.id}
                      ringingPetId={isRinging ? pet.id : null}
                      height={210}
                    />

                    {/* Open Full-Screen Find My Map & Directions */}
                    <SpringPressable
                      onPress={() => {
                        triggerHaptic('selection');
                        onClose();
                        router.push({
                          pathname: '/safety/pet-map',
                          params: { petId: pet.id },
                        });
                      }}
                      style={[
                        styles.ringBtn,
                        {
                          backgroundColor: PawlyColors.primary,
                          borderColor: PawlyColors.primaryPressed,
                        },
                      ]}
                    >
                      <Navigation size={18} color="#FFFFFF" />
                      <Text style={[styles.ringTitle, { color: '#FFFFFF' }]}>
                        Find My Map & Directions
                      </Text>
                    </SpringPressable>

                    {/* Ring Smart Tag Chime Option */}
                    <SpringPressable
                      onPress={handleToggleRing}
                      style={[
                        styles.ringBtn,
                        {
                          backgroundColor: isRinging
                            ? PawlyColors.primary
                            : palette.surfaceMuted,
                          borderColor: isRinging
                            ? PawlyColors.primaryPressed
                            : palette.border,
                        },
                      ]}
                    >
                      {isRinging ? (
                        <Volume2 size={18} color="#FFFFFF" />
                      ) : (
                        <BellRing size={18} color={palette.textPrimary} />
                      )}
                      <Text
                        style={[
                          styles.ringTitle,
                          { color: isRinging ? '#FFFFFF' : palette.textPrimary },
                        ]}
                      >
                        {isRinging ? 'Ringing Smart Tag...' : 'Ring Smart Tag'}
                      </Text>
                    </SpringPressable>

                    {/* Report Lost / Mark as Safe */}
                    {pet.lostMode ? (
                      <SpringPressable
                        onPress={() => toggleLostMode(pet.id, false)}
                        style={[
                          styles.safeActionBtn,
                          {
                            backgroundColor: palette.vetVerifiedBg,
                            borderColor: palette.vetVerifiedText,
                          },
                        ]}
                      >
                        <ShieldCheck size={18} color={palette.vetVerifiedText} />
                        <Text
                          style={[
                            styles.safeActionText,
                            { color: palette.vetVerifiedText },
                          ]}
                        >
                          Mark as Safe
                        </Text>
                      </SpringPressable>
                    ) : (
                      <SpringPressable
                        onPress={() => setPinVisible(true)}
                        style={[styles.reportLostBtn, PawlyShadow.card]}
                      >
                        <AlertTriangle size={18} color="#FFFFFF" />
                        <Text style={styles.reportLostText}>Report Lost</Text>
                      </SpringPressable>
                    )}
                  </ScrollView>
                </>
              )}
            </View>
          </Animated.View>
        </View>

        <LostPinOverlay
          visible={pinVisible}
          targetLabel={pet?.name}
          onCancel={() => setPinVisible(false)}
          onConfirmSuccess={() => {
            if (pet) {
              toggleLostMode(pet.id, true);
            }
            setPinVisible(false);
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalWrap: {
    flex: 1,
    position: 'relative',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 29, 32, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '88%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PawlySpacing.xl,
    paddingTop: 10,
    paddingBottom: 28,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  petIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nameCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  petName: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  tagCodeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagCodeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusLine: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyScroll: {
    maxHeight: 460,
  },
  ringBtn: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
  },
  ringTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  reportLostBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.lostBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reportLostText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  safeActionBtn: {
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  safeActionText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default SmartTagSheet;
