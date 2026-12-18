import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import {
  BadgeCheck,
  Calendar,
  Heart,
  Home,
  MessageCircle,
  UserCheck,
  UserPlus,
} from 'lucide-react-native';
import { FullScreenSlideOverlay } from '@/components/FullScreenSlide';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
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

/**
 * Full-screen social-media style profile sheet for any Family Caregiver / Pet Sitter.
 */
export function CaregiverSocialSheet({ member, onClose }: CaregiverSocialSheetProps) {
  const {
    pets,
    user,
    activityFeed,
    settings,
    toggleFollowMember,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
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
            action: `joined ${user.householdName} as ${member.role} and synced Smart Tag alerts.`,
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

  return (
    <FullScreenSlideOverlay
      visible={Boolean(member)}
      direction="right-to-left"
      title={member?.name ?? 'Caregiver'}
      subtitle={handle}
      onClose={onClose}
    >
      {({ close }) =>
        member ? (
          <ScrollView
            style={[styles.scroll, { backgroundColor: palette.background }]}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Cover dissolving into page background */}
            <View style={styles.heroWrap}>
              <LinearGradient
                colors={[
                  member.color,
                  PawlyColors.primary200,
                  palette.background,
                ]}
                locations={[0, 0.56, 1]}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={styles.coverGrad}
              />

              <View style={styles.identityBlock}>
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

                <View style={{ flex: 1, gap: 3, paddingBottom: 4 }}>
                  <View style={styles.nameBadgeRow}>
                    <Text style={[styles.name, { color: palette.textPrimary }]}>
                      {member.name}
                    </Text>
                    <BadgeCheck size={17} color={PawlyColors.primaryPressed} />
                  </View>
                  <Text style={[styles.handleText, { color: palette.textSecondary }]}>
                    {handle} • {member.role}
                  </Text>
                </View>
              </View>

              <Text style={[styles.bio, { color: palette.textSecondary }]}>
                {member.bio ??
                  `${member.role} caring for ${user.householdName} pets with live Smart Tag alerts.`}
              </Text>

              <View style={styles.metaLine}>
                <View style={styles.metaItem}>
                  <Home size={13} color={palette.textMuted} />
                  <Text style={[styles.metaLabel, { color: palette.textMuted }]}>
                    {user.householdName}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Calendar size={13} color={palette.textMuted} />
                  <Text style={[styles.metaLabel, { color: palette.textMuted }]}>
                    {member.joinedLabel ?? 'Joined 2026'}
                  </Text>
                </View>
              </View>

              {/* Social Metrics Strip */}
              <View
                style={[
                  styles.statsBar,
                  {
                    backgroundColor: palette.surfaceMuted,
                    borderColor: palette.border,
                  },
                ]}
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
              </View>

              {/* Social Action Buttons */}
              <View style={styles.actionRow}>
                <SpringPressable
                  onPress={() => toggleFollowMember(member.id)}
                  style={[
                    styles.followBtn,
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
                    <UserCheck size={16} color={palette.textPrimary} />
                  ) : (
                    <UserPlus size={16} color="#FFFFFF" />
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
                    styles.messageBtn,
                    {
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <MessageCircle size={16} color={palette.textPrimary} />
                  <Text style={[styles.messageText, { color: palette.textPrimary }]}>
                    Message
                  </Text>
                </SpringPressable>
              </View>
            </View>

            {/* Caring For Pets */}
            <View style={styles.section}>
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
                        () => router.push({ pathname: '/pets/[id]', params: { id: pet.id } }),
                        260
                      );
                    }}
                    style={[
                      styles.petChipCard,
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
                      accentColor={pet.accentColor}
                      size={40}
                      ringWidth={2}
                      lostMode={pet.lostMode}
                    />
                    <View>
                      <Text style={[styles.petChipName, { color: palette.textPrimary }]}>
                        {pet.name}
                      </Text>
                      <Text style={[styles.petChipBreed, { color: palette.textSecondary }]}>
                        {pet.breed}
                      </Text>
                    </View>
                  </SpringPressable>
                ))}
              </ScrollView>
            </View>

            {/* Care Feed Posts */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
                Care Activity Feed
              </Text>
              <View style={{ gap: 10 }}>
                {postsToRender.map((post) => {
                  const pet = activePets.find((p) => p.id === post.petId);
                  const liked = Boolean(likedPostIds[post.id]);
                  const likeCount = (liked ? 1 : 0) + 4;
                  return (
                    <View
                      key={post.id}
                      style={[
                        styles.postCard,
                        PawlyShadow.card,
                        {
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                        },
                      ]}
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
                          <Text style={[styles.postAuthor, { color: palette.textPrimary }]}>
                            {member.name}
                          </Text>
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
                            size={15}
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
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        ) : null
      }
    </FullScreenSlideOverlay>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 44, gap: 18 },
  heroWrap: { gap: 12 },
  coverGrad: {
    height: 112,
    width: '100%',
  },
  identityBlock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingHorizontal: PawlySpacing.lg,
    marginTop: -44,
  },
  avatarRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  handleText: {
    fontSize: 13,
    fontWeight: '500',
  },
  bio: {
    paddingHorizontal: PawlySpacing.lg,
    fontSize: 13.5,
    lineHeight: 20,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
    paddingHorizontal: PawlySpacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statsBar: {
    marginHorizontal: PawlySpacing.lg,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 16,
    fontWeight: '700',
  },
  statKey: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  statSep: {
    width: 1,
    height: 26,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: PawlySpacing.lg,
  },
  followBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  followText: {
    fontSize: 14,
    fontWeight: '700',
  },
  messageBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  messageText: {
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: PawlySpacing.lg,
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
  petChipCard: {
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
    gap: 10,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAvatarText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  postAuthor: {
    fontSize: 14,
    fontWeight: '700',
  },
  postTime: {
    fontSize: 11.5,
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
    fontSize: 13.5,
    lineHeight: 19.5,
  },
  postFooter: {
    borderTopWidth: 1,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
  },
  likeCount: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});

export default CaregiverSocialSheet;
