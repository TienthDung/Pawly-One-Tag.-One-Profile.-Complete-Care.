import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  Eye,
  MapPin,
  Nfc,
  QrCode,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SafetyTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    toggleLostMode,
    privacyRules,
    updatePrivacyRules,
    scanHistory,
  } = usePetStore();

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);
  const scopedIds = new Set(scopedPets.map((p) => p.id));

  const filteredScans = scanHistory.filter((s) => scopedIds.has(s.petId));

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <View>
          <Text style={styles.subtitle}>QR / NFC Protection</Text>
          <Text style={styles.title}>Tag & Safety</Text>
        </View>
        <SpringPressable
          style={styles.scanBtn}
          onPress={() => router.push('/safety/scan-qr')}
        >
          <QrCode size={15} color="#FFFFFF" />
          <Text style={styles.scanBtnText}>Scan QR</Text>
        </SpringPressable>
      </View>

      <PetContextBar />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <StaggerCard index={0} style={styles.quickRow}>
          <SpringPressable
            style={[styles.emergencyBtn, PawlyShadow.card]}
            onPress={() => router.push('/safety/bulk-lost')}
          >
            <AlertTriangle size={17} color={PawlyColors.lostText} />
            <Text style={styles.emergencyText}>Report Lost</Text>
          </SpringPressable>
          <SpringPressable
            style={[styles.previewBtn, PawlyShadow.card]}
            onPress={() => router.push('/safety/public-preview')}
          >
            <Eye size={17} color={PawlyColors.inkDark} />
            <Text style={styles.previewText}>Public Profile</Text>
          </SpringPressable>
        </StaggerCard>

        <StaggerCard index={1}>
          <Text style={styles.sectionTitle}>Smart Tag Fleet (1:1 Active)</Text>
          <View style={styles.stackGap}>
            {scopedPets.map((pet) => (
              <View
                key={pet.id}
                style={[
                  styles.tagCard,
                  PawlyShadow.card,
                  pet.lostMode && styles.tagCardLost,
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  accentColor={pet.accentColor}
                  size={48}
                  ringWidth={2}
                  lostMode={pet.lostMode}
                />
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={styles.tagNameRow}>
                    <Text style={styles.petName}>{pet.name}</Text>
                    <View style={styles.nfcChip}>
                      <Nfc size={11} color={PawlyColors.textSecondary} />
                      <Text style={styles.nfcText}>{pet.tagCode}</Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: pet.lostMode
                          ? PawlyColors.lostText
                          : PawlyColors.vetVerifiedText,
                      },
                    ]}
                  >
                    {pet.lostMode
                      ? 'LOST MODE ACTIVE — Emergency unlocked'
                      : 'Safe • Normal privacy active'}
                  </Text>
                </View>
                <Switch
                  value={pet.lostMode}
                  onValueChange={(val) => toggleLostMode(pet.id, val)}
                  trackColor={{
                    false: PawlyColors.border,
                    true: PawlyColors.lostBorder,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ))}
          </View>
        </StaggerCard>

        <StaggerCard index={2}>
          <Text style={styles.sectionTitle}>Privacy-by-Context Rules</Text>
          <View style={[styles.card, PawlyShadow.card]}>
            <View style={styles.ruleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ruleTitle}>Normal Mode: Show Phone</Text>
                <Text style={styles.ruleSub}>Keep off to hide owner phone during casual scans</Text>
              </View>
              <Switch
                value={privacyRules.showPhoneWhenNormal}
                onValueChange={(v) => updatePrivacyRules({ showPhoneWhenNormal: v })}
                trackColor={{ false: PawlyColors.border, true: PawlyColors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.ruleRow, styles.ruleDivider]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ruleTitle}>Lost Mode: Unlock Phone & GPS</Text>
                <Text style={styles.ruleSub}>
                  Instantly reveal emergency contact & request finder GPS
                </Text>
              </View>
              <Switch
                value={privacyRules.showPhoneWhenLost && privacyRules.showGpsWhenLost}
                onValueChange={(v) =>
                  updatePrivacyRules({ showPhoneWhenLost: v, showGpsWhenLost: v })
                }
                trackColor={{ false: PawlyColors.border, true: PawlyColors.lostBorder }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </StaggerCard>

        <StaggerCard index={3}>
          <Text style={styles.sectionTitle}>Recent Scans</Text>
          <View style={[styles.card, PawlyShadow.card]}>
            {filteredScans.map((scan, idx) => {
              const pet = activePets.find((p) => p.id === scan.petId);
              return (
                <View
                  key={scan.id}
                  style={[styles.scanRow, idx > 0 && styles.ruleDivider]}
                >
                  <View
                    style={[
                      styles.scanIcon,
                      {
                        backgroundColor:
                          scan.modeAtScan === 'lost'
                            ? PawlyColors.lostBg
                            : PawlyColors.surfaceMuted,
                      },
                    ]}
                  >
                    {scan.modeAtScan === 'lost' ? (
                      <ShieldAlert size={16} color={PawlyColors.lostText} />
                    ) : (
                      <ShieldCheck size={16} color={PawlyColors.vetVerifiedText} />
                    )}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.scanTitle}>
                      {pet?.name ?? 'Pet'} • {scan.tagCode}
                    </Text>
                    <View style={styles.locRow}>
                      <MapPin size={12} color={PawlyColors.textSecondary} />
                      <Text style={styles.scanSub}>{scan.locationLabel}</Text>
                    </View>
                  </View>
                  <Text style={styles.scanDate}>{scan.scannedAt.split(' ')[1]}</Text>
                </View>
              );
            })}
          </View>
        </StaggerCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: { fontSize: 12, fontWeight: '500', color: PawlyColors.textSecondary },
  title: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: PawlyColors.textPrimary,
  },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.inkDark,
  },
  scanBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  scroll: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 120 },
  quickRow: { flexDirection: 'row', gap: 10 },
  emergencyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1,
    borderColor: '#FAD4D6',
  },
  emergencyText: { fontSize: 13, fontWeight: '700', color: PawlyColors.lostText },
  previewBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  previewText: { fontSize: 13, fontWeight: '700', color: PawlyColors.inkDark },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
    marginBottom: 10,
  },
  stackGap: { gap: 10 },
  tagCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
  },
  tagCardLost: {
    backgroundColor: PawlyColors.lostBg,
    borderColor: PawlyColors.lostBorder,
  },
  tagNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  petName: { fontSize: 15.5, fontWeight: '700', color: PawlyColors.textPrimary },
  nfcChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surfaceMuted,
  },
  nfcText: { fontSize: 11, fontWeight: '600', color: PawlyColors.textSecondary },
  statusText: { fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
    gap: 12,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ruleDivider: { borderTopWidth: 1, borderTopColor: PawlyColors.border, paddingTop: 12 },
  ruleTitle: { fontSize: 14, fontWeight: '700', color: PawlyColors.textPrimary },
  ruleSub: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 2 },
  scanRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  scanIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanTitle: { fontSize: 14, fontWeight: '700', color: PawlyColors.textPrimary },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  scanSub: { fontSize: 12, color: PawlyColors.textSecondary },
  scanDate: { fontSize: 11.5, fontWeight: '600', color: PawlyColors.textMuted },
});
