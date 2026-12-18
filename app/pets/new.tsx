import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  Barcode,
  Camera,
  Check,
  CheckCircle2,
  Image as ImageIcon,
  QrCode,
  ScanLine,
  Trash2,
  X,
} from 'lucide-react-native';
import { TopSheetSlide } from '@/components/TopSheetSlide';
import { router } from 'expo-router';
import { DemoDogAvatar, DemoDogBreed } from '@/components/DemoDogAvatar';
import {
  PET_AVATAR_ICONS,
  PET_COLOR_PALETTE,
  PetAvatar,
  PetAvatarIconKey,
  PetBadgeIcon,
} from '@/components/PetAvatar';
import { PawlySelect, PawlySelectOption } from '@/components/PawlySelect';
import { SlidingPillTabs, SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

type AvatarModeTab = 'icon' | 'photo' | 'preset';
type OpenDropdownKey = 'species' | 'breed' | 'allergy' | 'vaccine' | null;

const SPECIES_OPTIONS: PawlySelectOption<'dog' | 'cat'>[] = [
  { key: 'dog', label: 'Dog' },
  { key: 'cat', label: 'Cat' },
];

const DOG_BREEDS: PawlySelectOption<string>[] = [
  { key: 'Shiba Inu', label: 'Shiba Inu' },
  { key: 'Welsh Corgi', label: 'Welsh Corgi' },
  { key: 'Golden Retriever', label: 'Golden Retriever' },
  { key: 'Toy Poodle', label: 'Toy Poodle' },
  { key: 'French Bulldog', label: 'French Bulldog' },
  { key: 'Mixed Breed', label: 'Mixed Breed' },
  { key: 'custom', label: 'Other (Custom)...' },
];

const CAT_BREEDS: PawlySelectOption<string>[] = [
  { key: 'British Shorthair', label: 'British Shorthair' },
  { key: 'Scottish Fold', label: 'Scottish Fold' },
  { key: 'Ragdoll', label: 'Ragdoll' },
  { key: 'Munchkin', label: 'Munchkin' },
  { key: 'Siamese', label: 'Siamese' },
  { key: 'Domestic Shorthair', label: 'Domestic Shorthair' },
  { key: 'custom', label: 'Other (Custom)...' },
];

const ALLERGY_OPTIONS: PawlySelectOption<string>[] = [
  { key: 'none', label: 'No known allergies' },
  { key: 'Chicken protein', label: 'Chicken protein' },
  { key: 'Dairy', label: 'Dairy' },
  { key: 'Seafood', label: 'Seafood' },
  { key: 'Grain & Wheat', label: 'Grain & Wheat' },
  { key: 'custom', label: 'Other (Custom)...' },
];

const VACCINE_OPTIONS: PawlySelectOption<string>[] = [
  { key: 'Annual Booster', label: 'Annual Booster' },
  { key: 'Rabies Booster', label: 'Rabies Booster' },
  { key: '5-in-1 DHPPi', label: '5-in-1 DHPPi' },
  { key: 'Kennel Cough', label: 'Kennel Cough' },
  { key: 'FVRCP Core', label: 'FVRCP Core (Cat)' },
];

const PRESETS: { breed: DemoDogBreed; label: string }[] = [
  { breed: 'corgi', label: 'Corgi' },
  { breed: 'golden', label: 'Golden' },
  { breed: 'poodle', label: 'Poodle' },
];

function NewPetForm() {
  const { tagCode: initialTagParam } = useLocalSearchParams<{ tagCode?: string }>();
  const { settings, addPet } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'dog' | 'cat'>('dog');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [breedOption, setBreedOption] = useState<string>('Shiba Inu');
  const [customBreed, setCustomBreed] = useState('');
  const [age, setAge] = useState('1');
  const [weight, setWeight] = useState('8.2');
  const [microchipId, setMicrochipId] = useState('');

  const [allergyOption, setAllergyOption] = useState<string>('none');
  const [customAllergy, setCustomAllergy] = useState('');
  const [nextVaccineName, setNextVaccineName] = useState<string>('Annual Booster');
  const [nextVaccineDate, setNextVaccineDate] = useState('2027-02-15');

  const [tagCode, setTagCode] = useState(
    typeof initialTagParam === 'string' ? initialTagParam : ''
  );
  const [scannerOpen, setScannerOpen] = useState(false);

  const [avatarTab, setAvatarTab] = useState<AvatarModeTab>('icon');
  const [accentColor, setAccentColor] = useState<string>(PET_COLOR_PALETTE[0]);
  const [avatarUri, setAvatarUri] = useState<string | undefined>();
  const [presetAvatar, setPresetAvatar] = useState<DemoDogBreed | undefined>(undefined);
  const [avatarIcon, setAvatarIcon] = useState<PetAvatarIconKey | undefined>('dog');

  const [openDropdown, setOpenDropdown] = useState<OpenDropdownKey>(null);

  const beamY = useSharedValue(-64);

  useEffect(() => {
    if (!scannerOpen) {
      beamY.value = -64;
      return;
    }
    beamY.value = withRepeat(
      withSequence(
        withTiming(64, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(-64, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [scannerOpen, beamY]);

  const beamStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: beamY.value }],
  }));

  const breedOptions = species === 'cat' ? CAT_BREEDS : DOG_BREEDS;

  const handleSpeciesChange = (nextSpecies: 'dog' | 'cat') => {
    setSpecies(nextSpecies);
    if (nextSpecies === 'cat') {
      setBreedOption('British Shorthair');
      if (avatarIcon === 'dog') setAvatarIcon('cat');
      if (nextVaccineName === '5-in-1 DHPPi') setNextVaccineName('FVRCP Core');
    } else {
      setBreedOption('Shiba Inu');
      if (avatarIcon === 'cat') setAvatarIcon('dog');
      if (nextVaccineName === 'FVRCP Core') setNextVaccineName('Annual Booster');
    }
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
          setAvatarUri(res.assets[0].uri);
          setAvatarIcon(undefined);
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
          setAvatarUri(res.assets[0].uri);
          setAvatarIcon(undefined);
        }
      }
    } catch {
      Alert.alert('Unavailable', 'Choose Icon & Color or Preset instead.');
    }
  };

  const handleSimulateTagScan = (presetCode?: string) => {
    const code =
      presetCode ??
      `PW-${(name.trim().slice(0, 3) || 'TAG').toUpperCase()}-${Math.floor(
        1000 + Math.random() * 8999
      )}`;
    setTagCode(code);
    setScannerOpen(false);
  };

  const handleCreate = () => {
    const petName = name.trim() || (species === 'cat' ? 'Luna' : 'Milo');
    const resolvedBreed =
      breedOption === 'custom'
        ? customBreed.trim() || 'Mixed Breed'
        : breedOption;

    const resolvedAllergies =
      allergyOption === 'none'
        ? []
        : allergyOption === 'custom'
        ? customAllergy
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [allergyOption];

    const parsedAge = Number(age.replace(',', '.'));
    const parsedWeight = Number(weight.replace(',', '.'));

    addPet({
      name: petName,
      species,
      breed: resolvedBreed,
      ageYears: !Number.isNaN(parsedAge) && parsedAge > 0 ? parsedAge : 1,
      weightKg: !Number.isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : 6,
      gender,
      accentColor,
      avatarUri,
      presetAvatar,
      avatarIcon,
      tagCode: tagCode.trim() || undefined,
      microchipId: microchipId.trim() || undefined,
      lostMode: false,
      allergies: resolvedAllergies,
      nextVaccineDate: nextVaccineDate.trim() || '2027-02-15',
      nextVaccineName,
    });

    return true;
  };

  const handleSaveFromBottom = () => {
    handleCreate();
    if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <TopSheetSlide title="Add New Pet" onDone={handleCreate}>
      <View style={[styles.screen, { backgroundColor: 'transparent' }]}>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Smart Tag QR / Barcode Scan Card */}
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                Smart Tag QR / Barcode
              </Text>
            </View>
            {Boolean(tagCode.trim()) && (
              <View
                style={[styles.linkedPill, { backgroundColor: palette.vetVerifiedBg }]}
              >
                <CheckCircle2 size={13} color={palette.vetVerifiedText} />
                <Text style={[styles.linkedPillText, { color: palette.vetVerifiedText }]}>
                  Linked
                </Text>
              </View>
            )}
          </View>

          <View style={styles.tagScanRow}>
            <TextInput
              value={tagCode}
              onChangeText={setTagCode}
              placeholder="Auto-generate or scan tag ID"
              placeholderTextColor={palette.textMuted}
              autoCapitalize="characters"
              style={[
                styles.input,
                {
                  flex: 1,
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
            <SpringPressable
              onPress={() => setScannerOpen(true)}
              style={[styles.scanTagBtn, PawlyShadow.card]}
            >
              <QrCode size={17} color="#FFFFFF" />
              <Text style={styles.scanTagBtnText}>Scan Tag</Text>
            </SpringPressable>
          </View>
        </View>

        {/* 2. Avatar, Icon & Favorite Color Palette */}
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.previewWrap}>
            <PetAvatar
              avatarUri={avatarUri}
              presetAvatar={presetAvatar}
              avatarIcon={avatarIcon}
              accentColor={accentColor}
              size={88}
              ringWidth={3.5}
            />
            <Text style={[styles.previewName, { color: palette.textPrimary }]}>
              {name.trim() || 'New Pet Preview'}
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Avatar Style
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
            <View style={{ gap: 10 }}>
              <Text style={[styles.subLabel, { color: palette.textSecondary }]}>
                Choose Icon Badge
              </Text>
              <View style={styles.iconGrid}>
                {PET_AVATAR_ICONS.map((ic) => {
                  const active = !avatarUri && avatarIcon === ic.key;
                  return (
                    <SpringPressable
                      key={ic.key}
                      onPress={() => {
                        setAvatarUri(undefined);
                        setPresetAvatar(undefined);
                        setAvatarIcon(ic.key);
                      }}
                      style={[
                        styles.iconBtn,
                        {
                          backgroundColor: active
                            ? `${accentColor}22`
                            : palette.surfaceMuted,
                          borderColor: active ? accentColor : palette.border,
                        },
                      ]}
                    >
                      <PetBadgeIcon
                        name={ic.key}
                        size={20}
                        color={active ? accentColor : palette.textPrimary}
                      />
                      <Text
                        style={[
                          styles.iconBtnLabel,
                          { color: active ? accentColor : palette.textSecondary },
                        ]}
                      >
                        {ic.label}
                      </Text>
                    </SpringPressable>
                  );
                })}
              </View>
            </View>
          )}

          {avatarTab === 'photo' && (
            <View style={{ gap: 10 }}>
              <View style={styles.row}>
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

              {avatarUri && (
                <SpringPressable
                  onPress={() => {
                    setAvatarUri(undefined);
                    setAvatarIcon(avatarIcon ?? 'paw');
                    setAvatarTab('icon');
                  }}
                  style={styles.removePhotoLink}
                >
                  <Trash2 size={14} color={palette.lostText} />
                  <Text style={[styles.removePhotoText, { color: palette.lostText }]}>
                    Remove photo
                  </Text>
                </SpringPressable>
              )}
            </View>
          )}

          {avatarTab === 'preset' && (
            <View style={styles.row}>
              {PRESETS.map((item) => {
                const active = !avatarUri && !avatarIcon && presetAvatar === item.breed;
                return (
                  <SpringPressable
                    key={item.breed}
                    onPress={() => {
                      setAvatarUri(undefined);
                      setAvatarIcon(undefined);
                      setPresetAvatar(item.breed);
                    }}
                    style={[
                      styles.presetCard,
                      {
                        backgroundColor: palette.surfaceMuted,
                        borderColor: active ? accentColor : palette.border,
                      },
                    ]}
                  >
                    <DemoDogAvatar breed={item.breed} size={54} />
                    <Text style={[styles.presetLabel, { color: palette.textPrimary }]}>
                      {item.label}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          )}

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Accent Color Palette
            </Text>
            <View style={styles.paletteRow}>
              {PET_COLOR_PALETTE.map((color) => {
                const active = accentColor === color;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setAccentColor(color)}
                    style={[
                      styles.dot,
                      { backgroundColor: color },
                      active && { borderWidth: 3, borderColor: palette.textPrimary },
                    ]}
                  >
                    {active && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* 3. Pet Details (Dropdowns + Segmented Selects + Inputs) */}
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
            Pet Information
          </Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Pet Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={species === 'cat' ? 'e.g. Luna' : 'e.g. Milo'}
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
          </View>

          <PawlySelect
            label="Pet Type"
            options={SPECIES_OPTIONS}
            value={species}
            open={openDropdown === 'species'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'species' ? null : 'species'))
            }
            onChange={handleSpeciesChange}
          />

          <PawlySelect
            label="Breed"
            options={breedOptions}
            value={breedOption}
            open={openDropdown === 'breed'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'breed' ? null : 'breed'))
            }
            onChange={setBreedOption}
          />

          {breedOption === 'custom' && (
            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Custom Breed
              </Text>
              <TextInput
                value={customBreed}
                onChangeText={setCustomBreed}
                placeholder="Enter breed name"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>Gender</Text>
            <SlidingPillTabs
              options={[
                { key: 'male', label: 'Male' },
                { key: 'female', label: 'Female' },
              ]}
              value={gender}
              onChange={setGender}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Age (yrs)
              </Text>
              <TextInput
                value={age}
                onChangeText={setAge}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Weight (kg)
              </Text>
              <TextInput
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
          </View>

          <PawlySelect
            label="Allergies"
            options={ALLERGY_OPTIONS}
            value={allergyOption}
            open={openDropdown === 'allergy'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'allergy' ? null : 'allergy'))
            }
            onChange={setAllergyOption}
          />

          {allergyOption === 'custom' && (
            <View style={styles.field}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Specify Allergies
              </Text>
              <TextInput
                value={customAllergy}
                onChangeText={setCustomAllergy}
                placeholder="Comma separated (e.g. Beef, Pollen)"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
          )}

          <PawlySelect
            label="Next Vaccine"
            options={VACCINE_OPTIONS}
            value={nextVaccineName}
            open={openDropdown === 'vaccine'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'vaccine' ? null : 'vaccine'))
            }
            onChange={setNextVaccineName}
          />

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Vaccine Due Date
              </Text>
              <TextInput
                value={nextVaccineDate}
                onChangeText={setNextVaccineDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Microchip ID
              </Text>
              <TextInput
                value={microchipId}
                onChangeText={setMicrochipId}
                placeholder="Optional"
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.background,
                    borderColor: palette.border,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>
          </View>

          <SpringPressable
            style={[styles.saveBtn, PawlyShadow.floating]}
            onPress={handleSaveFromBottom}
          >
            <Text style={styles.saveText}>Add to Household</Text>
          </SpringPressable>
        </View>
      </ScrollView>

      {/* QR & Barcode Smart Tag Scanner Modal */}
      <Modal
        visible={scannerOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setScannerOpen(false)}
      >
        <View style={styles.scanBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setScannerOpen(false)}
          />
          <View
            style={[
              styles.scanCard,
              PawlyShadow.floating,
              { backgroundColor: palette.surface },
            ]}
          >
            <View style={styles.scanHeader}>
              <Text style={[styles.scanTitle, { color: palette.textPrimary }]}>
                Scan Smart Tag QR / Barcode
              </Text>
              <SpringPressable
                onPress={() => setScannerOpen(false)}
                style={styles.scanCloseBtn}
              >
                <X size={18} color={palette.textSecondary} />
              </SpringPressable>
            </View>

            <View style={styles.viewfinder}>
              <View style={styles.scanIconRow}>
                <QrCode size={46} color="#FFFFFF" strokeWidth={1.6} />
                <Barcode size={46} color="#FAC9A2" strokeWidth={1.6} />
              </View>
              <Animated.View style={[styles.scanLaser, beamStyle]} />
              <Text style={styles.viewfinderText}>
                Align QR code or barcode on Smart Tag collar package
              </Text>
            </View>

            <SpringPressable
              onPress={() => handleSimulateTagScan()}
              style={[styles.saveBtn, PawlyShadow.card, { marginTop: 0 }]}
            >
              <ScanLine size={18} color="#FFFFFF" />
              <Text style={styles.saveText}>Scan & Link Tag</Text>
            </SpringPressable>

            <View style={styles.quickCodesRow}>
              {['PW-QR-4821', 'PW-BAR-9034'].map((sample) => (
                <SpringPressable
                  key={sample}
                  onPress={() => handleSimulateTagScan(sample)}
                  style={[
                    styles.sampleTagChip,
                    {
                      backgroundColor: palette.surfaceMuted,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text style={[styles.sampleTagText, { color: palette.textPrimary }]}>
                    Use {sample}
                  </Text>
                </SpringPressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
      </View>
    </TopSheetSlide>
  );
}

export default function NewPetScreen() {
  return <NewPetForm />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.md, paddingBottom: 48 },
  card: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    padding: PawlySpacing.lg,
    gap: PawlySpacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  linkedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
  },
  linkedPillText: { fontSize: 11.5, fontWeight: '700' },
  tagScanRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  scanTagBtn: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scanTagBtnText: { fontSize: 13.5, fontWeight: '700', color: '#FFFFFF' },
  previewWrap: { alignItems: 'center', gap: 6, paddingVertical: 4 },
  previewName: { fontSize: 16.5, fontWeight: '700' },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700' },
  subLabel: { fontSize: 12, fontWeight: '600' },
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  row: { flexDirection: 'row', gap: 10 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconBtn: {
    width: '23%',
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconBtnLabel: { fontSize: 11, fontWeight: '600' },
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
  photoActionText: { fontSize: 13.5, fontWeight: '700' },
  removePhotoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  removePhotoText: { fontSize: 12.5, fontWeight: '600' },
  presetCard: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  presetLabel: { fontSize: 12, fontWeight: '700' },
  paletteRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  saveText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  scanBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 19, 23, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.lg,
  },
  scanCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 26,
    padding: PawlySpacing.xl,
    gap: 14,
  },
  scanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scanTitle: { fontSize: 17, fontWeight: '700' },
  scanCloseBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinder: {
    height: 184,
    borderRadius: 20,
    backgroundColor: '#1E1D20',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  scanIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  scanLaser: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 2.5,
    borderRadius: 1.5,
    backgroundColor: PawlyColors.primary,
  },
  viewfinderText: {
    fontSize: 12.5,
    color: '#D6D5DC',
    textAlign: 'center',
  },
  quickCodesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sampleTagChip: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sampleTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
