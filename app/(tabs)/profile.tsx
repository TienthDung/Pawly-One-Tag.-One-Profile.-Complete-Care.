import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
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
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import {
  AlertTriangle,
  ArrowRightLeft,
  Camera,
  Check,
  ChevronRight,
  LogOut,
  Settings,
  User,
  UserPlus,
  X,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { CaregiverSocialSheet } from '@/components/CaregiverSocialSheet';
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
import { AVAILABLE_ACCOUNTS, usePetStore } from '@/store/usePetStore';

type InfoTopic = 'support' | 'privacy' | 'about' | null;

function GoogleGIcon({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

function SolidPawIcon({
  size = 16,
  color = PawlyColors.inkDark,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="6.2" cy="9.2" r="2.1" fill={color} />
      <Circle cx="10.2" cy="5.8" r="2.2" fill={color} />
      <Circle cx="15" cy="6.4" r="2.1" fill={color} />
      <Circle cx="18.4" cy="10.4" r="2" fill={color} />
      <Path
        d="M12 10.6c-3.1 0-5.8 2.5-5.8 5.2 0 1.8 1.4 3 3.1 3 1 0 1.8-.4 2.7-.4s1.7.4 2.7.4c1.7 0 3.1-1.2 3.1-3 0-2.7-2.7-5.2-5.8-5.2z"
        fill={color}
      />
    </Svg>
  );
}

function CoverPawWatermark({
  size = 48,
  rotate = '14deg',
  style,
}: {
  size?: number;
  rotate?: string;
  style?: object;
}) {
  return (
    <View style={[{ transform: [{ rotate }] }, style]} pointerEvents="none">
      <Svg width={size} height={size * 0.88} viewBox="0 0 40 36">
        <Circle cx="10" cy="11" r="3.8" fill="rgba(255,255,255,0.22)" />
        <Circle cx="20" cy="7.5" r="4" fill="rgba(255,255,255,0.22)" />
        <Circle cx="30" cy="11" r="3.8" fill="rgba(255,255,255,0.22)" />
        <Ellipse cx="20" cy="23" rx="8.8" ry="6.8" fill="rgba(255,255,255,0.22)" />
      </Svg>
    </View>
  );
}

export default function ProfileTabScreen() {
  const insets = useSafeAreaInsets();
  const {
    user,
    pets,
    familyMembers,
    currentPlan,
    settings,
    updateUser,
    switchAccount,
    signOutMock,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [switchSheetOpen, setSwitchSheetOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [familyModalOpen, setFamilyModalOpen] = useState(false);
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<string | null>(null);
  const [infoTopic, setInfoTopic] = useState<InfoTopic>(null);
  const [switchNotice, setSwitchNotice] = useState<string | null>(null);

  const [draftName, setDraftName] = useState(user.displayName);
  const [draftEmail, setDraftEmail] = useState(user.email);
  const [draftHousehold, setDraftHousehold] = useState(user.householdName);
  const [draftBio, setDraftBio] = useState(
    user.bio ?? 'Caring for Bo, Mit & Soc with daily routines and smart tag protection.'
  );
  const [draftPhone, setDraftPhone] = useState(user.emergencyPhone);
  const [draftAvatarUri, setDraftAvatarUri] = useState<string | undefined>(user.avatarUri);
  const [draftCoverUri, setDraftCoverUri] = useState<string | undefined>(user.coverUri);

  useEffect(() => {
    if (editModalOpen) {
      setDraftName(user.displayName);
      setDraftEmail(user.email);
      setDraftHousehold(user.householdName);
      setDraftBio(
        user.bio ?? 'Caring for Bo, Mit & Soc with daily routines and smart tag protection.'
      );
      setDraftPhone(user.emergencyPhone);
      setDraftAvatarUri(user.avatarUri);
      setDraftCoverUri(user.coverUri);
    }
  }, [editModalOpen, user]);

  useEffect(() => {
    if (!switchNotice) return;
    const t = setTimeout(() => setSwitchNotice(null), 2600);
    return () => clearTimeout(t);
  }, [switchNotice]);

  const activePets = pets.filter((p) => !p.archived);
  const lostPets = activePets.filter((p) => p.lostMode);
  const selectedCaregiver =
    familyMembers.find((m) => m.id === selectedCaregiverId) ?? null;

  const initials = user.displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const planLabel =
    currentPlan === 'family'
      ? 'Pawly Family'
      : currentPlan === 'plus'
      ? 'Pawly Plus'
      : 'Free';

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    signOutMock();
    router.replace('/(auth)/login' as Href);
  };

  const handlePickImage = async (target: 'avatarUri' | 'coverUri') => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted && Platform.OS !== 'web') {
        Alert.alert('Photo Permission', 'Please allow photo library access.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: target === 'avatarUri' ? [1, 1] : [16, 10],
        quality: 0.75,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        if (target === 'avatarUri') {
          setDraftAvatarUri(result.assets[0].uri);
        } else {
          setDraftCoverUri(result.assets[0].uri);
        }
      }
    } catch {
      Alert.alert(
        'Unable to open photos',
        'Try selecting a photo in another browser or device.'
      );
    }
  };

  const handleSwitchGoogleMail = () => {
    const fallbackMail =
      user.email === 'dung@pawly.app' ? 'dung.tran@gmail.com' : 'dung@pawly.app';
    setDraftEmail(fallbackMail);
    updateUser({ email: fallbackMail });
  };

  const handleSelectAccount = (account: (typeof AVAILABLE_ACCOUNTS)[number]) => {
    switchAccount(account);
    setSwitchSheetOpen(false);
    setSwitchNotice(`Switched to ${account.displayName} (${account.email})`);
  };

  const blurStep1 = undefined;
  const blurStep2 = undefined;
  const blurStep3 = undefined;

  const fadeColors =
    palette.mode === 'dark'
      ? ([
          'rgba(14,14,17,0)',
          'rgba(14,14,17,0.12)',
          'rgba(14,14,17,0.38)',
          'rgba(14,14,17,0.74)',
          palette.background,
          palette.background,
        ] as const)
      : ([
          'rgba(255,255,255,0)',
          'rgba(255,255,255,0.1)',
          'rgba(255,255,255,0.36)',
          'rgba(255,255,255,0.72)',
          palette.background,
          palette.background,
        ] as const);

  const softOrbStyle = undefined;

  const coverHeight = 224 + Math.max(insets.top, 14);
  const pawTopOffset = Math.max(insets.top, 14);

  const infoTitle =
    infoTopic === 'support'
      ? 'Support Center'
      : infoTopic === 'privacy'
      ? 'Privacy & Terms'
      : 'About Us';

  return (
    <DirectionalTabScene tabKey="profile">
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <PawlyAmbientBackground />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Full-bleed Top Cover Background dissolving gradually beneath avatar */}
          <StaggerCard index={0}>
            <Pressable
              onPress={() => setEditModalOpen(true)}
              style={[
                styles.coverBanner,
                { height: coverHeight, backgroundColor: palette.background },
              ]}
              accessibilityLabel="Tap to customize cover photo"
            >
              {user.coverUri ? (
                <Image
                  source={{ uri: user.coverUri }}
                  style={styles.coverImage}
                  resizeMode="cover"
                />
              ) : (
                <LinearGradient
                  colors={[
                    '#EB8236',
                    PawlyColors.primary500,
                    PawlyColors.primary,
                    PawlyColors.primary200,
                    palette.background,
                    palette.background,
                  ]}
                  locations={[0, 0.22, 0.48, 0.74, 0.94, 1]}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={StyleSheet.absoluteFill}
                >
                  <View style={[styles.coverOrbTop, softOrbStyle]} />
                  <View style={[styles.coverOrbSide, softOrbStyle]} />
                  <CoverPawWatermark
                    size={62}
                    rotate="-16deg"
                    style={{ position: 'absolute', top: pawTopOffset + 14, left: 26 }}
                  />
                  <CoverPawWatermark
                    size={74}
                    rotate="18deg"
                    style={{ position: 'absolute', top: pawTopOffset + 22, right: 32 }}
                  />
                </LinearGradient>
              )}

              <View style={[styles.blurBand1, blurStep1]} pointerEvents="none" />
              <View style={[styles.blurBand2, blurStep2]} pointerEvents="none" />
              <View style={[styles.blurBand3, blurStep3]} pointerEvents="none" />
              <LinearGradient
                colors={fadeColors}
                locations={[0, 0.2, 0.44, 0.68, 0.87, 1]}
                style={styles.coverBottomFade}
                pointerEvents="none"
              />
            </Pressable>

            <View style={styles.heroBodyPad}>
              {/* Overlapping Avatar + Name/Household + Orange Pawly Membership Button */}
              <View style={styles.identityRow}>
                <SpringPressable
                  onPress={() => handlePickImage('avatarUri')}
                  style={[
                    styles.avatarRing,
                    PawlyShadow.floating,
                    {
                      borderColor: palette.background,
                      backgroundColor: palette.background,
                    },
                  ]}
                  accessibilityLabel="Change owner avatar"
                >
                  {user.avatarUri ? (
                    <Image
                      source={{ uri: user.avatarUri }}
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={[PawlyColors.primary300, PawlyColors.primary500]}
                      style={styles.avatarFallback}
                    >
                      <Text style={styles.avatarInitials}>{initials}</Text>
                    </LinearGradient>
                  )}
                </SpringPressable>

                <View style={styles.identityTextWrap}>
                  <Text
                    style={[styles.displayName, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {user.displayName}
                  </Text>
                  <Text
                    style={[styles.householdText, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    {user.householdName}
                  </Text>
                  <SpringPressable
                    onPress={() => router.push('/billing/plans' as Href)}
                    style={[styles.membershipBadgeBtn, PawlyShadow.card]}
                    accessibilityLabel={`Current plan ${planLabel}`}
                  >
                    <Text style={styles.membershipBadgeText}>{planLabel}</Text>
                  </SpringPressable>
                </View>
              </View>

              {/* Concise Bio */}
              {Boolean(user.bio) && (
                <Text
                  style={[styles.bioText, { color: palette.textSecondary }]}
                  numberOfLines={2}
                >
                  {user.bio}
                </Text>
              )}

              {/* Minimal Counts Row */}
              <View style={styles.statsRow}>
                <SpringPressable
                  onPress={() => setFamilyModalOpen(true)}
                  style={styles.statItem}
                  accessibilityLabel={`${familyMembers.length} family members`}
                >
                  <User size={16} color={palette.textPrimary} strokeWidth={2.1} />
                  <Text style={[styles.statNumber, { color: palette.textPrimary }]}>
                    {familyMembers.length}
                  </Text>
                </SpringPressable>

                <SpringPressable
                  onPress={() => router.push('/pets' as Href)}
                  style={styles.statItem}
                  accessibilityLabel={`${activePets.length} active pets`}
                >
                  <SolidPawIcon size={16} color={palette.textPrimary} />
                  <Text style={[styles.statNumber, { color: palette.textPrimary }]}>
                    {activePets.length}
                  </Text>
                </SpringPressable>
              </View>

              {/* Edit Profile Pill + Circular Settings Button */}
              <View style={styles.actionsRow}>
                <SpringPressable
                  onPress={() => setEditModalOpen(true)}
                  style={[styles.editProfileBtn, PawlyShadow.floating]}
                >
                  <Text style={styles.editProfileText}>Edit Profile</Text>
                </SpringPressable>

                <SpringPressable
                  onPress={() => router.push('/settings' as Href)}
                  style={[
                    styles.gearBtn,
                    PawlyShadow.card,
                    {
                      backgroundColor: palette.surface,
                      borderColor: PawlyColors.primary,
                      borderWidth: 1.5,
                    },
                  ]}
                  accessibilityLabel="Open Settings"
                >
                  <Settings size={21} color={PawlyColors.primary} strokeWidth={2} />
                </SpringPressable>
              </View>
            </View>
          </StaggerCard>

          {/* Padded Body Below Hero */}
          <View style={styles.lowerBodyPad}>
            {/* My Pets Strip */}
            <StaggerCard index={1}>
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                    My Pets
                  </Text>
                  <SpringPressable onPress={() => router.push('/pets' as Href)}>
                    <Text style={[styles.linkText, { color: palette.textSecondary }]}>
                      Manage
                    </Text>
                  </SpringPressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginHorizontal: -PawlySpacing.lg }}
                  contentContainerStyle={[
                    styles.petsCarousel,
                    { paddingHorizontal: PawlySpacing.lg },
                  ]}
                >
                  {activePets.map((pet) => (
                    <SpringPressable
                      key={pet.id}
                      onPress={() =>
                        router.push({ pathname: '/pets/[id]', params: { id: pet.id } })
                      }
                      scaleTo={0.95}
                    >
                      <GlassSurface
                        variant="card"
                        borderRadius={20}
                        contentStyle={[styles.petTile, { borderWidth: 0 }]}
                      >
                        <PetAvatar
                          avatarUri={pet.avatarUri}
                          presetAvatar={pet.presetAvatar}
                          avatarIcon={pet.avatarIcon}
                          accentColor={pet.accentColor}
                          size={50}
                          ringWidth={2}
                          lostMode={pet.lostMode}
                        />
                        <Text
                          style={[styles.petName, { color: palette.textPrimary }]}
                          numberOfLines={1}
                        >
                          {pet.name}
                        </Text>
                        <Text
                          style={[styles.petMeta, { color: palette.textSecondary }]}
                          numberOfLines={1}
                        >
                          {pet.lostMode ? 'Lost Mode' : pet.breed}
                        </Text>
                      </GlassSurface>
                    </SpringPressable>
                  ))}
                </ScrollView>
              </View>
            </StaggerCard>

            {/* Family Caregivers Social Strip */}
            <StaggerCard index={2}>
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                    Caregivers
                  </Text>
                  <SpringPressable onPress={() => setFamilyModalOpen(true)}>
                    <Text style={[styles.linkText, { color: palette.textSecondary }]}>
                      See all
                    </Text>
                  </SpringPressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginHorizontal: -PawlySpacing.lg }}
                  contentContainerStyle={[
                    styles.petsCarousel,
                    { paddingHorizontal: PawlySpacing.lg },
                  ]}
                >
                  {familyMembers.map((member) => (
                    <SpringPressable
                      key={member.id}
                      onPress={() => setSelectedCaregiverId(member.id)}
                      scaleTo={0.95}
                    >
                      <GlassSurface
                        variant="card"
                        borderRadius={20}
                        contentStyle={[styles.caregiverTile, { borderWidth: 0 }]}
                      >
                        <View
                          style={[
                            styles.caregiverAvatar,
                            { backgroundColor: member.color },
                          ]}
                        >
                          <Text style={styles.caregiverInitials}>
                            {member.avatarInitials}
                          </Text>
                        </View>
                        <Text
                          style={[styles.petName, { color: palette.textPrimary }]}
                          numberOfLines={1}
                        >
                          {member.name}
                        </Text>
                        <Text
                          style={[styles.petMeta, { color: palette.textSecondary }]}
                          numberOfLines={1}
                        >
                          {member.role}
                        </Text>
                      </GlassSurface>
                    </SpringPressable>
                  ))}
                </ScrollView>
              </View>
            </StaggerCard>

            {/* Membership Plan + Support Center + Privacy & Terms + About Us */}
            <StaggerCard index={3}>
              <GlassSurface
                variant="card"
                borderRadius={PawlyRadius.card}
                contentStyle={[styles.quickCard, { borderWidth: 0 }]}
              >
                <SpringPressable
                  onPress={() => router.push('/billing/plans' as Href)}
                  style={styles.quickRow}
                >
                  <Text style={[styles.quickLabel, { color: palette.textPrimary }]}>
                    Membership Plan
                  </Text>
                  <ChevronRight size={18} color={palette.textMuted} />
                </SpringPressable>

                <SpringPressable
                  onPress={() => setInfoTopic('support')}
                  style={[
                    styles.quickRow,
                    styles.quickDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Text style={[styles.quickLabel, { color: palette.textPrimary }]}>
                    Support Center
                  </Text>
                  <ChevronRight size={18} color={palette.textMuted} />
                </SpringPressable>

                <SpringPressable
                  onPress={() => setInfoTopic('privacy')}
                  style={[
                    styles.quickRow,
                    styles.quickDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Text style={[styles.quickLabel, { color: palette.textPrimary }]}>
                    Privacy & Terms
                  </Text>
                  <ChevronRight size={18} color={palette.textMuted} />
                </SpringPressable>

                <SpringPressable
                  onPress={() => setInfoTopic('about')}
                  style={[
                    styles.quickRow,
                    styles.quickDivider,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Text style={[styles.quickLabel, { color: palette.textPrimary }]}>
                    About Us
                  </Text>
                  <ChevronRight size={18} color={palette.textMuted} />
                </SpringPressable>
              </GlassSurface>
            </StaggerCard>

            {/* Solid Red Log Out Button (white text) + Switch Account Button */}
            <StaggerCard index={4} style={{ gap: 10 }}>
              <SpringPressable
                onPress={() => setLogoutModalOpen(true)}
                style={[styles.logoutBtn, PawlyShadow.card]}
              >
                <LogOut size={17} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={styles.logoutText}>Log Out</Text>
              </SpringPressable>

              <SpringPressable
                onPress={() => setSwitchSheetOpen(true)}
                scaleTo={0.96}
              >
                <GlassSurface
                  variant="pill"
                  borderRadius={24}
                  contentStyle={[styles.switchAccountBtn, { borderWidth: 0 }]}
                >
                  <ArrowRightLeft size={16} color={palette.textPrimary} strokeWidth={2.1} />
                  <Text style={[styles.switchAccountBtnText, { color: palette.textPrimary }]}>
                    Switch Account
                  </Text>
                </GlassSurface>
              </SpringPressable>

              {switchNotice && (
                <View
                  style={[
                    styles.switchBanner,
                    { backgroundColor: palette.primary50 },
                  ]}
                >
                  <Text style={styles.switchBannerText}>{switchNotice}</Text>
                </View>
              )}
            </StaggerCard>

            {/* App Version */}
            <Text style={[styles.versionFooter, { color: palette.textMuted }]}>
              Pawly - v1.0.1
            </Text>
          </View>
        </ScrollView>

        {/* Full-Screen Edit Profile Sheet */}
        <FullScreenSlideOverlay
          visible={editModalOpen}
          direction="right-to-left"
          title="Edit Profile"
          onClose={() => setEditModalOpen(false)}
        >
          {({ close }) => (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.fullSheetContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Live Cover & Avatar Preview */}
              <GlassSurface
                variant="card"
                borderRadius={20}
                bordered={false}
                contentStyle={styles.previewCard}
              >
                <Pressable
                  onPress={() => handlePickImage('coverUri')}
                  style={styles.previewCoverBox}
                  accessibilityLabel="Preview and change cover photo"
                >
                  {draftCoverUri ? (
                    <Image
                      source={{ uri: draftCoverUri }}
                      style={styles.previewCoverImg}
                      resizeMode="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={['#EB8236', PawlyColors.primary500, PawlyColors.primary200]}
                      start={{ x: 0.1, y: 0 }}
                      end={{ x: 0.9, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <View style={styles.previewCoverBadge}>
                    <Camera size={12} color="#FFFFFF" />
                    <Text style={styles.previewCoverBadgeText}>Cover</Text>
                  </View>
                </Pressable>

                <View style={styles.previewBottomRow}>
                  <Pressable
                    onPress={() => handlePickImage('avatarUri')}
                    style={[
                      styles.previewAvatarWrap,
                      { borderColor: palette.surface },
                    ]}
                    accessibilityLabel="Preview and change avatar"
                  >
                    {draftAvatarUri ? (
                      <Image
                        source={{ uri: draftAvatarUri }}
                        style={styles.previewAvatarImg}
                      />
                    ) : (
                      <LinearGradient
                        colors={[PawlyColors.primary300, PawlyColors.primary500]}
                        style={styles.previewAvatarImg}
                      >
                        <Text style={styles.previewInitials}>{initials}</Text>
                      </LinearGradient>
                    )}
                    <View style={styles.previewAvatarCam}>
                      <Camera size={11} color="#FFFFFF" />
                    </View>
                  </Pressable>

                  <View style={{ flex: 1, paddingTop: 6 }}>
                    <Text
                      style={[styles.previewName, { color: palette.textPrimary }]}
                      numberOfLines={1}
                    >
                      {draftName.trim() || user.displayName}
                    </Text>
                    <Text
                      style={[styles.previewSub, { color: palette.textSecondary }]}
                      numberOfLines={1}
                    >
                      {draftHousehold.trim() || user.householdName}
                    </Text>
                  </View>
                </View>
              </GlassSurface>

              <View style={styles.mediaRow}>
                <SpringPressable
                  onPress={() => handlePickImage('avatarUri')}
                  style={[styles.mediaBtn, { backgroundColor: palette.surfaceMuted }]}
                >
                  <Camera size={16} color={PawlyColors.primary} />
                  <Text style={[styles.mediaBtnText, { color: palette.textPrimary }]}>
                    Change Avatar
                  </Text>
                </SpringPressable>
                <SpringPressable
                  onPress={() => handlePickImage('coverUri')}
                  style={[styles.mediaBtn, { backgroundColor: palette.surfaceMuted }]}
                >
                  <Camera size={16} color={PawlyColors.primary} />
                  <Text style={[styles.mediaBtnText, { color: palette.textPrimary }]}>
                    Change Cover
                  </Text>
                </SpringPressable>
              </View>

              {(draftAvatarUri || draftCoverUri) && (
                <SpringPressable
                  onPress={() => {
                    setDraftAvatarUri(undefined);
                    setDraftCoverUri(undefined);
                  }}
                  style={styles.resetMediaBtn}
                >
                  <Text style={styles.resetMediaText}>Reset custom photos to Pawly default</Text>
                </SpringPressable>
              )}

              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                  Display Name
                </Text>
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder="Your name"
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.surfaceMuted,
                      borderColor: palette.border,
                      color: palette.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.field}>
                <View style={styles.googleFieldHeader}>
                  <View style={styles.googleLabelWrap}>
                    <GoogleGIcon size={13} />
                    <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                      Google Mail (Sign-In)
                    </Text>
                  </View>
                  <SpringPressable onPress={handleSwitchGoogleMail}>
                    <Text style={styles.switchGoogleLink}>Switch account</Text>
                  </SpringPressable>
                </View>
                <TextInput
                  value={draftEmail}
                  onChangeText={setDraftEmail}
                  placeholder="you@gmail.com"
                  placeholderTextColor={palette.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.surfaceMuted,
                      borderColor: palette.border,
                      color: palette.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                  Family / Household
                </Text>
                <TextInput
                  value={draftHousehold}
                  onChangeText={setDraftHousehold}
                  placeholder="e.g. Tran Pet Family"
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.surfaceMuted,
                      borderColor: palette.border,
                      color: palette.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                  Short Bio
                </Text>
                <TextInput
                  value={draftBio}
                  onChangeText={setDraftBio}
                  placeholder="Tell caregivers about your pets..."
                  placeholderTextColor={palette.textMuted}
                  multiline
                  maxLength={120}
                  style={[
                    styles.input,
                    styles.bioInput,
                    {
                      backgroundColor: palette.surfaceMuted,
                      borderColor: palette.border,
                      color: palette.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
                  Emergency Phone
                </Text>
                <TextInput
                  value={draftPhone}
                  onChangeText={setDraftPhone}
                  placeholder="+84 ..."
                  placeholderTextColor={palette.textMuted}
                  keyboardType="phone-pad"
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.surfaceMuted,
                      borderColor: palette.border,
                      color: palette.textPrimary,
                    },
                  ]}
                />
              </View>

              <SpringPressable
                onPress={() => {
                  updateUser({
                    displayName: draftName.trim() || user.displayName,
                    email: draftEmail.trim() || user.email,
                    householdName: draftHousehold.trim() || user.householdName,
                    bio: draftBio.trim(),
                    emergencyPhone: draftPhone.trim() || user.emergencyPhone,
                    avatarUri: draftAvatarUri,
                    coverUri: draftCoverUri,
                  });
                  close();
                }}
                style={[styles.saveBtn, PawlyShadow.floating]}
              >
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </SpringPressable>
            </ScrollView>
          )}
        </FullScreenSlideOverlay>

        {/* Full-Screen Family Caregivers List -> Tap member to view Social Profile */}
        <FullScreenSlideOverlay
          visible={familyModalOpen}
          direction="right-to-left"
          title={`Family Caregivers (${familyMembers.length})`}
          onClose={() => setFamilyModalOpen(false)}
        >
          {({ close }) => (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.fullSheetContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ gap: 10 }}>
                {familyMembers.map((member) => (
                  <SpringPressable
                    key={member.id}
                    onPress={() => {
                      close();
                      setTimeout(() => setSelectedCaregiverId(member.id), 280);
                    }}
                    style={[styles.memberRow, { borderBottomColor: palette.border }]}
                  >
                    <View style={[styles.memberBadge, { backgroundColor: member.color }]}>
                      <Text style={styles.memberInitials}>{member.avatarInitials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.memberName, { color: palette.textPrimary }]}>
                        {member.name}
                      </Text>
                      <Text style={[styles.memberSub, { color: palette.textSecondary }]}>
                        {member.role} •{' '}
                        {member.petScope === 'all'
                          ? 'All pets'
                          : `${member.petScope.length} pets`}
                      </Text>
                    </View>
                    <ChevronRight size={17} color={palette.textMuted} />
                  </SpringPressable>
                ))}
              </View>

              <SpringPressable
                onPress={() => {
                  close();
                  router.push('/care/invite-family' as Href);
                }}
                style={[styles.saveBtn, PawlyShadow.floating, { marginTop: 12 }]}
              >
                <UserPlus size={17} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Invite Caregiver</Text>
              </SpringPressable>
            </ScrollView>
          )}
        </FullScreenSlideOverlay>

        {/* Social Media Style Caregiver Profile Overlay */}
        <CaregiverSocialSheet
          member={selectedCaregiver}
          onClose={() => setSelectedCaregiverId(null)}
        />

        {/* Support Center / Privacy & Terms / About Us Overlay */}
        <FullScreenSlideOverlay
          visible={Boolean(infoTopic)}
          direction="right-to-left"
          title={infoTitle}
          onClose={() => setInfoTopic(null)}
        >
          {({ close }) => (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.fullSheetContent}
              showsVerticalScrollIndicator={false}
            >
              {infoTopic === 'support' && (
                <View style={{ gap: 12 }}>
                  <View
                    style={[
                      styles.infoCard,
                      PawlyShadow.card,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.infoCardTitle, { color: palette.textPrimary }]}>
                      Smart Tag & Emergency Help
                    </Text>
                    <Text style={[styles.infoCardBody, { color: palette.textSecondary }]}>
                      Need help pairing a QR/NFC Smart Tag, updating vaccine records, or activating Lost Mode alerts? Our Care Team responds 24/7.
                    </Text>
                    <SpringPressable
                      onPress={() => {
                        close();
                        setTimeout(() => router.push('/chat/room-support' as Href), 260);
                      }}
                      style={[styles.saveBtn, PawlyShadow.card]}
                    >
                      <Text style={styles.saveBtnText}>Chat with Pawly Support</Text>
                    </SpringPressable>
                  </View>

                  <View
                    style={[
                      styles.infoCard,
                      PawlyShadow.card,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.infoCardTitle, { color: palette.textPrimary }]}>
                      Quick Troubleshooting
                    </Text>
                    <Text style={[styles.infoCardBody, { color: palette.textSecondary }]}>
                      • Hold smartphone near the top edge of the tag for NFC scan.{'\n'}
                      • Use Safety → Pet Map to locate pets and ring collar tags.{'\n'}
                      • Owner security PIN protects Lost Mode changes.
                    </Text>
                  </View>
                </View>
              )}

              {infoTopic === 'privacy' && (
                <View style={{ gap: 12 }}>
                  <View
                    style={[
                      styles.infoCard,
                      PawlyShadow.card,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.infoCardTitle, { color: palette.textPrimary }]}>
                      Privacy & Safety Promise
                    </Text>
                    <Text style={[styles.infoCardBody, { color: palette.textSecondary }]}>
                      In Safe Mode, personal owner phone numbers and home coordinates stay hidden during casual tag scans. Pawly never locks Lost Mode or deletes medical records if a plan expires.
                    </Text>
                    <SpringPressable
                      onPress={() => {
                        close();
                        setTimeout(() => router.push('/settings/privacy' as Href), 260);
                      }}
                      style={[styles.saveBtn, PawlyShadow.card]}
                    >
                      <Text style={styles.saveBtnText}>Manage Privacy & Data</Text>
                    </SpringPressable>
                  </View>
                </View>
              )}

              {infoTopic === 'about' && (
                <View style={{ gap: 12 }}>
                  <View
                    style={[
                      styles.infoCard,
                      PawlyShadow.card,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.infoCardTitle, { color: palette.textPrimary }]}>
                      Pawly Pet Care Platform
                    </Text>
                    <Text style={[styles.infoCardBody, { color: palette.textSecondary }]}>
                      Pawly connects multi-pet daily routines, vet-verified health timelines, family caregivers, and QR/NFC Smart Tag safety in one calm companion app.
                    </Text>
                    <View
                      style={[
                        styles.versionPillBox,
                        { backgroundColor: palette.primary50 },
                      ]}
                    >
                      <Text style={styles.versionPillText}>Pawly - v1.0.1</Text>
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>
          )}
        </FullScreenSlideOverlay>

        {/* Slide-Up Switch Account Bottom Sheet */}
        <Modal
          visible={switchSheetOpen}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setSwitchSheetOpen(false)}
        >
          <View style={styles.sheetBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setSwitchSheetOpen(false)}
            />
            <Animated.View
              entering={SlideInDown.duration(360).easing(Easing.bezier(0.16, 1, 0.3, 1))}
              style={[
                styles.sheetCard,
                PawlyShadow.floating,
                { backgroundColor: palette.surface },
              ]}
            >
              <View style={[styles.sheetHandle, { backgroundColor: palette.border }]} />
              <View style={styles.sheetHeader}>
                <Text style={[styles.sheetTitle, { color: palette.textPrimary }]}>
                  Switch Account
                </Text>
                <SpringPressable
                  onPress={() => setSwitchSheetOpen(false)}
                  style={styles.closeIconBtn}
                >
                  <X size={18} color={palette.textSecondary} />
                </SpringPressable>
              </View>

              <ScrollView
                style={{ maxHeight: 360 }}
                showsVerticalScrollIndicator={false}
              >
                {AVAILABLE_ACCOUNTS.map((acc, index) => {
                  const isCurrent =
                    user.email.toLowerCase() === acc.email.toLowerCase();
                  return (
                    <SpringPressable
                      key={acc.id}
                      onPress={() => handleSelectAccount(acc)}
                      style={[
                        styles.accountRow,
                        index > 0 && [
                          styles.quickDivider,
                          { borderTopColor: palette.border },
                        ],
                      ]}
                    >
                      <View
                        style={[
                          styles.accountAvatar,
                          { backgroundColor: acc.color },
                        ]}
                      >
                        <Text style={styles.accountInitials}>
                          {acc.avatarInitials}
                        </Text>
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={styles.accountNameRow}>
                          <Text
                            style={[styles.accountName, { color: palette.textPrimary }]}
                            numberOfLines={1}
                          >
                            {acc.displayName}
                          </Text>
                          <View
                            style={[
                              styles.roleTag,
                              { backgroundColor: PawlyColors.primary },
                            ]}
                          >
                            <Text
                              style={[
                                styles.roleTagText,
                                { color: '#FFFFFF' },
                              ]}
                            >
                              {acc.role}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.accountMailLine}>
                          <GoogleGIcon size={11} />
                          <Text
                            style={[styles.accountMail, { color: palette.textSecondary }]}
                            numberOfLines={1}
                          >
                            {acc.email}
                          </Text>
                        </View>
                      </View>

                      {isCurrent ? (
                        <View style={styles.activeCheckCircle}>
                          <Check size={13} color="#FFFFFF" strokeWidth={3} />
                        </View>
                      ) : (
                        <Text style={styles.switchActionText}>Switch</Text>
                      )}
                    </SpringPressable>
                  );
                })}
              </ScrollView>

              <SpringPressable
                onPress={() => {
                  setSwitchSheetOpen(false);
                  router.push('/(auth)/login' as Href);
                }}
                style={[
                  styles.anotherAccountBtn,
                  { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.anotherAccountText, { color: palette.textPrimary }]}>
                  Sign in with another account
                </Text>
              </SpringPressable>
            </Animated.View>
          </View>
        </Modal>

        {/* Lost Mode-Aware Logout Modal */}
        <Modal
          visible={logoutModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setLogoutModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setLogoutModalOpen(false)}
            />
            <View
              style={[
                styles.modalCard,
                PawlyShadow.card,
                { backgroundColor: palette.surface },
              ]}
            >
              <View style={styles.modalIcon}>
                {lostPets.length > 0 ? (
                  <AlertTriangle size={26} color={palette.lostText} />
                ) : (
                  <LogOut size={24} color={PawlyColors.lostBorder} />
                )}
              </View>

              <Text style={[styles.modalTitle, { color: palette.textPrimary }]}>
                {lostPets.length > 0 ? 'Lost Mode Is Still Active' : 'Log out of Pawly?'}
              </Text>

              <Text style={[styles.modalBody, { color: palette.textSecondary }]}>
                {lostPets.length > 0
                  ? `${lostPets.map((p) => p.name).join(', ')} currently has Lost Mode enabled. If you log out on this device, you won't receive live push scan alerts.`
                  : 'Your pets, Smart Tags, and medical records stay safely synced.'}
              </Text>

              <View style={styles.modalActions}>
                <SpringPressable
                  style={[styles.modalCancel, { backgroundColor: palette.surfaceMuted }]}
                  onPress={() => setLogoutModalOpen(false)}
                >
                  <Text style={[styles.modalCancelText, { color: palette.textPrimary }]}>
                    Stay Signed In
                  </Text>
                </SpringPressable>
                <SpringPressable style={styles.modalConfirm} onPress={handleConfirmLogout}>
                  <Text style={styles.modalConfirmText}>Log Out</Text>
                </SpringPressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </DirectionalTabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    paddingBottom: 118,
    gap: 20,
  },
  coverBanner: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverOrbTop: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    top: -40,
    right: -45,
  },
  coverOrbSide: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(253, 233, 218, 0.26)',
    bottom: 44,
    left: -35,
  },
  blurBand1: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    height: 135,
  },
  blurBand2: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    height: 95,
  },
  blurBand3: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    height: 58,
  },
  coverBottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -2,
    height: 168,
  },
  heroBodyPad: {
    paddingHorizontal: PawlySpacing.lg,
  },
  lowerBodyPad: {
    paddingHorizontal: PawlySpacing.lg,
    gap: 20,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 2,
    marginTop: -64,
    gap: 14,
  },
  avatarRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 4,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  identityTextWrap: {
    flex: 1,
    paddingBottom: 2,
    gap: 3,
  },
  displayName: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  householdText: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  membershipBadgeBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: PawlyColors.primary,
    borderRadius: PawlyRadius.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  membershipBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bioText: {
    marginTop: 12,
    paddingHorizontal: 6,
    fontSize: 13.5,
    lineHeight: 19.5,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginTop: 12,
    paddingHorizontal: 6,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  statNumber: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingHorizontal: 2,
  },
  editProfileBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editProfileText: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  gearBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: PawlyColors.primaryPressed,
  },
  petsCarousel: {
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  petTile: {
    width: 104,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  caregiverTile: {
    width: 112,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  caregiverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caregiverInitials: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  petName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  petMeta: {
    fontSize: 11,
  },
  quickCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    paddingHorizontal: PawlySpacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
  },
  quickDivider: {
    borderTopWidth: 1,
  },
  quickLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
  },
  logoutBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: PawlyColors.lostBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  switchAccountBtn: {
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  switchAccountBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  anotherAccountBtn: {
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  anotherAccountText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  switchBanner: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  switchBannerText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: PawlyColors.primaryPressed,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  accountAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInitials: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  accountNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  accountName: {
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  roleTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: PawlyRadius.pill,
  },
  roleTagText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  accountMailLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  accountMail: {
    fontSize: 12,
  },
  activeCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  versionFooter: {
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
  },
  fullSheetContent: {
    padding: PawlySpacing.xl,
    gap: 14,
    paddingBottom: 40,
  },
  mediaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  mediaBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mediaBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  previewCard: {
    overflow: 'hidden',
    paddingBottom: 12,
  },
  previewCoverBox: {
    height: 112,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  previewCoverImg: {
    width: '100%',
    height: '100%',
  },
  previewCoverBadge: {
    position: 'absolute',
    right: 10,
    top: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(20, 20, 22, 0.45)',
  },
  previewCoverBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  previewBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },
  previewAvatarWrap: {
    marginTop: -30,
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    position: 'relative',
  },
  previewAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInitials: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  previewAvatarCam: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  previewName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  previewSub: {
    fontSize: 12,
    marginTop: 1,
  },
  resetMediaBtn: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  resetMediaText: {
    fontSize: 12,
    fontWeight: '600',
    color: PawlyColors.primaryPressed,
  },
  field: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  googleFieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  googleLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchGoogleLink: {
    fontSize: 12,
    fontWeight: '600',
    color: PawlyColors.primaryPressed,
  },
  input: {
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  bioInput: {
    height: 64,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  saveBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  memberBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInitials: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  memberName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  memberSub: {
    fontSize: 12,
    marginTop: 1,
  },
  infoCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: PawlySpacing.lg,
    gap: 10,
  },
  infoCardTitle: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  infoCardBody: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  versionPillBox: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    marginTop: 4,
  },
  versionPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 29, 32, 0.42)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 480,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PawlySpacing.xl,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 10,
    maxHeight: '86%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeIconBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 29, 32, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 370,
    borderRadius: 26,
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 12,
  },
  modalIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalBody: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  modalCancel: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalConfirm: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
