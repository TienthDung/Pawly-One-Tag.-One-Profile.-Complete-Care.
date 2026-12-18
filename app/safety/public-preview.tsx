import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, Lock, MapPin, Phone, ShieldCheck } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { PetAvatar } from '@/components/PetAvatar';
import { SlidingPillTabs, SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function PublicPreviewScreen() {
  const { pets, selectedPetId, user } = usePetStore();
  const pet =
    pets.find((p) => p.id === selectedPetId) ?? pets[0];
  const [mode, setMode] = useState<'normal' | 'lost'>(pet.lostMode ? 'lost' : 'normal');

  const isLost = mode === 'lost';

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader
        title="Public Web Profile"
        subtitle="What a finder sees when scanning QR/NFC"
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SlidingPillTabs
          options={[
            { key: 'normal', label: 'Normal Mode' },
            { key: 'lost', label: 'Lost Mode' },
          ]}
          value={mode}
          onChange={setMode}
        />

        <View
          style={[
            styles.webCard,
            PawlyShadow.card,
            isLost && { borderColor: PawlyColors.lostBorder, borderWidth: 1.5 },
          ]}
        >
          <View
            style={[
              styles.statusBanner,
              { backgroundColor: isLost ? PawlyColors.lostBg : PawlyColors.vetVerifiedBg },
            ]}
          >
            {isLost ? (
              <AlertTriangle size={16} color={PawlyColors.lostText} />
            ) : (
              <ShieldCheck size={16} color={PawlyColors.vetVerifiedText} />
            )}
            <Text
              style={[
                styles.statusText,
                { color: isLost ? PawlyColors.lostText : PawlyColors.vetVerifiedText },
              ]}
            >
              {isLost ? 'MISSING PET — PLEASE HELP REUNITE' : 'SAFE & PROTECTED BY PAWLY'}
            </Text>
          </View>

          <View style={styles.petCenter}>
            <PetAvatar
              avatarUri={pet.avatarUri}
              presetAvatar={pet.presetAvatar}
              avatarIcon={pet.avatarIcon}
              accentColor={pet.accentColor}
              size={92}
              ringWidth={3}
              lostMode={isLost}
            />
            <Text style={styles.petName}>{pet.name}</Text>
            <Text style={styles.petMeta}>
              {pet.breed} • {pet.ageYears} yrs • Tag {pet.tagCode}
            </Text>
          </View>

          {pet.allergies.length > 0 && (
            <View style={styles.allergyBox}>
              <Text style={styles.allergyText}>
                Medical Note: Allergic to {pet.allergies.join(', ')}
              </Text>
            </View>
          )}

          {isLost ? (
            <View style={styles.emergencyBlock}>
              <SpringPressable style={styles.callBtn}>
                <Phone size={18} color="#FFFFFF" />
                <Text style={styles.callBtnText}>Call Owner ({user.emergencyPhone})</Text>
              </SpringPressable>
              <SpringPressable style={styles.gpsBtn}>
                <MapPin size={18} color={PawlyColors.primary} />
                <Text style={styles.gpsBtnText}>Share My Current GPS Location</Text>
              </SpringPressable>
            </View>
          ) : (
            <View style={styles.privacyBox}>
              <Lock size={16} color={PawlyColors.textSecondary} />
              <Text style={styles.privacyText}>
                Owner phone & home location are hidden in Normal Mode to protect privacy.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 40 },
  webCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.lg,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.4 },
  petCenter: { alignItems: 'center', gap: 6 },
  petName: { fontSize: 22, fontWeight: '800', color: PawlyColors.textPrimary },
  petMeta: { fontSize: 13.5, color: PawlyColors.textSecondary },
  allergyBox: {
    backgroundColor: PawlyColors.primarySoft,
    borderRadius: 12,
    padding: 12,
  },
  allergyText: { fontSize: 13, fontWeight: '700', color: PawlyColors.primary, textAlign: 'center' },
  emergencyBlock: { gap: 10 },
  callBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: PawlyColors.lostBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  callBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  gpsBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: PawlyColors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  gpsBtnText: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.primary },
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: PawlyColors.surfaceMuted,
    padding: 14,
    borderRadius: 14,
  },
  privacyText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: PawlyColors.textSecondary },
});
