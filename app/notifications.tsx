/* Lucian UX/UI Prompt #044 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#044 */
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  ChevronDown,
  ShieldAlert,
  Users,
} from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import { SwipeableTaskRow } from '@/components/SwipeableTaskRow';
import { FloatingUndoToast } from '@/components/FloatingUndoToast';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlySpacing,
} from '@/constants/theme';
import { NotificationItem, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

/**
 * Fast-expanding notification accordion card with bidirectional swipe-to-delete droplet.
 */
function NotificationAccordionCard({
  item,
  isExpanded,
  isDark,
  onToggle,
  onDelete,
}: {
  item: NotificationItem;
  isExpanded: boolean;
  isDark: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const rotation = useSharedValue(isExpanded ? 180 : 0);

  useEffect(() => {
    rotation.value = withSpring(isExpanded ? 180 : 0, {
      damping: 22,
      stiffness: 460,
      mass: 0.45,
    });
  }, [isExpanded, rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const Icon =
    item.type === 'alert'
      ? ShieldAlert
      : item.type === 'warning'
      ? AlertTriangle
      : Bell;
  const iconColor =
    item.type === 'alert'
      ? PawlyColors.lostText
      : item.type === 'warning'
      ? PawlyColors.primary
      : isDark
      ? '#FFFFFF'
      : PawlyColors.inkDark;

  return (
    <SwipeableTaskRow
      onDelete={onDelete}
      dropletColor={isDark ? 'rgba(32, 32, 40, 0.80)' : 'rgba(255, 255, 255, 0.76)'}
    >
      <Animated.View
        layout={LinearTransition.springify().damping(28).stiffness(440)}
      >
        <GlassSurface
          variant="card"
          borderRadius={PawlyRadius.card}
          bordered={false}
        >
          <SpringPressable
            onPress={() => {
              triggerHaptic('selection');
              onToggle();
            }}
            style={styles.notifCardInner}
            scaleTo={0.98}
          >
            <Icon size={18} color={iconColor} />
            <View style={{ flex: 1, gap: 3 }}>
              <View style={styles.rowTop}>
                <Text
                  style={[
                    styles.rowTitle,
                    { color: isDark ? '#FFFFFF' : PawlyColors.textPrimary },
                    !item.read && styles.rowTitleUnread,
                  ]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text style={styles.time}>{item.timestamp}</Text>
              </View>

              {!isExpanded ? (
                <Text style={styles.rowBody} numberOfLines={1}>
                  {item.body}
                </Text>
              ) : (
                <Animated.Text
                  entering={FadeIn.duration(110)}
                  style={[
                    styles.rowBodyExpanded,
                    { color: isDark ? '#EAEAEF' : PawlyColors.textPrimary },
                  ]}
                >
                  {item.body}
                </Animated.Text>
              )}
            </View>

            <View style={styles.rightMeta}>
              {!item.read && <View style={styles.unreadDot} />}
              <Animated.View style={chevronStyle}>
                <ChevronDown size={16} color={PawlyColors.neutral50} />
              </Animated.View>
            </View>
          </SpringPressable>
        </GlassSurface>
      </Animated.View>
    </SwipeableTaskRow>
  );
}

export default function NotificationsInboxScreen() {
  const {
    pets,
    notificationsInbox,
    activityFeed,
    settings,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    restoreNotification,
  } = usePetStore();

  const palette = getPawlyPalette(settings.themeMode);
  const isDark = palette.mode === 'dark';

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [undoItem, setUndoItem] = useState<{
    item: NotificationItem;
    index: number;
    stamp: number;
  } | null>(null);

  const lostPets = pets.filter((p) => p.lostMode && !p.archived);

  const handleToggleItem = (item: NotificationItem) => {
    if (!item.read) {
      markNotificationRead(item.id);
    }
    setExpandedId((prev) => (prev === item.id ? null : item.id));
  };

  const handleDeleteItem = (item: NotificationItem) => {
    const idx = notificationsInbox.findIndex((n) => n.id === item.id);
    if (expandedId === item.id) {
      setExpandedId(null);
    }
    deleteNotification(item.id);
    setUndoItem({ item, index: idx, stamp: Date.now() });
  };

  const handleUndoDelete = () => {
    if (!undoItem) return;
    restoreNotification(undoItem.item, undoItem.index);
    setUndoItem(null);
  };

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <PawlyAmbientBackground />
        <ScreenHeader title="Notifications" />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Live Critical Lost Mode Alert */}
          {lostPets.length > 0 && (
            <StaggerCard index={0}>
              <SpringPressable
                onPress={() => router.push('/(tabs)/safety')}
                style={styles.criticalAlert}
              >
                <ShieldAlert size={20} color={PawlyColors.lostText} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.criticalTitle}>
                    Lost Mode Active: {lostPets.map((p) => p.name).join(', ')}
                  </Text>
                  <Text style={styles.criticalSub}>Tap to manage tag alerts</Text>
                </View>
              </SpringPressable>
            </StaggerCard>
          )}

          {/* Section Header: Seen all aligned parallel with Alerts & Warnings */}
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
              Alerts & Warnings
            </Text>
            <SpringPressable
              onPress={() => {
                triggerHaptic('success');
                markAllNotificationsRead();
              }}
              style={styles.seenAllBtn}
            >
              <CheckCheck size={15} color={PawlyColors.primary} />
              <Text style={styles.seenAllText}>Seen all</Text>
            </SpringPressable>
          </View>

          {notificationsInbox.length > 0 ? (
            <View style={styles.cardsGap}>
              {notificationsInbox.map((item) => (
                <NotificationAccordionCard
                  key={item.id}
                  item={item}
                  isExpanded={expandedId === item.id}
                  isDark={isDark}
                  onToggle={() => handleToggleItem(item)}
                  onDelete={() => handleDeleteItem(item)}
                />
              ))}
            </View>
          ) : (
            <GlassSurface variant="card" borderRadius={PawlyRadius.card}>
              <View style={styles.emptyWrap}>
                <Bell size={20} color={palette.textMuted} />
                <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
                  No notifications
                </Text>
              </View>
            </GlassSurface>
          )}

          {/* Family Activity */}
          <Text style={[styles.sectionTitle, { color: palette.textPrimary, marginTop: 4 }]}>
            Family Activity
          </Text>
          <GlassSurface
            variant="card"
            borderRadius={PawlyRadius.card}
            contentStyle={styles.listCard}
          >
            {activityFeed.slice(0, 5).map((act, idx) => {
              const pet = pets.find((p) => p.id === act.petId);
              return (
                <View key={act.id} style={[styles.row, idx > 0 && styles.divider]}>
                  <Users size={17} color={isDark ? '#FFFFFF' : PawlyColors.inkDark} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowBody}>
                      <Text style={[styles.actor, { color: palette.textPrimary }]}>
                        {act.actorName}
                      </Text>{' '}
                      {act.action}
                      {pet ? ` (${pet.name})` : ''}
                    </Text>
                  </View>
                  <Text style={styles.time}>{act.timestamp}</Text>
                </View>
              );
            })}
          </GlassSurface>
        </ScrollView>

        <FloatingUndoToast
          visible={Boolean(undoItem)}
          toastKey={undoItem?.stamp}
          message="Notification deleted"
          variant="delete"
          onUndo={handleUndoDelete}
          onDismiss={() => setUndoItem(null)}
        />
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: 12, paddingBottom: 96 },
  criticalAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: PawlyRadius.card,
    backgroundColor: PawlyColors.lostBg,
    borderWidth: 1,
    borderColor: PawlyColors.lostBorder,
  },
  criticalTitle: { fontSize: 14.5, fontWeight: '700', color: PawlyColors.lostText },
  criticalSub: { fontSize: 12, color: PawlyColors.neutral50 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  seenAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seenAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: PawlyColors.primary,
  },
  cardsGap: {
    gap: 10,
  },
  notifCardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 13,
  },
  listCard: {
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 13,
  },
  divider: { borderTopWidth: 1, borderTopColor: 'rgba(136,135,137,0.16)' },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowTitle: { flex: 1, fontSize: 14, fontWeight: '600' },
  rowTitleUnread: { fontWeight: '700' },
  rowBody: { fontSize: 12.5, color: PawlyColors.neutral50, lineHeight: 18 },
  rowBodyExpanded: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  actor: { fontWeight: '700' },
  time: { fontSize: 11, fontWeight: '600', color: PawlyColors.neutral50 },
  rightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PawlyColors.lostBorder,
  },
  emptyWrap: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
