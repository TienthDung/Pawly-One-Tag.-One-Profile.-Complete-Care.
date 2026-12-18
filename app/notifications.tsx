import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AlertTriangle, Bell, CheckCheck, ShieldAlert, Users } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { LiquidGlassStyles, PawlyColors, PawlyRadius, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function NotificationsInboxScreen() {
  const {
    pets,
    notificationsInbox,
    activityFeed,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePetStore();

  const lostPets = pets.filter((p) => p.lostMode && !p.archived);
  const unreadCount = notificationsInbox.filter((n) => !n.read).length;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        rightElement={
          <SpringPressable
            onPress={markAllNotificationsRead}
            style={styles.seenAllBtn}
          >
            <CheckCheck size={16} color={PawlyColors.primary} />
            <Text style={styles.seenAllText}>Seen all</Text>
          </SpringPressable>
        }
      />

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

        {/* Warnings & Alerts */}
        <Text style={styles.sectionTitle}>Alerts & Warnings</Text>
        <View style={[styles.listCard, LiquidGlassStyles.card]}>
          {notificationsInbox.map((item, idx) => {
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
              <SpringPressable
                key={item.id}
                onPress={() => markNotificationRead(item.id)}
                style={[styles.row, idx > 0 && styles.divider]}
              >
                <Icon size={18} color={iconColor} />
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.rowTop}>
                    <Text
                      style={[
                        styles.rowTitle,
                        !item.read && styles.rowTitleUnread,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text style={styles.time}>{item.timestamp}</Text>
                  </View>
                  <Text style={styles.rowBody} numberOfLines={2}>
                    {item.body}
                  </Text>
                </View>
                {!item.read && <View style={styles.unreadDot} />}
              </SpringPressable>
            );
          })}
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
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  seenAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seenAllText: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.primary },
  content: { padding: PawlySpacing.lg, gap: 14, paddingBottom: 40 },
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
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
    marginTop: 4,
  },
  listCard: {
    borderRadius: PawlyRadius.card,
    paddingHorizontal: PawlySpacing.md,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  divider: { borderTopWidth: 1, borderTopColor: PawlyColors.neutral30 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowTitle: { fontSize: 14, fontWeight: '600', color: PawlyColors.textPrimary },
  rowTitleUnread: { fontWeight: '700' },
  rowBody: { fontSize: 12.5, color: PawlyColors.neutral50, lineHeight: 18 },
  actor: { fontWeight: '700', color: PawlyColors.textPrimary },
  time: { fontSize: 11, fontWeight: '600', color: PawlyColors.neutral50 },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PawlyColors.lostBorder,
  },
});
