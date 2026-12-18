import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  HeartPulse,
  Image as ImageIcon,
  Nfc,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Syringe,
  Trash2,
} from 'lucide-react-native';
import { DemoDogAvatar, DemoDogBreed } from '@/components/DemoDogAvatar';
import {
  PET_AVATAR_ICONS,
  PET_COLOR_PALETTE,
  PetAvatar,
  PetAvatarIconKey,
  PetBadgeIcon,
} from '@/components/PetAvatar';
import {
  FullScreenSlideOverlay,
  PushScreenSlide,
  SlideBackPressable,
} from '@/components/FullScreenSlide';
import { SlidingPillTabs, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type AvatarModeTab = 'icon' | 'photo' | 'preset';
type ConfirmMode = 'save' | 'discard' | null;

const PRESETS: { breed: DemoDogBreed; label: string }[] = [
  { breed: 'corgi', label: 'Corgi' },
  { breed: 'golden', label: 'Golden' },
  { breed: 'poodle', label: 'Poodle' },
];

function PetCoverMotif() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
        <Circle
          cx="336"
          cy="52"
          r="94"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
          fill="none"
        />
        <Circle
          cx="336"
          cy="52"
          r="134"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          fill="none"
        />
        <Circle cx="52" cy="88" r="2.8" fill="rgba(255,255,255,0.22)" />
        <Circle cx="60" cy="83" r="3" fill="rgba(255,255,255,0.22)" />
        <Circle cx="68" cy="85" r="2.8" fill="rgba(255,255,255,0.22)" />
        <Circle cx="73" cy="92" r="2.6" fill="rgba(255,255,255,0.22)" />
        <Ellipse cx="62" cy="100" rx="8.4" ry="6.2" fill="rgba(255,255,255,0.22)" />
        <Path
          d="M312 104c-4 0-7.2 3.1-7.2 6.5 0 2.2 1.6 3.7 3.8 3.7 1.3 0 2.2-.5 3.4-.5s2.1.5 3.4.5c2.2 0 3.8-1.5 3.8-3.7 0-3.4-3.2-6.5-7.2-6.5z"
          fill="rgba(255,255,255,0.18)"
        />
      </Svg>
    </View>
  );
}

export default function PetDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pets, careTasks, settings, updatePet, updatePetAvatar } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = palette.mode === 'dark';

  const pet =
    pets.find((p) => p.id === id) ?? pets.find((p) => !p.archived) ?? pets[0];

  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<ConfirmMode>(null);

  const [avatarTab, setAvatarTab] = useState<AvatarModeTab>('icon');
  const [draftName, setDraftName] = useState(pet?.name ?? '');
  const [draftSpecies, setDraftSpecies] = useState<'dog' | 'cat'>(pet?.species ?? 'dog');
  const [draftGender, setDraftGender] = useState<'male' | 'female'>(pet?.gender ?? 'male');
  const [draftBreed, setDraftBreed] = useState(pet?.breed ?? '');
  const [draftAge, setDraftAge] = useState(String(pet?.ageYears ?? '1'));
  const [draftWeight, setDraftWeight] = useState(String(pet?.weightKg ?? '1'));
  const [draftMicrochip, setDraftMicrochip] = useState(pet?.microchipId ?? '');
  const [draftAllergies, setDraftAllergies] = useState((pet?.allergies ?? []).join(', '));
  const [draftAccent, setDraftAccent] = useState(pet?.accentColor ?? PawlyColors.primary);
  const [draftAvatarUri, setDraftAvatarUri] = useState<string | undefined>(pet?.avatarUri);
  const [draftPreset, setDraftPreset] = useState<DemoDogBreed | undefined>(pet?.presetAvatar);
  const [draftIcon, setDraftIcon] = useState<PetAvatarIconKey | undefined>(pet?.avatarIcon);

  useEffect(() => {
    if (customizeOpen && pet) {
      setDraftName(pet.name);
      setDraftSpecies(pet.species);
      setDraftGender(pet.gender);
      setDraftBreed(pet.breed);
      setDraftAge(String(pet.ageYears));
      setDraftWeight(String(pet.weightKg));
      setDraftMicrochip(pet.microchipId ?? '');
      setDraftAllergies(pet.allergies.join(', '));
      setDraftAccent(pet.accentColor);
      setDraftAvatarUri(pet.avatarUri);
      setDraftPreset(pet.presetAvatar);
      setDraftIcon(pet.avatarIcon);
      setAvatarTab(
        pet.avatarUri ? 'photo' : pet.avatarIcon ? 'icon' : pet.presetAvatar ? 'preset' : 'icon'
      );
      setConfirmMode(null);
    }
  }, [customizeOpen, pet]);

  if (!pet) return null;

  const petTasks = careTasks.filter((t) => t.petIds.includes(pet.id));
  const formatWeight = (kg: number) =>
    settings.weightUnit === 'lb' ? `${(kg * 2.20462).toFixed(1)} lb` : `${kg} kg`;

  const parsedAllergies = draftAllergies
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const normalizedAge = Number(draftAge.replace(',', '.'));
  const normalizedWeight = Number(draftWeight.replace(',', '.'));

  const isDirty =
    draftName.trim() !== pet.name ||
    draftSpecies !== pet.species ||
    draftGender !== pet.gender ||
    draftBreed.trim() !== pet.breed ||
    (!Number.isNaN(normalizedAge) && draftAge.trim() !== '' && normalizedAge !== pet.ageYears) ||
    (!Number.isNaN(normalizedWeight) && draftWeight.trim() !== '' && normalizedWeight !== pet.weightKg) ||
    draftMicrochip.trim() !== (pet.microchipId ?? '') ||
    parsedAllergies.join('|') !== pet.allergies.join('|') ||
    draftAccent !== pet.accentColor ||
    draftAvatarUri !== pet.avatarUri ||
    draftPreset !== pet.presetAvatar ||
    draftIcon !== pet.avatarIcon;

  const commitSave = () => {
    const validAge =
      !Number.isNaN(normalizedAge) && normalizedAge > 0 ? normalizedAge : pet.ageYears;
    const validWeight =
      !Number.isNaN(normalizedWeight) && normalizedWeight > 0
        ? normalizedWeight
        : pet.weightKg;

    updatePet(pet.id, {
      name: draftName.trim() || pet.name,
      species: draftSpecies,
      gender: draftGender,
      breed: draftBreed.trim() || pet.breed,
      ageYears: validAge,
      weightKg: validWeight,
      microchipId: draftMicrochip.trim() || undefined,
      allergies: parsedAllergies,
      accentColor: draftAccent,
    });

    updatePetAvatar(pet.id, {
      avatarUri: draftAvatarUri,
      presetAvatar: draftPreset,
      avatarIcon: draftIcon,
    });
  };

  const handlePickPhoto = async (source: 'camera' | 'library') => {
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted && Platform.OS !== 'web') {
          Alert.alert('Camera Permission', 'Please allow camera access.');
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.75,
        });
        if (!res.canceled && res.assets[0]?.uri) {
          setDraftAvatarUri(res.assets[0].uri);
          setDraftIcon(undefined);
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted && Platform.OS !== 'web') {
          Alert.alert('Photo Library Permission', 'Please allow photo library access.');
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.75,
        });
        if (!res.canceled && res.assets[0]?.uri) {
          setDraftAvatarUri(res.assets[0].uri);
          setDraftIcon(undefined);
        }
      }
    } catch {
      Alert.alert('Unavailable', 'Choose Icon & Color or Preset instead.');
    }
  };

  const coverHeight = 200 + Math.max(insets.top, 14);
  const heroTone = pet.lostMode ? PawlyColors.lostBorder : pet.accentColor;

  const coverGradient = isDark
    ? ([heroTone, PawlyColors.primary500, '#271E1A', palette.background] as const)
    : ([heroTone, PawlyColors.primary300, PawlyColors.primary50, palette.background] as const);

  const bottomDissolve = isDark
    ? ([
        'rgba(14,14,17,0)',
        'rgba(14,14,17,0.28)',
        'rgba(14,14,17,0.72)',
        palette.background,
      ] as const)
    : ([
        'rgba(255,255,255,0)',
        'rgba(255,255,255,0.24)',
        'rgba(255,255,255,0.72)',
        palette.background,
      ] as const);

  const orbBlurStyle =
    Platform.OS === 'web'
      ? ({ WebkitFilter: 'blur(26px)', filter: 'blur(26px)' } as object)
      : undefined;
  const blurLayer1 =
    Platform.OS === 'web'
      ? ({ WebkitBackdropFilter: 'blur(3px)', backdropFilter: 'blur(3px)' } as object)
      : undefined;
  const blurLayer2 =
    Platform.OS === 'web'
      ? ({ WebkitBackdropFilter: 'blur(8px)', backdropFilter: 'blur(8px)' } as object)
      : undefined;

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Full-Bleed Colored Cover Header */}
          <View style={[styles.coverStage, { height: coverHeight }]}>
            <LinearGradient
              colors={coverGradient}
              locations={[0, 0.42, 0.78, 1]}
              start={{ x: 0.12, y: 0 }}
              end={{ x: 0.88, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.orbTopRight, orbBlurStyle]} pointerEvents="none" />
            <View style={[styles.orbBottomLeft, orbBlurStyle]} pointerEvents="none" />
            <PetCoverMotif />

            <View style={[styles.mistBand1, blurLayer1]} pointerEvents="none" />
            <View style={[styles.mistBand2, blurLayer2]} pointerEvents="none" />
            <LinearGradient
              colors={bottomDissolve}
              locations={[0, 0.3, 0.7, 1]}
              style={styles.coverBottomFade}
              pointerEvents="none"
            />

            {/* Floating Translucent Top Controls */}
            <View
              style={[
                styles.topBar,
                { paddingTop: Math.max(insets.top, 14) + 6 },
              ]}
            >
              <SlideBackPressable style={styles.floatingCircleBtn}>
                <ArrowLeft size={19} color="#FFFFFF" strokeWidth={2.2} />
              </SlideBackPressable>

              <View style={styles.topRightActions}>
                <SpringPressable
                  onPress={() => router.push('/safety/public-preview')}
                  style={styles.floatingCircleBtn}
                  accessibilityLabel="Preview Smart Tag QR profile"
                >
                  <QrCode size={18} color="#FFFFFF" strokeWidth={2.1} />
                </SpringPressable>

                <SpringPressable
                  onPress={() => setCustomizeOpen(true)}
                  style={styles.floatingCustomizeBtn}
                >
                  <SlidersHorizontal size={14} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.floatingCustomizeText}>Customize</Text>
                </SpringPressable>
              </View>
            </View>
          </View>

          {/* Identity Hero */}
          <View style={styles.bodyPad}>
            <StaggerCard index={0} style={styles.heroIdentityWrap}>
              <View style={styles.avatarRow}>
                <SpringPressable
                  onPress={() => setCustomizeOpen(true)}
                  style={[
                    styles.avatarShell,
                    PawlyShadow.floating,
                    { borderColor: palette.background, backgroundColor: palette.background },
                  ]}
                >
                  <PetAvatar
                    avatarUri={pet.avatarUri}
                    presetAvatar={pet.presetAvatar}
                    avatarIcon={pet.avatarIcon}
                    accentColor={pet.accentColor}
                    size={98}
                    ringWidth={3.5}
                    lostMode={pet.lostMode}
                  />
                </SpringPressable>

                <SpringPressable
                  onPress={() => setCustomizeOpen(true)}
                  style={[
                    styles.editPillBtn,
                    { backgroundColor: palette.primary50 },
                  ]}
                >
                  <SlidersHorizontal size={14} color={PawlyColors.primaryPressed} />
                  <Text style={styles.editPillText}>Customize</Text>
                </SpringPressable>
              </View>

              <View style={styles.nameStatusBlock}>
                <View style={styles.nameRow}>
                  <Text style={[styles.petName, { color: palette.textPrimary }]}>
                    {pet.name}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: pet.lostMode
                          ? palette.lostBg
                          : palette.vetVerifiedBg,
                      },
                    ]}
                  >
                    <ShieldCheck
                      size={13}
                      color={
                        pet.lostMode ? palette.lostText : palette.vetVerifiedText
                      }
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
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

                <Text style={[styles.petSub, { color: palette.textSecondary }]}>
                  {pet.breed} • {pet.species === 'dog' ? 'Dog' : 'Cat'} • {pet.tagCode}
                </Text>
              </View>
            </StaggerCard>

            {/* 3-Column Vital Stats */}
            <StaggerCard index={1}>
              <View
                style={[
                  styles.statsCard,
                  PawlyShadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                    {pet.gender === 'male' ? 'Male' : 'Female'}
                  </Text>
                  <Text style={[styles.statKey, { color: palette.textSecondary }]}>
                    Sex
                  </Text>
                </View>
                <View style={[styles.statDiv, { backgroundColor: palette.border }]} />
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                    {pet.ageYears} yrs
                  </Text>
                  <Text style={[styles.statKey, { color: palette.textSecondary }]}>
                    Age
                  </Text>
                </View>
                <View style={[styles.statDiv, { backgroundColor: palette.border }]} />
                <View style={styles.statCell}>
                  <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                    {formatWeight(pet.weightKg)}
                  </Text>
                  <Text style={[styles.statKey, { color: palette.textSecondary }]}>
                    Weight
                  </Text>
                </View>
              </View>
            </StaggerCard>

            {/* Quick Navigation Shortcuts */}
            <StaggerCard index={2} style={styles.quickActionRow}>
              <SpringPressable
                onPress={() =>
                  router.push({
                    pathname: '/health/pet/[petId]',
                    params: { petId: pet.id },
                  })
                }
                style={[
                  styles.quickActionCard,
                  PawlyShadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <HeartPulse size={18} color={PawlyColors.primaryPressed} />
                <Text style={[styles.quickActionTitle, { color: palette.textPrimary }]}>
                  Health Record
                </Text>
                <ChevronRight size={16} color={palette.textMuted} />
              </SpringPressable>

              <SpringPressable
                onPress={() => router.push('/(tabs)/safety')}
                style={[
                  styles.quickActionCard,
                  PawlyShadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Nfc size={18} color={PawlyColors.primaryPressed} />
                <Text style={[styles.quickActionTitle, { color: palette.textPrimary }]}>
                  Smart Tag
                </Text>
                <ChevronRight size={16} color={palette.textMuted} />
              </SpringPressable>
            </StaggerCard>

            {/* Medical & Identity Snapshot */}
            <StaggerCard index={3}>
              <View
                style={[
                  styles.detailCard,
                  PawlyShadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                  Identity & Medical
                </Text>

                <View style={styles.infoRow}>
                  <Syringe size={17} color={PawlyColors.primaryPressed} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: palette.textPrimary }]}>
                      {pet.nextVaccineName}
                    </Text>
                    <Text style={[styles.infoSub, { color: palette.textSecondary }]}>
                      Next due {pet.nextVaccineDate}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.infoRow,
                    styles.rowDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Cpu size={17} color={palette.textSecondary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: palette.textPrimary }]}>
                      Microchip ID
                    </Text>
                    <Text style={[styles.infoSub, { color: palette.textSecondary }]}>
                      {pet.microchipId ?? 'Not registered'}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.infoRow,
                    styles.rowDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  {pet.allergies.length > 0 ? (
                    <AlertCircle size={17} color={palette.lostText} />
                  ) : (
                    <CheckCircle2 size={17} color={palette.vetVerifiedText} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.infoLabel,
                        {
                          color:
                            pet.allergies.length > 0
                              ? palette.lostText
                              : palette.vetVerifiedText,
                        },
                      ]}
                    >
                      {pet.allergies.length > 0
                        ? `Allergy: ${pet.allergies.join(', ')}`
                        : 'No known allergies'}
                    </Text>
                  </View>
                </View>
              </View>
            </StaggerCard>

            {/* Daily Routines Coverage */}
            <StaggerCard index={4}>
              <View
                style={[
                  styles.detailCard,
                  PawlyShadow.card,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.routineHeaderRow}>
                  <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                    Daily Care ({petTasks.length})
                  </Text>
                  <SpringPressable onPress={() => router.push('/(tabs)/care')}>
                    <Text style={styles.viewAllLink}>Open Care</Text>
                  </SpringPressable>
                </View>

                <View style={styles.routineChips}>
                  {petTasks.map((task) => (
                    <View
                      key={task.id}
                      style={[
                        styles.routineChip,
                        {
                          backgroundColor: palette.surfaceMuted,
                          borderColor: palette.border,
                        },
                      ]}
                    >
                      <CalendarClock size={13} color={PawlyColors.primaryPressed} />
                      <Text style={[styles.routineChipText, { color: palette.textPrimary }]}>
                        {task.title} • {task.timeSlot}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </StaggerCard>
          </View>
        </ScrollView>

        {/* Full-Screen Customize Drawer (slides Right -> Left, with Icon/Palette + Info editing) */}
        <FullScreenSlideOverlay
          visible={customizeOpen}
          direction="right-to-left"
          title={`Customize ${pet.name}`}
          onBeforeClose={() => {
            if (!isDirty) return true;
            setConfirmMode('discard');
            return false;
          }}
          onClose={() => setCustomizeOpen(false)}
        >
          {({ close }) => (
            <View style={{ flex: 1 }}>
              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.editorContent}
                showsVerticalScrollIndicator={false}
              >
                {/* Live Avatar Preview Stage */}
                <View
                  style={[
                    styles.previewCard,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <PetAvatar
                    avatarUri={draftAvatarUri}
                    presetAvatar={draftPreset}
                    avatarIcon={draftIcon}
                    accentColor={draftAccent}
                    size={86}
                    ringWidth={3.5}
                    lostMode={pet.lostMode}
                  />
                  <Text style={[styles.previewTitle, { color: palette.textPrimary }]}>
                    {draftName.trim() || pet.name}
                  </Text>
                  <Text style={[styles.previewSub, { color: palette.textSecondary }]}>
                    {draftAvatarUri
                      ? 'Custom Photo'
                      : draftIcon
                      ? 'Custom Icon & Color'
                      : draftPreset
                      ? 'Pawly Preset Illustration'
                      : 'Default Badge'}
                  </Text>
                </View>

                {/* Avatar Customization Mode */}
                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Avatar & Badge Style
                  </Text>
                  <SlidingPillTabs
                    options={[
                      { key: 'icon', label: 'Icon & Color' },
                      { key: 'photo', label: 'Photo' },
                      { key: 'preset', label: 'Preset' },
                    ]}
                    value={avatarTab}
                    onChange={setAvatarTab}
                  />
                </View>

                {avatarTab === 'icon' && (
                  <View
                    style={[
                      styles.customPanel,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text style={[styles.subPanelLabel, { color: palette.textSecondary }]}>
                      Choose Icon (no photo upload needed)
                    </Text>
                    <View style={styles.iconGrid}>
                      {PET_AVATAR_ICONS.map((ic) => {
                        const active = !draftAvatarUri && draftIcon === ic.key;
                        return (
                          <SpringPressable
                            key={ic.key}
                            onPress={() => {
                              setDraftAvatarUri(undefined);
                              setDraftPreset(undefined);
                              setDraftIcon(ic.key);
                            }}
                            style={[
                              styles.iconBtn,
                              {
                                backgroundColor: active
                                  ? `${draftAccent}22`
                                  : palette.surfaceMuted,
                                borderColor: active ? draftAccent : palette.border,
                              },
                            ]}
                          >
                            <PetBadgeIcon
                              name={ic.key}
                              size={20}
                              color={active ? draftAccent : palette.textPrimary}
                            />
                            <Text
                              style={[
                                styles.iconBtnLabel,
                                {
                                  color: active ? draftAccent : palette.textSecondary,
                                },
                              ]}
                            >
                              {ic.label}
                            </Text>
                          </SpringPressable>
                        );
                      })}
                    </View>

                    <Text style={[styles.subPanelLabel, { color: palette.textSecondary }]}>
                      Theme Color Palette
                    </Text>
                    <View style={styles.paletteRow}>
                      {PET_COLOR_PALETTE.map((color) => {
                        const active = draftAccent === color;
                        return (
                          <Pressable
                            key={color}
                            onPress={() => setDraftAccent(color)}
                            style={[
                              styles.colorSwatch,
                              { backgroundColor: color },
                              active && {
                                borderWidth: 3,
                                borderColor: palette.textPrimary,
                              },
                            ]}
                          >
                            {active && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                {avatarTab === 'photo' && (
                  <View
                    style={[
                      styles.customPanel,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <View style={styles.photoBtnRow}>
                      <SpringPressable
                        onPress={() => handlePickPhoto('camera')}
                        style={[
                          styles.photoActionBtn,
                          {
                            backgroundColor: palette.surfaceMuted,
                            borderColor: palette.border,
                          },
                        ]}
                      >
                        <Camera size={17} color={palette.textPrimary} />
                        <Text style={[styles.photoActionText, { color: palette.textPrimary }]}>
                          Camera
                        </Text>
                      </SpringPressable>

                      <SpringPressable
                        onPress={() => handlePickPhoto('library')}
                        style={[
                          styles.photoActionBtn,
                          {
                            backgroundColor: palette.surfaceMuted,
                            borderColor: palette.border,
                          },
                        ]}
                      >
                        <ImageIcon size={17} color={palette.textPrimary} />
                        <Text style={[styles.photoActionText, { color: palette.textPrimary }]}>
                          Library
                        </Text>
                      </SpringPressable>
                    </View>

                    {draftAvatarUri && (
                      <SpringPressable
                        onPress={() => {
                          setDraftAvatarUri(undefined);
                          setDraftIcon(draftIcon ?? 'paw');
                          setAvatarTab('icon');
                        }}
                        style={styles.removePhotoLink}
                      >
                        <Trash2 size={14} color={palette.lostText} />
                        <Text style={[styles.removePhotoText, { color: palette.lostText }]}>
                          Remove photo & use Icon
                        </Text>
                      </SpringPressable>
                    )}
                  </View>
                )}

                {avatarTab === 'preset' && (
                  <View
                    style={[
                      styles.customPanel,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <View style={styles.presetRow}>
                      {PRESETS.map((item) => {
                        const active =
                          !draftAvatarUri && !draftIcon && draftPreset === item.breed;
                        return (
                          <SpringPressable
                            key={item.breed}
                            onPress={() => {
                              setDraftAvatarUri(undefined);
                              setDraftIcon(undefined);
                              setDraftPreset(item.breed);
                            }}
                            style={[
                              styles.presetCard,
                              {
                                backgroundColor: palette.surfaceMuted,
                                borderColor: active ? draftAccent : palette.border,
                              },
                            ]}
                          >
                            <DemoDogAvatar breed={item.breed} size={56} />
                            <Text style={[styles.presetLabel, { color: palette.textPrimary }]}>
                              {item.label}
                            </Text>
                          </SpringPressable>
                        );
                      })}
                    </View>

                    <Text style={[styles.subPanelLabel, { color: palette.textSecondary }]}>
                      Ring Color Palette
                    </Text>
                    <View style={styles.paletteRow}>
                      {PET_COLOR_PALETTE.map((color) => {
                        const active = draftAccent === color;
                        return (
                          <Pressable
                            key={color}
                            onPress={() => setDraftAccent(color)}
                            style={[
                              styles.colorSwatch,
                              { backgroundColor: color },
                              active && {
                                borderWidth: 3,
                                borderColor: palette.textPrimary,
                              },
                            ]}
                          >
                            {active && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Pet Profile Fields */}
                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Pet Name
                  </Text>
                  <TextInput
                    value={draftName}
                    onChangeText={setDraftName}
                    placeholder="Pet name"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.twoCol}>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Species
                    </Text>
                    <SlidingPillTabs
                      options={[
                        { key: 'dog', label: 'Dog' },
                        { key: 'cat', label: 'Cat' },
                      ]}
                      value={draftSpecies}
                      onChange={setDraftSpecies}
                    />
                  </View>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Sex
                    </Text>
                    <SlidingPillTabs
                      options={[
                        { key: 'male', label: 'Male' },
                        { key: 'female', label: 'Female' },
                      ]}
                      value={draftGender}
                      onChange={setDraftGender}
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Breed
                  </Text>
                  <TextInput
                    value={draftBreed}
                    onChangeText={setDraftBreed}
                    placeholder="Breed"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.twoCol}>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Age (years)
                    </Text>
                    <TextInput
                      value={draftAge}
                      onChangeText={setDraftAge}
                      keyboardType="decimal-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                          color: palette.textPrimary,
                        },
                      ]}
                    />
                  </View>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Weight (kg)
                    </Text>
                    <TextInput
                      value={draftWeight}
                      onChangeText={setDraftWeight}
                      keyboardType="decimal-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                          color: palette.textPrimary,
                        },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Microchip ID
                  </Text>
                  <TextInput
                    value={draftMicrochip}
                    onChangeText={setDraftMicrochip}
                    placeholder="15-digit microchip number"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                    Allergies (comma separated)
                  </Text>
                  <TextInput
                    value={draftAllergies}
                    onChangeText={setDraftAllergies}
                    placeholder="Leave empty if none"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                        color: palette.textPrimary,
                      },
                    ]}
                  />
                </View>

                <SpringPressable
                  onPress={() => {
                    if (isDirty) {
                      setConfirmMode('save');
                    } else {
                      close();
                    }
                  }}
                  style={[styles.saveBtn, PawlyShadow.floating]}
                >
                  <Text style={styles.saveBtnText}>Save Customization</Text>
                </SpringPressable>
              </ScrollView>

              {/* Save / Unsaved Warning Confirmation Overlay */}
              {confirmMode && (
                <View style={styles.warnBackdrop}>
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => setConfirmMode(null)}
                  />
                  <View
                    style={[
                      styles.warnCard,
                      PawlyShadow.floating,
                      { backgroundColor: palette.surface },
                    ]}
                  >
                    <View
                      style={[
                        styles.warnIconBadge,
                        {
                          backgroundColor:
                            confirmMode === 'discard'
                              ? palette.lostBg
                              : palette.primary50,
                        },
                      ]}
                    >
                      <AlertTriangle
                        size={24}
                        color={
                          confirmMode === 'discard'
                            ? palette.lostText
                            : PawlyColors.primaryPressed
                        }
                      />
                    </View>

                    <Text style={[styles.warnTitle, { color: palette.textPrimary }]}>
                      {confirmMode === 'save'
                        ? 'Save pet changes?'
                        : 'Discard unsaved changes?'}
                    </Text>

                    <Text style={[styles.warnBody, { color: palette.textSecondary }]}>
                      {confirmMode === 'save'
                        ? `Update ${pet.name}'s profile, badge style, and details across Pawly.`
                        : 'You modified pet settings. Save before closing or discard your edits.'}
                    </Text>

                    {confirmMode === 'save' ? (
                      <View style={styles.warnActions}>
                        <SpringPressable
                          onPress={() => setConfirmMode(null)}
                          style={[
                            styles.warnSecondaryBtn,
                            { backgroundColor: palette.surfaceMuted },
                          ]}
                        >
                          <Text
                            style={[styles.warnSecondaryText, { color: palette.textPrimary }]}
                          >
                            Cancel
                          </Text>
                        </SpringPressable>

                        <SpringPressable
                          onPress={() => {
                            commitSave();
                            setConfirmMode(null);
                            close();
                          }}
                          style={styles.warnPrimaryBtn}
                        >
                          <Text style={styles.warnPrimaryText}>Confirm Save</Text>
                        </SpringPressable>
                      </View>
                    ) : (
                      <View style={styles.warnStackActions}>
                        <SpringPressable
                          onPress={() => {
                            commitSave();
                            setConfirmMode(null);
                            close();
                          }}
                          style={styles.warnPrimaryFullBtn}
                        >
                          <Text style={styles.warnPrimaryText}>Save & Close</Text>
                        </SpringPressable>

                        <SpringPressable
                          onPress={() => {
                            setConfirmMode(null);
                            close();
                          }}
                          style={[
                            styles.warnSecondaryBtn,
                            { backgroundColor: palette.lostBg },
                          ]}
                        >
                          <Text
                            style={[styles.warnDiscardText, { color: palette.lostText }]}
                          >
                            Discard Changes
                          </Text>
                        </SpringPressable>

                        <SpringPressable
                          onPress={() => setConfirmMode(null)}
                          style={[
                            styles.warnSecondaryBtn,
                            { backgroundColor: palette.surfaceMuted },
                          ]}
                        >
                          <Text
                            style={[styles.warnSecondaryText, { color: palette.textPrimary }]}
                          >
                            Keep Editing
                          </Text>
                        </SpringPressable>
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>
          )}
        </FullScreenSlideOverlay>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 46 },
  coverStage: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  orbTopRight: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(255,255,255,0.24)',
    top: -60,
    right: -40,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.2)',
    bottom: 18,
    left: -36,
  },
  mistBand1: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 12,
    height: 92,
  },
  mistBand2: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 12,
    height: 52,
  },
  coverBottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -2,
    height: 112,
  },
  topBar: {
    paddingHorizontal: PawlySpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  floatingCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(30, 29, 32, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingCustomizeBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: 'rgba(30, 29, 32, 0.26)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  floatingCustomizeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bodyPad: {
    paddingHorizontal: PawlySpacing.lg,
    gap: PawlySpacing.md,
    marginTop: -54,
  },
  heroIdentityWrap: {
    gap: 12,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  avatarShell: {
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: PawlyRadius.pill,
    marginBottom: 4,
  },
  editPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  nameStatusBlock: {
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  petName: {
    fontSize: 25,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
  },
  statusBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  petSub: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  statsCard: {
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  statKey: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  statDiv: {
    width: 1,
    height: 28,
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
  },
  quickActionTitle: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
  },
  detailCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: PawlySpacing.lg,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowDivider: {
    borderTopWidth: 1,
    paddingTop: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoSub: {
    fontSize: 12,
    marginTop: 2,
  },
  routineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewAllLink: {
    fontSize: 13,
    fontWeight: '600',
    color: PawlyColors.primaryPressed,
  },
  routineChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  routineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  routineChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  editorContent: {
    padding: PawlySpacing.lg,
    gap: 14,
    paddingBottom: 46,
  },
  previewCard: {
    borderRadius: 22,
    borderWidth: 1,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 6,
  },
  previewTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 4,
  },
  previewSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  customPanel: {
    borderRadius: 20,
    borderWidth: 1,
    padding: PawlySpacing.md,
    gap: 12,
  },
  subPanelLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconBtn: {
    width: '23%',
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconBtnLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  photoActionBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoActionText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  removePhotoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  removePhotoText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 10,
  },
  presetCard: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  field: {
    gap: 6,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  saveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveBtnText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  warnBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 29, 32, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.xl,
  },
  warnCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 26,
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 12,
  },
  warnIconBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  warnBody: {
    fontSize: 13.5,
    lineHeight: 19.5,
    textAlign: 'center',
  },
  warnActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  warnStackActions: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  warnPrimaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnPrimaryFullBtn: {
    width: '100%',
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  warnSecondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  warnDiscardText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
