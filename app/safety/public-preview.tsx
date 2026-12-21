import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

/**
 * Apple HIG Public Web Profile preview (Normal Mode vs Lost Mode).
 * Styled after Apple Medical ID & Find My Lost Mode:
 * - Clean iOS segmented control
 * - High-contrast semantic surfaces (#FFFFFF / #1C1C1C) without loud neon borders
 * - Clear typography, >= 44pt touch targets, interactive Call & Share Location preview
 */
export default function PublicPreviewScreen() {
  const { pets, selectedPetId, user, settings } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = settings.themeMode === 'dark';

  const pet = pets.find((p) => p.id === selectedPetId) ?? pets[0];
  const [mode, setMode] = useState<'normal' | 'lost'>(
    pet?.lostMode ? 'lost' : 'normal'
  );
  const [locationShared, setLocationShared] = useState(false);

  if (!pet) return null;

  const isLost = mode === 'lost';
  const segmentedBg = isDark ? '#1C1C1C' : '#E5E5EA';
  const activeSegBg = isDark ? '#2C2C2E' : '#FFFFFF';

  const handleCallOwner = () => {
    triggerHaptic('medium');
    const phone = user.emergencyPhone.replace(/\s+/g, '');
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const handleShareGps = () => {
    triggerHaptic('success');
    setLocationShared(true);
    setTimeout(() => setLocationShared(false), 3200);
  };

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <ScreenHeader
          title="Public Web Profile"
          subtitle="What a finder sees when scanning QR/NFC"
        />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* iOS Native Segmented Control */}
          <View style={[styles.segmentedTrack, { backgroundColor: segmentedBg }]}>
            {(['normal', 'lost'] as const).map((key) => {
              const selected = mode === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    triggerHaptic('selection');
                    setMode(key);
                  }}
                  style={[
                    styles.segmentedTab,
                    selected && [
                      styles.segmentedTabActive,
                      { backgroundColor: activeSegBg },
                    ],
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                >
                  <Text
                    style={[
                      styles.segmentedLabel,
                      {
                        color: selected
                          ? palette.textPrimary
                          : palette.textSecondary,
                      },
                      selected && styles.segmentedLabelActive,
                    ]}
                  >
                    {key === 'normal' ? 'Normal Mode' : 'Lost Mode'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Identity Card */}
          <View
            style={[
              styles.identityCard,
              PawlyShadow.card,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <PetAvatar
              avatarUri={pet.avatarUri}
              presetAvatar={pet.presetAvatar}
              avatarIcon={pet.avatarIcon}
              accentColor={isLost ? '#FF3B30' : pet.accentColor}
              size={84}
              ringWidth={2.5}
              lostMode={isLost}
            />

            <View style={styles.identityText}>
              <Text style={[styles.petName, { color: palette.textPrimary }]}>
                {pet.name}
              </Text>
              <Text style={[styles.petMeta, { color: palette.textSecondary }]}>
                {pet.breed} • {pet.ageYears} yrs • {pet.tagCode}
              </Text>
            </View>

            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: isLost ? '#FF3B30' : palette.surfaceMuted,
                },
              ]}
            >
              {isLost ? (
                <AlertTriangle size={14} color="#FFFFFF" strokeWidth={2.3} />
              ) : (
                <ShieldCheck size={14} color="#2E9E53" strokeWidth={2.3} />
              )}
              <Text
                style={[
                  styles.statusPillText,
                  { color: isLost ? '#FFFFFF' : palette.textPrimary },
                ]}
              >
                {isLost ? 'Missing Pet • Lost Mode' : 'Protected by Pawly'}
              </Text>
            </View>
          </View>

          {/* InsetGrouped Information Card */}
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionHeader, { color: palette.textSecondary }]}>
              {isLost ? 'MEDICAL & CONTACT' : 'MEDICAL & PRIVACY'}
            </Text>

            <View
              style={[
                styles.groupedCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              {pet.allergies.length > 0 && (
                <>
                  <View style={styles.groupedRow}>
                    <View
                      style={[
                        styles.rowIconBox,
                        { backgroundColor: 'rgba(255, 59, 48, 0.12)' },
                      ]}
                    >
                      <AlertCircle size={17} color="#FF3B30" strokeWidth={2.1} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                        Medical Note
                      </Text>
                      <Text
                        style={[styles.rowSub, { color: palette.textSecondary }]}
                      >
                        Allergic to {pet.allergies.join(', ')}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.hairline,
                      { backgroundColor: palette.separator },
                    ]}
                  />
                </>
              )}

              {isLost ? (
                <View style={styles.groupedRow}>
                  <View
                    style={[
                      styles.rowIconBox,
                      { backgroundColor: 'rgba(0, 122, 255, 0.12)' },
                    ]}
                  >
                    <Phone size={17} color="#007AFF" strokeWidth={2.1} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                      Emergency Contact
                    </Text>
                    <Text
                      style={[styles.rowSub, { color: palette.textSecondary }]}
                    >
                      {user.displayName} • {user.emergencyPhone}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.groupedRow}>
                  <View
                    style={[
                      styles.rowIconBox,
                      { backgroundColor: palette.surfaceMuted },
                    ]}
                  >
                    <Lock size={16} color={palette.textSecondary} strokeWidth={2} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.rowTitle, { color: palette.textPrimary }]}>
                      Privacy Protected
                    </Text>
                    <Text
                      style={[styles.rowSub, { color: palette.textSecondary }]}
                    >
                      Owner phone and home location are hidden in Normal Mode.
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Lost Mode Clean Apple Action Buttons */}
          {isLost && (
            <View style={styles.actionsBlock}>
              <SpringPressable
                onPress={handleCallOwner}
                style={[styles.primaryCallBtn]}
              >
                <Phone size={18} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.primaryCallText}>
                  Call Owner ({user.emergencyPhone})
                </Text>
              </SpringPressable>

              <SpringPressable
                onPress={handleShareGps}
                style={[
                  styles.secondaryShareBtn,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                {locationShared ? (
                  <Check size={18} color="#2E9E53" strokeWidth={2.4} />
                ) : (
                  <MapPin size={18} color="#007AFF" strokeWidth={2.2} />
                )}
                <Text
                  style={[
                    styles.secondaryShareText,
                    { color: locationShared ? '#2E9E53' : '#007AFF' },
                  ]}
                >
                  {locationShared
                    ? 'Location Shared with Owner'
                    : 'Share Current Location'}
                </Text>
              </SpringPressable>
            </View>
          )}
        </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    padding: PawlySpacing.lg,
    gap: PawlySpacing.lg,
    paddingBottom: 40,
  },

  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 11,
    padding: 3,
  },
  segmentedTab: {
    flex: 1,
    minHeight: 34,
    borderRadius: 8.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  segmentedTabActive: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentedLabel: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  segmentedLabelActive: {
    fontWeight: '600',
  },

  identityCard: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 24,
    paddingHorizontal: PawlySpacing.lg,
    alignItems: 'center',
    gap: 12,
  },
  identityText: {
    alignItems: 'center',
    gap: 3,
  },
  petName: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  petMeta: {
    fontSize: 14,
    fontWeight: '400',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '600',
  },

  sectionBlock: {
    gap: 6,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    paddingHorizontal: 12,
  },
  groupedCard: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  groupedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 13.5,
    lineHeight: 18,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 58,
  },

  actionsBlock: {
    gap: 10,
  },
  primaryCallBtn: {
    minHeight: PawlyLayout.minTouchTarget + 6,
    borderRadius: 14,
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryCallText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryShareBtn: {
    minHeight: PawlyLayout.minTouchTarget + 4,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryShareText: {
    fontSize: 15.5,
    fontWeight: '600',
  },
});
