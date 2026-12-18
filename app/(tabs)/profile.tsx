import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  ChevronRight,
  CreditCard,
  LogOut,
  MessageCircle,
  Plus,
  QrCode,
  Settings,
  Users,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function ProfileTabScreen() {
  const insets = useSafeAreaInsets();
  const { user, pets, currentPlan, signOutMock } = usePetStore();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const activePets = pets.filter((p) => !p.archived);
  const lostPets = activePets.filter((p) => p.lostMode);

  const planLabel =
    currentPlan === 'family'
      ? 'Pawly Family'
      : currentPlan === 'plus'
      ? 'Pawly Plus'
      : 'Free Plan';

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    signOutMock();
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <View>
          <Text style={styles.subtitle}>Account & Settings</Text>
          <Text style={styles.title}>Profile</Text>
        </View>
        <SpringPressable
          style={styles.settingsBtn}
          onPress={() => router.push('/settings' as Href)}
        >
          <Settings size={19} color={PawlyColors.inkDark} />
        </SpringPressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Owner Summary Card */}
        <StaggerCard index={0}>
          <SpringPressable
            onPress={() => router.push('/settings/account' as Href)}
            style={[styles.ownerCard, PawlyShadow.floating]}
          >
            <View style={styles.ownerAvatar}>
              <Text style={styles.ownerInitials}>
                {user.displayName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.ownerName}>{user.displayName}</Text>
              <Text style={styles.ownerSub}>{user.householdName}</Text>
              <View style={styles.planPill}>
                <Text style={styles.planText}>{planLabel}</Text>
              </View>
            </View>
            <ChevronRight size={18} color="#ABA299" />
          </SpringPressable>
        </StaggerCard>

        {/* My Pets Carousel */}
        <StaggerCard index={1}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Pets ({activePets.length})</Text>
            <SpringPressable onPress={() => router.push('/pets' as Href)}>
              <Text style={styles.linkText}>Manage All</Text>
            </SpringPressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.petsCarousel}
          >
            {activePets.map((pet) => (
              <SpringPressable
                key={pet.id}
                onPress={() =>
                  router.push({ pathname: '/pets/[id]', params: { id: pet.id } })
                }
                style={[styles.petTile, PawlyShadow.card]}
              >
                <View style={styles.petTileStage}>
                  <PetAvatar
                    avatarUri={pet.avatarUri}
                    presetAvatar={pet.presetAvatar}
                    accentColor={pet.accentColor}
                    size={56}
                    ringWidth={2}
                    lostMode={pet.lostMode}
                  />
                </View>
                <Text style={styles.petTileName}>{pet.name}</Text>
                <Text style={styles.petTileBreed} numberOfLines={1}>
                  {pet.breed}
                </Text>
              </SpringPressable>
            ))}

            <SpringPressable
              onPress={() => router.push('/pets/new')}
              style={styles.addPetTile}
            >
              <View style={styles.addPetIcon}>
                <Plus size={20} color={PawlyColors.primary} />
              </View>
              <Text style={styles.addPetLabel}>Add Pet</Text>
            </SpringPressable>
          </ScrollView>
        </StaggerCard>

        {/* Unified Monochrome Menu Rows */}
        <StaggerCard index={2}>
          <View style={[styles.menuCard, PawlyShadow.card]}>
            {[
              {
                label: 'Service Chat',
                sub: 'Family, Vet, Pet Sitter & Support',
                icon: MessageCircle,
                route: '/chat' as const,
              },
              {
                label: 'Billing & Plans',
                sub: `${planLabel} • Smart Tag orders`,
                icon: CreditCard,
                route: '/billing/plans' as const,
              },
              {
                label: 'Vet Connect QR',
                sub: 'Share multi-pet medical timeline',
                icon: QrCode,
                route: '/safety/scan-qr' as const,
              },
              {
                label: 'Guest & Family Access',
                sub: 'Invite caregivers or sitters',
                icon: Users,
                route: '/care/invite-family' as const,
              },
              {
                label: 'App Settings',
                sub: 'Security, notifications, privacy & units',
                icon: Settings,
                route: '/settings' as const,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <SpringPressable
                  key={item.label}
                  onPress={() => router.push(item.route as Href)}
                  style={[styles.menuRow, idx > 0 && styles.menuDivider]}
                >
                  <View style={styles.menuIcon}>
                    <Icon size={18} color={PawlyColors.inkDark} strokeWidth={1.9} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text style={styles.menuSub}>{item.sub}</Text>
                  </View>
                  <ChevronRight size={18} color={PawlyColors.textMuted} />
                </SpringPressable>
              );
            })}
          </View>
        </StaggerCard>

        {/* Safe Log Out Button */}
        <StaggerCard index={3}>
          <SpringPressable
            onPress={() => setLogoutModalOpen(true)}
            style={styles.logoutBtn}
          >
            <LogOut size={17} color={PawlyColors.lostText} />
            <Text style={styles.logoutText}>Log Out</Text>
          </SpringPressable>
        </StaggerCard>
      </ScrollView>

      {/* Lost Mode-Aware Logout Modal */}
      <Modal
        visible={logoutModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setLogoutModalOpen(false)}
        >
          <Pressable style={[styles.modalCard, PawlyShadow.card]} onPress={() => {}}>
            <View
              style={[
                styles.modalIcon,
                {
                  backgroundColor:
                    lostPets.length > 0 ? PawlyColors.lostBg : PawlyColors.surfaceWarm,
                },
              ]}
            >
              {lostPets.length > 0 ? (
                <AlertTriangle size={24} color={PawlyColors.lostText} />
              ) : (
                <LogOut size={22} color={PawlyColors.primary} />
              )}
            </View>

            <Text style={styles.modalTitle}>
              {lostPets.length > 0 ? 'Lost Mode Is Still Active!' : 'Log out of Pawly?'}
            </Text>

            <Text style={styles.modalBody}>
              {lostPets.length > 0
                ? `${lostPets.map((p) => p.name).join(', ')} currently has Lost Mode enabled. If you log out on this device, you won't receive live push scan alerts until you sign back in.`
                : 'Your pets, Smart Tags, and Vet-verified medical records stay safely synced.'}
            </Text>

            <View style={styles.modalActions}>
              <SpringPressable
                style={styles.modalCancel}
                onPress={() => setLogoutModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Stay Signed In</Text>
              </SpringPressable>
              <SpringPressable
                style={styles.modalConfirm}
                onPress={handleConfirmLogout}
              >
                <Text style={styles.modalConfirmText}>Log Out</Text>
              </SpringPressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: PawlySpacing.lg, paddingBottom: 120 },
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: PawlyColors.inkDark,
    borderRadius: PawlyRadius.cardLg,
    padding: PawlySpacing.lg,
  },
  ownerAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerInitials: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  ownerName: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  ownerSub: { fontSize: 12.5, color: '#C7BFB7' },
  planPill: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: PawlyRadius.pill,
    backgroundColor: 'rgba(224, 122, 56, 0.2)',
  },
  planText: { fontSize: 11, fontWeight: '700', color: '#FFB87A' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: PawlyColors.textPrimary,
  },
  linkText: { fontSize: 13, fontWeight: '700', color: PawlyColors.primary },
  petsCarousel: { gap: 10 },
  petTile: {
    width: 118,
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: PawlyRadius.card,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  petTileStage: {
    width: '100%',
    height: 74,
    borderRadius: 14,
    backgroundColor: PawlyColors.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petTileName: { fontSize: 14, fontWeight: '700', color: PawlyColors.textPrimary },
  petTileBreed: { fontSize: 11, color: PawlyColors.textSecondary },
  addPetTile: {
    width: 102,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: PawlyRadius.card,
    backgroundColor: PawlyColors.surfaceWarm,
    borderWidth: 1,
    borderColor: PawlyColors.borderWarm,
  },
  addPetIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPetLabel: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.primary },
  menuCard: {
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    paddingHorizontal: PawlySpacing.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  menuDivider: { borderTopWidth: 1, borderTopColor: PawlyColors.border },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.textPrimary },
  menuSub: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 1 },
  logoutBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1,
    borderColor: '#FAD4D6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.lostText },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 27, 24, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: PawlyColors.surface,
    borderRadius: 26,
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 12,
  },
  modalIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
    textAlign: 'center',
  },
  modalBody: {
    fontSize: 13.5,
    lineHeight: 20,
    color: PawlyColors.textSecondary,
    textAlign: 'center',
  },
  modalActions: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 6 },
  modalCancel: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { fontSize: 14, fontWeight: '700', color: PawlyColors.textPrimary },
  modalConfirm: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
