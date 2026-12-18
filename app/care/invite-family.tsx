/* Lucian UX/UI Prompt #473 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#473 */
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { Check, Copy, Link2, ShieldCheck, Users } from 'lucide-react-native';
import { TopSheetSlide } from '@/components/TopSheetSlide';
import { PetAvatar } from '@/components/PetAvatar';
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

type InviteRole = 'Co-Caregiver' | 'Pet Sitter';
type PetAccessScope = 'all' | 'custom';

const ROLE_OPTIONS: PawlySelectOption<InviteRole>[] = [
  { key: 'Co-Caregiver', label: 'Co-Caregiver' },
  { key: 'Pet Sitter', label: 'Pet Sitter' },
];

function InviteFamilyFormBody() {
  const { pets, user, familyMembers, settings, inviteFamilyMember } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const activePets = pets.filter((p) => !p.archived);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InviteRole>('Co-Caregiver');
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [scope, setScope] = useState<PetAccessScope>('all');
  const [customPetIds, setCustomPetIds] = useState<string[]>(
    activePets[0] ? [activePets[0].id] : []
  );
  const [focusedField, setFocusedField] = useState<'name' | 'email' | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const previewInitials = useMemo(() => {
    const src = name.trim() || email.trim();
    if (!src) return '+';
    const parts = src.split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return src.slice(0, 2).toUpperCase();
  }, [name, email]);

  const toggleCustomPet = (id: string) => {
    setCustomPetIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleCopyInviteLink = () => {
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleInvite = () => {
    if (sentSuccess) return;
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setEmailError('That does not look like a valid email address.');
      return false;
    }

    const cleanName = name.trim() || 'Minh Vo';
    const cleanEmail = trimmedEmail || 'minh@pawly.app';
    const chosenPetScope: 'all' | string[] =
      scope === 'all'
        ? 'all'
        : customPetIds.length > 0
        ? customPetIds
        : activePets[0]
        ? [activePets[0].id]
        : ['pet-bo'];

    const palettePool = [
      PawlyColors.petAccents.mit,
      PawlyColors.primaryPressed,
      PawlyColors.petAccents.soc,
    ];

    inviteFamilyMember({
      name: cleanName,
      email: cleanEmail,
      role,
      petScope: chosenPetScope,
      avatarInitials: previewInitials === '+' ? 'MV' : previewInitials,
      color: palettePool[familyMembers.length % palettePool.length],
      status: 'pending',
    });

    setSentSuccess(true);
    return true;
  };

  const handleInviteFromBottom = () => {
    const ok = handleInvite();
    if (ok !== false) {
      setTimeout(() => {
        if (router.canGoBack()) {
          router.back();
        }
      }, 450);
    }
  };

  return (
    <TopSheetSlide title="Invite Family" onDone={handleInvite}>
      <View style={[styles.screen, { backgroundColor: 'transparent' }]}>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Household Stack Preview (Lucian #473) */}
        <View
          style={[
            styles.previewBanner,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.previewTextCol}>
            <Text style={[styles.previewTitle, { color: palette.textPrimary }]}>
              {user.householdName}
            </Text>
            <Text style={[styles.previewSub, { color: palette.textSecondary }]}>
              {familyMembers.length} active • Inviting as {role}
            </Text>
          </View>

          <View style={styles.avatarStackRow}>
            {familyMembers.slice(0, 3).map((m, idx) => (
              <View
                key={m.id}
                style={[
                  styles.stackCircle,
                  {
                    backgroundColor: m.color,
                    borderColor: palette.surface,
                  },
                  idx > 0 && { marginLeft: -8 },
                ]}
              >
                <Text style={styles.stackInitials}>{m.avatarInitials}</Text>
              </View>
            ))}

            <Animated.View
              entering={ZoomIn.springify().damping(14)}
              style={[
                styles.stackCircle,
                styles.incomingCircle,
                {
                  borderColor: palette.surface,
                  backgroundColor:
                    name.trim() || email.trim()
                      ? PawlyColors.primaryPressed
                      : palette.surfaceWarm,
                },
              ]}
            >
              <Text
                style={[
                  styles.stackInitials,
                  !(name.trim() || email.trim()) && {
                    color: PawlyColors.primaryPressed,
                  },
                ]}
              >
                {previewInitials}
              </Text>
            </Animated.View>
          </View>
        </View>

        {/* Form Card */}
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Caregiver Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder="e.g. Minh Vo"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor:
                    focusedField === 'name'
                      ? PawlyColors.primary
                      : palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Email Address
            </Text>
            <TextInput
              value={email}
              onChangeText={(txt) => {
                setEmail(txt);
                if (emailError) setEmailError(null);
              }}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              placeholder="minh@pawly.app"
              placeholderTextColor={palette.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor: emailError
                    ? PawlyColors.lostBorder
                    : focusedField === 'email'
                    ? PawlyColors.primary
                    : palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
            {emailError ? (
              <Animated.Text entering={FadeIn.duration(160)} style={styles.errorText}>
                {emailError}
              </Animated.Text>
            ) : null}
          </View>

          {/* Role Dropdown (Lucian #031) */}
          <PawlySelect
            label="Role"
            options={ROLE_OPTIONS}
            value={role}
            open={roleDropdownOpen}
            onToggleOpen={() => setRoleDropdownOpen((o) => !o)}
            onChange={setRole}
          />

          <View
            style={[
              styles.permissionHintBox,
              { backgroundColor: palette.surfaceMuted },
            ]}
          >
            <ShieldCheck size={15} color={PawlyColors.primaryPressed} />
            <Text style={[styles.permissionHintText, { color: palette.textSecondary }]}>
              {role === 'Co-Caregiver'
                ? 'Can check off tasks, edit routines, and receive instant Lost Mode alerts.'
                : 'Can view and check off daily routines only for assigned pets.'}
            </Text>
          </View>

          {/* Pet Access Scope (All vs Multi-Pet Selection) */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Pet Access
            </Text>
            <SlidingPillTabs
              options={[
                { key: 'all', label: `All Pets (${activePets.length})` },
                { key: 'custom', label: 'Select Pets' },
              ]}
              value={scope}
              onChange={setScope}
            />

            {scope === 'custom' && (
              <Animated.View
                entering={FadeIn.duration(180)}
                style={styles.customPetGrid}
              >
                {activePets.map((pet) => {
                  const active = customPetIds.includes(pet.id);
                  return (
                    <SpringPressable
                      key={pet.id}
                      onPress={() => toggleCustomPet(pet.id)}
                      style={[
                        styles.petAccessPill,
                        {
                          backgroundColor: active
                            ? palette.surfaceWarm
                            : palette.background,
                          borderColor: active
                            ? PawlyColors.primary
                            : palette.border,
                        },
                      ]}
                    >
                      <PetAvatar
                        avatarUri={pet.avatarUri}
                        presetAvatar={pet.presetAvatar}
                        avatarIcon={pet.avatarIcon}
                        accentColor={active ? PawlyColors.primary : pet.accentColor}
                        size={28}
                        ringWidth={1.6}
                      />
                      <Text
                        style={[
                          styles.petAccessName,
                          {
                            color: active
                              ? PawlyColors.primaryPressed
                              : palette.textPrimary,
                          },
                        ]}
                      >
                        {pet.name}
                      </Text>
                      {active && (
                        <View style={styles.petCheckMini}>
                          <Check size={10} color="#FFFFFF" strokeWidth={3} />
                        </View>
                      )}
                    </SpringPressable>
                  );
                })}
              </Animated.View>
            )}
          </View>

          {/* Share Invite Link Strip */}
          <View
            style={[
              styles.linkRow,
              { backgroundColor: palette.surfaceMuted, borderColor: palette.border },
            ]}
          >
            <Link2 size={15} color={palette.textSecondary} />
            <Text
              style={[styles.linkUrl, { color: palette.textSecondary }]}
              numberOfLines={1}
            >
              pawly.app/join/tran-family
            </Text>
            <SpringPressable
              onPress={handleCopyInviteLink}
              style={[
                styles.copyBtn,
                {
                  backgroundColor: copiedLink
                    ? palette.vetVerifiedText
                    : palette.surface,
                  borderColor: copiedLink
                    ? palette.vetVerifiedText
                    : palette.border,
                },
              ]}
            >
              {copiedLink ? (
                <Check size={12.5} color="#FFFFFF" strokeWidth={2.8} />
              ) : (
                <Copy size={12.5} color={palette.textPrimary} />
              )}
              <Text
                style={[
                  styles.copyBtnText,
                  { color: copiedLink ? '#FFFFFF' : palette.textPrimary },
                ]}
              >
                {copiedLink ? 'Copied' : 'Copy'}
              </Text>
            </SpringPressable>
          </View>

          <SpringPressable
            style={[
              styles.saveBtn,
              PawlyShadow.floating,
              sentSuccess && { backgroundColor: palette.vetVerifiedText },
            ]}
            onPress={handleInviteFromBottom}
          >
            {sentSuccess ? (
              <View style={styles.sentRow}>
                <Check size={17} color="#FFFFFF" strokeWidth={3} />
                <Text style={styles.saveText}>Invite Sent</Text>
              </View>
            ) : (
              <View style={styles.sentRow}>
                <Users size={16} color="#FFFFFF" />
                <Text style={styles.saveText}>Send Family Invite</Text>
              </View>
            )}
          </SpringPressable>
        </View>
      </ScrollView>
      </View>
    </TopSheetSlide>
  );
}

export default function InviteFamilyScreen() {
  return <InviteFamilyFormBody />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: 14, paddingBottom: 48 },
  previewBanner: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  previewTextCol: {
    flex: 1,
    gap: 2,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  previewSub: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  avatarStackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incomingCircle: {
    marginLeft: -8,
  },
  stackInitials: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: { gap: 7 },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    height: 46,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: PawlyColors.lostText,
  },
  permissionHintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  permissionHintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
  customPetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  petAccessPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 11,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
  },
  petAccessName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  petCheckMini: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 12,
    paddingRight: 6,
    height: 44,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
  },
  linkUrl: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 11,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
  },
  copyBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  saveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  sentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  saveText: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
});
