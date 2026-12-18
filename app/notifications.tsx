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
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { LiquidGlassStyles, PawlyColors, PawlyRadius, PawlySpacing } from '@/constants/theme';
import { NotificationItem, usePetStore } from '@/store/usePetStore';

/**
 * Ported from Lucian UX/UI Prompt #044 (FAQ accordion)
 * Tap a notification to mark as seen and smoothly expand/collapse full details.
 */
function NotificationAccordionRow({
  item,
  isExpanded,
  showDivider,
  onToggle,
}: {
  item: NotificationItem;
  isExpanded: boolean;
  showDivider: boolean;
  onToggle: () => void;
}) {
  const rotation = useSharedValue(isExpanded ? 180 : 0);

  useEffect(() => {
    rotation.value = withSpring(isExpanded ? 180 : 0, {
      damping: 17,
      stiffness: 200,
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
      : PawlyColors.inkDark;

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(18).stiffness(180)}
      style={showDivider ? styles.divider : undefined}
    >
      <SpringPressable onPress={onToggle} style={styles.row} scaleTo={0.98}>
        <Icon size={18} color={iconColor} />
        <View style={{ flex: 1, gap: 3 }}>
          <View style={styles.rowTop}>
            <Text style={[styles.rowTitle, !item.read && styles.rowTitleUnread]}>
              {item.title}
            </Text>
            <Text style={styles.time}>{item.timestamp}</Text>
          </View>

          {!isExpanded ? (
            <Text style={styles.rowBody} numberOfLines={1}>
              {item.body}
            </Text>
          ) : (
            <Animated.Text entering={FadeIn.duration(220)} style={styles.rowBodyExpanded}>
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
    </Animated.View>
  );
}

export default function NotificationsInboxScreen() {
  const {
    pets,
    notificationsInbox,
    activityFeed,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePetStore();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const lostPets = pets.filter((p) => p.lostMode && !p.archived);

  const handleToggleItem = (item: NotificationItem) => {
    if (!item.read) {
      markNotificationRead(item.id);
    }
    setExpandedId((prev) => (prev === item.id ? null : item.id));
  };

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader title="Notifications" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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
          <Text style={styles.sectionTitle}>Alerts & Warnings</Text>
          <SpringPressable
            onPress={markAllNotificationsRead}
            style={styles.seenAllBtn}
          >
            <CheckCheck size={15} color={PawlyColors.primary} />
            <Text style={styles.seenAllText}>Seen all</Text>
          </SpringPressable>
        </View>

        <View style={[styles.listCard, LiquidGlassStyles.card]}>
          {notificationsInbox.map((item, idx) => (
            <NotificationAccordionRow
              key={item.id}
              item={item}
              isExpanded={expandedId === item.id}
              showDivider={idx > 0}
              onToggle={() => handleToggleItem(item)}
            />
          ))}
        </View>

        {/* Family Activity */}
        <Text style={styles.sectionTitle}>Family Activity</Text>
        <View style={[styles.listCard, LiquidGlassStyles.card]}>
          {activityFeed.slice(0, 5).map((act, idx) => {
            const pet = pets.find((p) => p.id === act.petId);
            return (
              <View key={act.id} style={[styles.row, idx > 0 && styles.divider]}>
                <Users size={17} color={PawlyColors.inkDark} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowBody}>
                    <Text style={styles.actor}>{act.actorName}</Text> {act.action}
                    {pet ? ` (${pet.name})` : ''}
                  </Text>
                </View>
                <Text style={styles.time}>{act.timestamp}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { padding: PawlySpacing.lg, gap: 12, paddingBottom: 40 },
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
    color: PawlyColors.textPrimary,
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
  listCard: {
    borderRadius: PawlyRadius.card,
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 13,
  },
  divider: { borderTopWidth: 1, borderTopColor: PawlyColors.neutral30 },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowTitle: { fontSize: 14, fontWeight: '600', color: PawlyColors.textPrimary },
  rowTitleUnread: { fontWeight: '700' },
  rowBody: { fontSize: 12.5, color: PawlyColors.neutral50, lineHeight: 18 },
  rowBodyExpanded: {
    fontSize: 13,
    color: PawlyColors.textPrimary,
    lineHeight: 19,
    marginTop: 2,
  },
  actor: { fontWeight: '700', color: PawlyColors.textPrimary },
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
});
