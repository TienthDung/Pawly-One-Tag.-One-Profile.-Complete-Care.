import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  BellRing,
  ChevronRight,
  MapPin,
  Nfc,
  ShieldCheck,
  Volume2,
} from 'lucide-react-native';
import { PetContextBar } from '@/components/PetContextBar';
import { PetAvatar } from '@/components/PetAvatar';
import { PawlySwitch } from '@/components/PawlySwitch';
import { SmartTagSheet, playSmartTagChime } from '@/components/SmartTagSheet';
import { PetLocationMap, getFakePetTelemetry } from '@/components/PetLocationMap';
import { LostPinModal, LostPinOverlay } from '@/components/LostPinModal';
import { DirectionalTabScene, FullScreenSlideOverlay } from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function SafetyTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    pets,
    selectedPetId,
    toggleLostMode,
    privacyRules,
    updatePrivacyRules,
    settings,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const activePets = pets.filter((p) => !p.archived);
  const scopedPets =
    selectedPetId === 'all'
      ? activePets
      : activePets.filter((p) => p.id === selectedPetId);

  const [selectedTagPetId, setSelectedTagPetId] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapFocusPetId, setMapFocusPetId] = useState<string>(
    scopedPets[0]?.id ?? activePets[0]?.id ?? 'pet-bo'
  );
  const [ringingMapPetId, setRingingMapPetId] = useState<string | null>(null);
  const [directPinPetId, setDirectPinPetId] = useState<string | null>(null);
  const [mapPinPetId, setMapPinPetId] = useState<string | null>(null);

  const ringLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ringTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopMapRing = () => {
    if (ringLoopRef.current) clearInterval(ringLoopRef.current);
    if (ringTimeoutRef.current) clearTimeout(ringTimeoutRef.current);
    ringLoopRef.current = null;
    ringTimeoutRef.current = null;
    setRingingMapPetId(null);
  };

  useEffect(() => {
    if (!mapOpen) {
      stopMapRing();
      setMapPinPetId(null);
    }
    return () => stopMapRing();
  }, [mapOpen]);

  useEffect(() => {
    if (scopedPets.length > 0 && !scopedPets.some((p) => p.id === mapFocusPetId)) {
      setMapFocusPetId(scopedPets[0].id);
    }
  }, [scopedPets, mapFocusPetId]);

  const selectedTagPet =
    activePets.find((p) => p.id === selectedTagPetId) ?? null;
  const directPinPet =
    activePets.find((p) => p.id === directPinPetId) ?? null;
  const mapPinPet =
    activePets.find((p) => p.id === mapPinPetId) ?? null;

  const handleOpenPetMap = () => {
    const focusId = scopedPets[0]?.id ?? activePets[0]?.id ?? 'pet-bo';
    router.push({
      pathname: '/safety/pet-map',
      params: { petId: focusId },
    });
  };

  const handleReportLostPress = () => {
    if (selectedPetId !== 'all' && scopedPets.length === 1) {
      const target = scopedPets[0];
      if (!target.lostMode) {
        setDirectPinPetId(target.id);
        return;
      }
      router.push({
        pathname: '/safety/bulk-lost',
        params: { petId: target.id },
      });
      return;
    }
    router.push('/safety/bulk-lost');
  };

  const handleToggleMapRing = (petId: string) => {
    if (ringingMapPetId === petId) {
      stopMapRing();
      return;
    }
    stopMapRing();
    setMapFocusPetId(petId);
    setRingingMapPetId(petId);
    playSmartTagChime();
    ringLoopRef.current = setInterval(() => {
      playSmartTagChime();
    }, 1350);
    ringTimeoutRef.current = setTimeout(() => {
      stopMapRing();
    }, 4500);
  };

  return (
    <DirectionalTabScene tabKey="safety">
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <PawlyAmbientBackground />
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            Tag & Safety
          </Text>
        </View>

        <PetContextBar />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Red Report Lost + Live Pet Map Action Row */}
          <StaggerCard index={0} style={styles.quickRow}>
            <SpringPressable
              style={[styles.reportLostBtn, PawlyShadow.card]}
              onPress={handleReportLostPress}
            >
              <AlertTriangle size={17} color="#FFFFFF" />
              <Text style={styles.reportLostText}>Report Lost</Text>
            </SpringPressable>

            <SpringPressable
              style={{ flex: 1 }}
              scaleTo={0.95}
              onPress={handleOpenPetMap}
            >
              <GlassSurface
                variant="pill"
                borderRadius={23}
                contentStyle={styles.mapBtnInner}
              >
                <MapPin size={17} color={palette.inkDark} />
                <Text style={[styles.mapBtnText, { color: palette.inkDark }]}>
                  Pet Map
                </Text>
              </GlassSurface>
            </SpringPressable>
          </StaggerCard>

          {/* Smart Tags List (tap card for fake Map API + Ring Tag + Lost/Safe) */}
          <StaggerCard index={1}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Smart Tags
            </Text>
            <View style={styles.stackGap}>
              {scopedPets.map((pet) => (
                <SpringPressable
                  key={pet.id}
                  onPress={() =>
                    router.push({
                      pathname: '/safety/pet-map',
                      params: { petId: pet.id },
                    })
                  }
                  scaleTo={0.97}
                >
                  {pet.lostMode ? (
                    <View
                      style={[
                        styles.tagCard,
                        PawlyShadow.card,
                        {
                          backgroundColor: palette.lostBg,
                          borderColor: PawlyColors.lostBorder,
                          borderWidth: 1,
                        },
                      ]}
                    >
                      <PetAvatar
                        avatarUri={pet.avatarUri}
                        presetAvatar={pet.presetAvatar}
                        avatarIcon={pet.avatarIcon}
                        accentColor={pet.accentColor}
                        size={48}
                        ringWidth={2}
                        lostMode={pet.lostMode}
                      />
                      <View style={{ flex: 1, gap: 3 }}>
                        <View style={styles.tagNameRow}>
                          <Text style={[styles.petName, { color: palette.textPrimary }]}>
                            {pet.name}
                          </Text>
                          <View style={styles.nfcChip}>
                            <Nfc size={11} color={palette.textSecondary} />
                            <Text style={[styles.nfcText, { color: palette.textSecondary }]}>
                              {pet.tagCode}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.statusText, { color: palette.lostText }]}>
                          Lost
                        </Text>
                      </View>
                      <ChevronRight size={18} color={palette.textMuted} />
                    </View>
                  ) : (
                    <GlassSurface
                      variant="card"
                      borderRadius={PawlyRadius.card}
                      contentStyle={styles.tagCardGlass}
                    >
                      <PetAvatar
                        avatarUri={pet.avatarUri}
                        presetAvatar={pet.presetAvatar}
                        avatarIcon={pet.avatarIcon}
                        accentColor={pet.accentColor}
                        size={48}
                        ringWidth={2}
                        lostMode={false}
                      />
                      <View style={{ flex: 1, gap: 3 }}>
                        <View style={styles.tagNameRow}>
                          <Text style={[styles.petName, { color: palette.textPrimary }]}>
                            {pet.name}
                          </Text>
                          <View style={styles.nfcChip}>
                            <Nfc size={11} color={palette.textSecondary} />
                            <Text style={[styles.nfcText, { color: palette.textSecondary }]}>
                              {pet.tagCode}
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={[styles.statusText, { color: palette.vetVerifiedText }]}
                        >
                          Safe
                        </Text>
                      </View>
                      <ChevronRight size={18} color={palette.textMuted} />
                    </GlassSurface>
                  )}
                </SpringPressable>
              ))}
            </View>
          </StaggerCard>

          {/* Features */}
          <StaggerCard index={2}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Features
            </Text>
            <GlassSurface
              variant="card"
              borderRadius={PawlyRadius.card}
              contentStyle={styles.cardGlass}
            >
              <View style={styles.ruleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.ruleTitle, { color: palette.textPrimary }]}>
                    Normal Mode: Show Phone
                  </Text>
                  <Text style={[styles.ruleSub, { color: palette.textSecondary }]}>
                    Keep off to hide owner phone during casual scans
                  </Text>
                </View>
                <PawlySwitch
                  value={privacyRules.showPhoneWhenNormal}
                  onValueChange={(v) =>
                    updatePrivacyRules({ showPhoneWhenNormal: v })
                  }
                  accessibilityLabel="Normal Mode Show Phone"
                />
              </View>

              <View
                style={[
                  styles.ruleRow,
                  styles.ruleDivider,
                  { borderTopColor: palette.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.ruleTitle, { color: palette.textPrimary }]}>
                    Lost Mode: Unlock Phone & GPS
                  </Text>
                  <Text style={[styles.ruleSub, { color: palette.textSecondary }]}>
                    Instantly reveal emergency contact & request finder GPS
                  </Text>
                </View>
                <PawlySwitch
                  value={
                    privacyRules.showPhoneWhenLost && privacyRules.showGpsWhenLost
                  }
                  onValueChange={(v) =>
                    updatePrivacyRules({ showPhoneWhenLost: v, showGpsWhenLost: v })
                  }
                  activeColor={PawlyColors.lostBorder}
                  accessibilityLabel="Lost Mode Unlock Phone and GPS"
                />
              </View>
            </GlassSurface>
          </StaggerCard>
        </ScrollView>

        {/* Tag Detail Drawer: Fake Map API + Ring Chime + Report Lost / Mark as Safe */}
        <SmartTagSheet
          pet={selectedTagPet}
          onClose={() => setSelectedTagPetId(null)}
        />

        {/* Direct PIN Confirmation when Reporting Single Scoped Pet Lost */}
        <LostPinModal
          visible={Boolean(directPinPet)}
          targetLabel={directPinPet?.name}
          onCancel={() => setDirectPinPetId(null)}
          onConfirmSuccess={() => {
            if (directPinPet) {
              toggleLostMode(directPinPet.id, true);
            }
            setDirectPinPetId(null);
          }}
        />

        {/* Full-Screen Live Map showing All Pet Locations */}
        <FullScreenSlideOverlay
          visible={mapOpen}
          onClose={() => setMapOpen(false)}
          title="Pet Live Map"
          direction="right-to-left"
        >
          <View style={{ flex: 1 }}>
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.mapModalContent}
              showsVerticalScrollIndicator={false}
            >
              <PetLocationMap
                pets={scopedPets}
                focusedPetId={mapFocusPetId}
                onSelectPet={setMapFocusPetId}
                ringingPetId={ringingMapPetId}
                height={275}
              />

              <View style={styles.mapPetList}>
                {scopedPets.map((pet, idx) => {
                  const telemetry = getFakePetTelemetry(pet, idx);
                  const focused = pet.id === mapFocusPetId;
                  const ringing = ringingMapPetId === pet.id;
                  return (
                    <View
                      key={pet.id}
                      style={[
                        styles.mapPetCard,
                        PawlyShadow.card,
                        {
                          backgroundColor: pet.lostMode
                            ? palette.lostBg
                            : palette.surface,
                          borderColor: focused
                            ? PawlyColors.primaryPressed
                            : pet.lostMode
                            ? PawlyColors.lostBorder
                            : palette.border,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => setMapFocusPetId(pet.id)}
                        style={styles.mapPetInfoBtn}
                      >
                        <PetAvatar
                          avatarUri={pet.avatarUri}
                          presetAvatar={pet.presetAvatar}
                          avatarIcon={pet.avatarIcon}
                          accentColor={pet.accentColor}
                          size={42}
                          ringWidth={2}
                          lostMode={pet.lostMode}
                        />
                        <View style={{ flex: 1, gap: 2 }}>
                          <View style={styles.tagNameRow}>
                            <Text style={[styles.petName, { color: palette.textPrimary }]}>
                              {pet.name}
                            </Text>
                            <Text
                              style={[
                                styles.mapStatusTag,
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
                          <Text
                            style={[styles.mapPetSub, { color: palette.textSecondary }]}
                            numberOfLines={1}
                          >
                            {telemetry.areaLabel} • {telemetry.distanceLabel}
                          </Text>
                        </View>
                      </Pressable>

                      <View style={styles.mapPetActions}>
                        <SpringPressable
                          onPress={() => handleToggleMapRing(pet.id)}
                          style={[
                            styles.mapMiniRingBtn,
                            {
                              backgroundColor: ringing
                                ? PawlyColors.primary
                                : palette.surfaceMuted,
                            },
                          ]}
                        >
                          {ringing ? (
                            <Volume2 size={15} color="#FFFFFF" />
                          ) : (
                            <BellRing size={15} color={palette.textPrimary} />
                          )}
                        </SpringPressable>

                        {pet.lostMode ? (
                          <SpringPressable
                            onPress={() => toggleLostMode(pet.id, false)}
                            style={[
                              styles.mapSafePillBtn,
                              { backgroundColor: palette.vetVerifiedBg },
                            ]}
                          >
                            <ShieldCheck size={14} color={palette.vetVerifiedText} />
                            <Text
                              style={[
                                styles.mapSafePillText,
                                { color: palette.vetVerifiedText },
                              ]}
                            >
                              Safe
                            </Text>
                          </SpringPressable>
                        ) : (
                          <SpringPressable
                            onPress={() => setMapPinPetId(pet.id)}
                            style={styles.mapLostPillBtn}
                          >
                            <Text style={styles.mapLostPillText}>Report Lost</Text>
                          </SpringPressable>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            <LostPinOverlay
              visible={Boolean(mapPinPet)}
              targetLabel={mapPinPet?.name}
              onCancel={() => setMapPinPetId(null)}
              onConfirmSuccess={() => {
                if (mapPinPet) {
                  toggleLostMode(mapPinPet.id, true);
                  setMapFocusPetId(mapPinPet.id);
                }
                setMapPinPetId(null);
              }}
            />
          </View>
        </FullScreenSlideOverlay>
      </View>
    </DirectionalTabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  scroll: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 120 },
  quickRow: { flexDirection: 'row', gap: 10 },
  reportLostBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.lostBorder,
  },
  reportLostText: { fontSize: 13.5, fontWeight: '700', color: '#FFFFFF' },
  mapBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
  },
  mapBtnText: { fontSize: 13.5, fontWeight: '700' },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  stackGap: { gap: 10 },
  tagCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: PawlyRadius.card,
    padding: PawlySpacing.md,
  },
  tagCardGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.md,
  },
  tagNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  petName: { fontSize: 15.5, fontWeight: '700' },
  nfcChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  nfcText: { fontSize: 11, fontWeight: '600' },
  statusText: { fontSize: 12, fontWeight: '600' },
  cardGlass: {
    padding: PawlySpacing.md,
    gap: 12,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ruleDivider: { borderTopWidth: 1, paddingTop: 12 },
  ruleTitle: { fontSize: 14, fontWeight: '700' },
  ruleSub: { fontSize: 12, marginTop: 2 },
  mapModalContent: {
    padding: PawlySpacing.lg,
    gap: PawlySpacing.lg,
    paddingBottom: 42,
  },
  mapPetList: {
    gap: 10,
  },
  mapPetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: PawlyRadius.card,
    borderWidth: 1.5,
    padding: PawlySpacing.md,
  },
  mapPetInfoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mapStatusTag: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  mapPetSub: {
    fontSize: 12,
  },
  mapPetActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mapMiniRingBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapLostPillBtn: {
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 17,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapLostPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mapSafePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 17,
  },
  mapSafePillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
