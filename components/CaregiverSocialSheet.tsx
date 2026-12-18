import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Heart,
  Home,
  Mail,
  MessageCircle,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react-native';
import { FullScreenSlideOverlay } from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { PetAvatar } from '@/components/PetAvatar';
import { SlidingPillTabs, SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { FamilyMember, usePetStore } from '@/store/usePetStore';

interface CaregiverSocialSheetProps {
  member: FamilyMember | null;
  onClose: () => void;
}

type SocialSectionTab = 'feed' | 'about';

function CaregiverCoverMotif() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
        {/* Decorative soft orbital curves */}
        <Circle
          cx="328"
          cy="44"
          r="92"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.2"
          fill="none"
        />
        <Circle
          cx="328"
          cy="44"
          r="128"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          fill="none"
        />
        <Circle
          cx="58"
          cy="148"
          r="74"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
          fill="none"
        />

        {/* Floating paw prints */}
        <Path
          d="M60 66c-4 0-7.5 3.2-7.5 6.8 0 2.3 1.7 3.9 4 3.9 1.3 0 2.3-.5 3.5-.5s2.2.5 3.5.5c2.3 0 4-1.6 4-3.9 0-3.6-3.5-6.8-7.5-6.8z"
          fill="rgba(255,255,255,0.18)"
        />
        <Circle cx="52" cy="61" r="2.7" fill="rgba(255,255,255,0.18)" />
        <Circle cx="58.5" cy="57" r="2.8" fill="rgba(255,255,255,0.18)" />
        <Circle cx="65.5" cy="58.5" r="2.7" fill="rgba(255,255,255,0.18)" />
        <Circle cx="70" cy="64" r="2.5" fill="rgba(255,255,255,0.18)" />

        <Circle cx="304" cy="96" r="3" fill="rgba(255,255,255,0.22)" />
        <Circle cx="312" cy="91" r="3.2" fill="rgba(255,255,255,0.22)" />
        <Circle cx="320" cy="93" r="3" fill="rgba(255,255,255,0.22)" />
        <Circle cx="325" cy="100" r="2.8" fill="rgba(255,255,255,0.22)" />
        <Ellipse cx="314" cy="108" rx="8.5" ry="6.2" fill="rgba(255,255,255,0.22)" />
      </Svg>
    </View>
  );
}

/**
 * Full-screen social-media style caregiver profile with full-bleed layered cover backdrop,
 * interactive Follow / Like reactions, pet assignments, and activity feed.
 */
export function CaregiverSocialSheet({ member, onClose }: CaregiverSocialSheetProps) {
  const insets = useSafeAreaInsets();
  const {
    pets,
    user,
    careTasks,
    activityFeed,
    settings,
    toggleFollowMember,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = palette.mode === 'dark';

  const [sectionTab, setSectionTab] = useState<SocialSectionTab>('feed');
  const [likedPostIds, setLikedPostIds] = useState<Record<string, boolean>>({});

  const activePets = pets.filter((p) => !p.archived);
  const caredPets = member
    ? member.petScope === 'all'
      ? activePets
      : activePets.filter((p) => member.petScope.includes(p.id))
    : [];

  const memberPosts = member
    ? activityFeed.filter((item) => item.actorName === member.name)
    : [];

  const postsToRender =
    member && memberPosts.length > 0
      ? memberPosts
      : member
      ? [
          {
            id: `fallback-${member.id}`,
            actorName: member.name,
            petId: caredPets[0]?.id ?? activePets[0]?.id ?? 'pet-bo',
            action: `joined ${user.householdName} as ${member.role} and keeps Smart Tag notifications synced.`,
            timestamp: member.joinedLabel ?? 'Recently',
          },
        ]
      : [];

  const handle =
    member?.handle ??
    `@${(member?.name ?? 'caregiver').toLowerCase().replace(/[^a-z0-9]/g, '')}`;

  const followers = member?.followersCount ?? 14;
  const isFollowing = Boolean(member?.isFollowing);

  const toggleLike = (postId: string) => {
    setLikedPostIds((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const coverHeight = 200 + Math.max(insets.top, 14);

  const coverGradientColors = isDark
    ? ([
        '#9B4D1C',
        '#C76A2E',
        member?.color ?? PawlyColors.primary500,
        '#2A1C16',
        palette.background,
      ] as const)
    : ([
        '#DF6D27',
        '#F59245',
        '#F8B683',
        '#FDE9DA',
        palette.background,
      ] as const);

  const bottomFadeColors = isDark
    ? ([
        'rgba(14,14,17,0)',
        'rgba(14,14,17,0.22)',
        'rgba(14,14,17,0.68)',
        palette.background,
      ] as const)
    : ([
        'rgba(255,255,255,0)',
        'rgba(255,255,255,0.2)',
        'rgba(255,255,255,0.66)',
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

  const assignedTasks = careTasks.filter((task) =>
    task.petIds.some((pid) => caredPets.some((cp) => cp.id === pid))
  );

  return (
    <FullScreenSlideOverlay
      visible={Boolean(member)}
      direction="right-to-left"
      onClose={onClose}
    >
      {({ close }) =>
        member ? (
          <View style={[styles.screen, { backgroundColor: palette.background }]}>
            <PawlyAmbientBackground />
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.content}
              contentInsetAdjustmentBehavior="never"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {/* Full-bleed Multi-layered Cover Backdrop */}
              <View style={[styles.coverStage, { height: coverHeight }]}>
                <LinearGradient
                  colors={coverGradientColors}
                  locations={[0, 0.25, 0.52, 0.78, 1]}
                  start={{ x: 0.12, y: 0 }}
                  end={{ x: 0.88, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />

                {/* Glowing ambient orbs */}
                <View style={[styles.orbPrimary, orbBlurStyle]} pointerEvents="none" />
                <View style={[styles.orbAccent, orbBlurStyle]} pointerEvents="none" />
                <View style={[styles.orbWarm, orbBlurStyle]} pointerEvents="none" />

                <CaregiverCoverMotif />

                {/* Stepped atmospheric mist dissolve into background */}
                <View style={[styles.mistBand1, blurLayer1]} pointerEvents="none" />
                <View style={[styles.mistBand2, blurLayer2]} pointerEvents="none" />
                <LinearGradient
                  colors={bottomFadeColors}
                  locations={[0, 0.28, 0.68, 1]}
                  style={styles.coverBottomDissolve}
                  pointerEvents="none"
                />

                {/* Floating translucent navigation bar inside cover */}
                <View
                  style={[
                    styles.floatingHeader,
                    { paddingTop: Math.max(insets.top, 14) + 6 },
                  ]}
                >
                  <SpringPressable
                    onPress={close}
                    style={styles.floatingBackBtn}
                    accessibilityLabel="Go back"
                  >
                    <ArrowLeft size={19} color="#FFFFFF" strokeWidth={2.2} />
                  </SpringPressable>

                  <View style={styles.floatingHandleChip}>
                    <Text style={styles.floatingHandleText}>{handle}</Text>
                  </View>

                  <View style={styles.floatingRightPill}>
                    <Sparkles size={13} color="#FFFFFF" />
                    <Text style={styles.floatingRightText}>{member.role}</Text>
                  </View>
                </View>
              </View>

              {/* Hero Identity Overlapping Cover */}
              <View style={styles.heroBody}>
                <View style={styles.avatarAndActions}>
                  <View style={styles.avatarAnchor}>
                    <View
                      style={[
                        styles.avatarRing,
                        PawlyShadow.floating,
                        {
                          backgroundColor: member.color,
                          borderColor: palette.background,
                        },
                      ]}
                    >
                      <Text style={styles.avatarInitials}>{member.avatarInitials}</Text>
                    </View>
                    <View
                      style={[
                        styles.onlineDot,
                        { borderColor: palette.background },
                      ]}
                    />
                  </View>

                  {/* Compact Action Buttons aligned next to avatar */}
                  <View style={styles.topActionRow}>
                    <SpringPressable
                      onPress={() => toggleFollowMember(member.id)}
                      style={[
                        styles.followPillBtn,
                        isFollowing
                          ? {
                              backgroundColor: palette.surfaceMuted,
                              borderWidth: 1,
                              borderColor: palette.border,
                            }
                          : { backgroundColor: PawlyColors.primary },
                      ]}
                    >
                      {isFollowing ? (
                        <UserCheck size={15} color={palette.textPrimary} />
                      ) : (
                        <UserPlus size={15} color="#FFFFFF" />
                      )}
                      <Text
                        style={[
                          styles.followText,
                          { color: isFollowing ? palette.textPrimary : '#FFFFFF' },
                        ]}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </Text>
                    </SpringPressable>

                    <SpringPressable
                      onPress={() => {
                        close();
                        setTimeout(() => router.push('/chat/room-family' as Href), 260);
                      }}
                      style={[
                        styles.messageIconBtn,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                        },
                      ]}
                      accessibilityLabel={`Message ${member.name}`}
                    >
                      <MessageCircle size={18} color={palette.textPrimary} />
                    </SpringPressable>
                  </View>
                </View>

                <View style={styles.nameBlock}>
                  <View style={styles.nameBadgeRow}>
                    <Text style={[styles.name, { color: palette.textPrimary }]}>
                      {member.name}
                    </Text>
                    <BadgeCheck size={18} color={PawlyColors.primaryPressed} />
                  </View>
                  <Text style={[styles.handleSub, { color: palette.textSecondary }]}>
                    {handle} • {user.householdName}
                  </Text>
                </View>

                <Text style={[styles.bio, { color: palette.textSecondary }]}>
                  {member.bio ??
                    `${member.role} caring for ${user.householdName} pets with live Smart Tag alerts.`}
                </Text>

                {/* Social Stats Strip */}
                <GlassSurface
                  variant="card"
                  borderRadius={PawlyRadius.card}
                  contentStyle={[styles.statsCard, { borderWidth: 0 }]}
                >
                  <View style={styles.statCell}>
                    <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                      {caredPets.length}
                    </Text>
                    <Text style={[styles.statKey, { color: palette.textSecondary }]}>
                      Pets Cared
                    </Text>
                  </View>
                  <View style={[styles.statSep, { backgroundColor: palette.border }]} />
                  <View style={styles.statCell}>
                    <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                      {postsToRender.length}
                    </Text>
                    <Text style={[styles.statKey, { color: palette.textSecondary }]}>
                      Updates
                    </Text>
                  </View>
                  <View style={[styles.statSep, { backgroundColor: palette.border }]} />
                  <View style={styles.statCell}>
                    <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                      {followers}
                    </Text>
                    <Text style={[styles.statKey, { color: palette.textSecondary }]}>
                      Followers
                    </Text>
                  </View>
                </GlassSurface>

                {/* Caring For Highlights */}
                <View style={styles.sectionBlock}>
                  <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                    Caring For
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.petsRow}
                  >
                    {caredPets.map((pet) => (
                      <SpringPressable
                        key={pet.id}
                        onPress={() => {
                          close();
                          setTimeout(
                            () =>
                              router.push({
                                pathname: '/pets/[id]',
                                params: { id: pet.id },
                              }),
                            260
                          );
                        }}
                        scaleTo={0.95}
                      >
                        <GlassSurface
                          variant="card"
                          borderRadius={18}
                          contentStyle={[styles.petCard, { borderWidth: 0 }]}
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
                          <View style={{ flex: 1 }}>
                            <Text
                              style={[styles.petChipName, { color: palette.textPrimary }]}
                              numberOfLines={1}
                            >
                              {pet.name}
                            </Text>
                            <Text
                              style={[styles.petChipBreed, { color: palette.textSecondary }]}
                              numberOfLines={1}
                            >
                              {pet.breed}
                            </Text>
                          </View>
                        </GlassSurface>
                      </SpringPressable>
                    ))}
                  </ScrollView>
                </View>

                {/* Feed / Care Info Tabs */}
                <SlidingPillTabs
                  options={[
                    { key: 'feed', label: 'Care Feed' },
                    { key: 'about', label: 'Care Profile' },
                  ]}
                  value={sectionTab}
                  onChange={setSectionTab}
                />

                {sectionTab === 'feed' ? (
                  <View style={{ gap: 12 }}>
                    {postsToRender.map((post) => {
                      const pet = activePets.find((p) => p.id === post.petId);
                      const liked = Boolean(likedPostIds[post.id]);
                      const likeCount = (liked ? 1 : 0) + 6;
                      return (
                        <GlassSurface
                          key={post.id}
                          variant="card"
                          borderRadius={PawlyRadius.card}
                          contentStyle={[styles.postCard, { borderWidth: 0 }]}
                        >
                          <View style={styles.postHeader}>
                            <View
                              style={[
                                styles.postAvatar,
                                { backgroundColor: member.color },
                              ]}
                            >
                              <Text style={styles.postAvatarText}>
                                {member.avatarInitials}
                              </Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <View style={styles.postAuthorLine}>
                                <Text
                                  style={[styles.postAuthor, { color: palette.textPrimary }]}
                                >
                                  {member.name}
                                </Text>
                                <BadgeCheck size={14} color={PawlyColors.primaryPressed} />
                              </View>
                              <Text style={[styles.postTime, { color: palette.textMuted }]}>
                                {handle} • {post.timestamp}
                              </Text>
                            </View>
                            {pet && (
                              <View
                                style={[
                                  styles.postPetPill,
                                  { backgroundColor: palette.primary50 },
                                ]}
                              >
                                <Text style={styles.postPetText}>{pet.name}</Text>
                              </View>
                            )}
                          </View>

                          <Text style={[styles.postBody, { color: palette.textPrimary }]}>
                            {member.name} {post.action}
                          </Text>

                          <View
                            style={[
                              styles.postFooter,
                              { borderTopColor: palette.border },
                            ]}
                          >
                            <SpringPressable
                              onPress={() => toggleLike(post.id)}
                              style={styles.likeBtn}
                            >
                              <Heart
                                size={16}
                                color={
                                  liked ? PawlyColors.lostBorder : palette.textSecondary
                                }
                                fill={liked ? PawlyColors.lostBorder : 'transparent'}
                              />
                              <Text
                                style={[
                                  styles.likeCount,
                                  {
                                    color: liked
                                      ? PawlyColors.lostBorder
                                      : palette.textSecondary,
                                  },
                                ]}
                              >
                                {likeCount}
                              </Text>
                            </SpringPressable>

                            <View style={styles.verifiedPostPill}>
                              <CheckCircle2
                                size={14}
                                color={palette.vetVerifiedText}
                              />
                              <Text
                                style={[
                                  styles.verifiedPostText,
                                  { color: palette.vetVerifiedText },
                                ]}
                              >
                                Household Log
                              </Text>
                            </View>
                          </View>
                        </GlassSurface>
                      );
                    })}
                  </View>
                ) : (
                  <GlassSurface
                    variant="card"
                    borderRadius={PawlyRadius.card}
                    contentStyle={[styles.aboutCard, { borderWidth: 0 }]}
                  >
                    <View style={styles.aboutRow}>
                      <Home size={16} color={PawlyColors.primaryPressed} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.aboutLabel, { color: palette.textMuted }]}>
                          Household
                        </Text>
                        <Text style={[styles.aboutValue, { color: palette.textPrimary }]}>
                          {user.householdName} • {member.role}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.aboutRow,
                        styles.aboutDivider,
                        { borderTopColor: palette.border },
                      ]}
                    >
                      <Mail size={16} color={PawlyColors.primaryPressed} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.aboutLabel, { color: palette.textMuted }]}>
                          Caregiver Contact
                        </Text>
                        <Text style={[styles.aboutValue, { color: palette.textPrimary }]}>
                          {member.email}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.aboutRow,
                        styles.aboutDivider,
                        { borderTopColor: palette.border },
                      ]}
                    >
                      <Calendar size={16} color={PawlyColors.primaryPressed} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.aboutLabel, { color: palette.textMuted }]}>
                          Shared Routine Coverage
                        </Text>
                        <Text style={[styles.aboutValue, { color: palette.textPrimary }]}>
                          {assignedTasks.length} active daily routines •{' '}
                          {member.joinedLabel ?? 'Joined 2026'}
                        </Text>
                      </View>
                    </View>
                  </GlassSurface>
                )}
              </View>
            </ScrollView>
          </View>
        ) : null
      }
    </FullScreenSlideOverlay>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingBottom: 46 },
  coverStage: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  orbPrimary: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    top: -65,
    right: -50,
  },
  orbAccent: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(253, 214, 178, 0.34)',
    bottom: 20,
    left: -38,
  },
  orbWarm: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(245, 146, 69, 0.3)',
    top: 38,
    left: '36%',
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
  coverBottomDissolve: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -2,
    height: 112,
  },
  floatingHeader: {
    paddingHorizontal: PawlySpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  floatingBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(30, 29, 32, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingHandleChip: {
    flex: 1,
    alignItems: 'flex-start',
  },
  floatingHandleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  floatingRightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: 'rgba(30, 29, 32, 0.24)',
  },
  floatingRightText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroBody: {
    paddingHorizontal: PawlySpacing.lg,
    gap: 16,
    marginTop: -46,
  },
  avatarAndActions: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  avatarAnchor: {
    position: 'relative',
  },
  avatarRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 27,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  onlineDot: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#2B8A3E',
    borderWidth: 3,
  },
  topActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 4,
  },
  followPillBtn: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  followText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  messageIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameBlock: {
    gap: 2,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  handleSub: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  bio: {
    fontSize: 14,
    lineHeight: 20.5,
  },
  statsCard: {
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 17,
    fontWeight: '700',
  },
  statKey: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  statSep: {
    width: 1,
    height: 28,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  petsRow: {
    gap: 10,
    paddingVertical: 2,
  },
  petCard: {
    width: 156,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
  },
  petChipName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  petChipBreed: {
    fontSize: 11.5,
  },
  postCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    padding: PawlySpacing.md,
    gap: 11,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAvatarText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  postAuthorLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  postAuthor: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  postTime: {
    fontSize: 11.5,
    marginTop: 1,
  },
  postPetPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: PawlyRadius.pill,
  },
  postPetText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  postBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  postFooter: {
    borderTopWidth: 1,
    paddingTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  likeCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  verifiedPostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  verifiedPostText: {
    fontSize: 12,
    fontWeight: '600',
  },
  aboutCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 6,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  aboutDivider: {
    borderTopWidth: 1,
  },
  aboutLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  aboutValue: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
});

export default CaregiverSocialSheet;
