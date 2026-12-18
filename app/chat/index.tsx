import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, MessageSquarePlus, MoreVertical, Pin, Search } from 'lucide-react-native';
import { PushScreenSlide, SlideBackPressable } from '@/components/FullScreenSlide';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { ChatCategory, usePetStore } from '@/store/usePetStore';

type ChatTabFilter = 'all' | 'family' | 'vet';

export default function ChatInboxScreen() {
  const insets = useSafeAreaInsets();
  const { chatRooms, user } = usePetStore();
  const [filter, setFilter] = useState<ChatTabFilter>('all');
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');

  const rooms = chatRooms.filter((r) => {
    if (filter === 'family' && r.category !== 'family') return false;
    if (filter === 'vet' && r.category !== 'vet' && r.category !== 'service') return false;
    if (query.trim() && !r.title.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const getInitials = (title: string) =>
    title
      .split(' ')
      .filter((w) => w.length > 1)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');

  const getAccent = (cat: ChatCategory) =>
    cat === 'family'
      ? PawlyColors.primary
      : cat === 'vet'
      ? PawlyColors.primary400
      : PawlyColors.inkDark;

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
        {/* Clean Header matching reference */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <View style={styles.headerLeft}>
            <SlideBackPressable style={styles.iconBtn}>
              <ArrowLeft size={20} color={PawlyColors.inkDark} />
            </SlideBackPressable>
          <View>
            <Text style={styles.helloLabel}>Hello,</Text>
            <Text style={styles.userName}>{user.displayName.split(' ')[0]}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <SpringPressable
            onPress={() => setShowSearch((s) => !s)}
            style={styles.iconBtn}
          >
            <Search size={20} color={PawlyColors.inkDark} />
          </SpringPressable>
          <SpringPressable style={styles.iconBtn}>
            <MoreVertical size={20} color={PawlyColors.inkDark} />
          </SpringPressable>
        </View>
      </View>

      {showSearch && (
        <View style={styles.searchWrap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search chats..."
            placeholderTextColor={PawlyColors.neutral50}
            style={styles.searchInput}
          />
        </View>
      )}

      {/* Segmented Control (All Chats | Family | Vets) */}
      <View style={styles.tabsShell}>
        {(
          [
            { key: 'all', label: 'All Chats' },
            { key: 'family', label: 'Family' },
            { key: 'vet', label: 'Vets' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <SpringPressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[styles.tabPill, active && styles.tabPillActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </SpringPressable>
          );
        })}
      </View>

      {/* Clean Flat Chat List */}
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {rooms.map((room, idx) => (
          <StaggerCard key={room.id} index={idx}>
            <SpringPressable
              onPress={() =>
                router.push({ pathname: '/chat/[roomId]', params: { roomId: room.id } })
              }
              style={styles.chatRow}
            >
              <View style={[styles.avatar, { backgroundColor: getAccent(room.category) }]}>
                <Text style={styles.avatarText}>{getInitials(room.title)}</Text>
              </View>

              <View style={styles.rowBody}>
                <View style={styles.rowTop}>
                  <View style={styles.nameRow}>
                    <Text style={styles.roomTitle} numberOfLines={1}>
                      {room.title}
                    </Text>
                    {idx === 0 && <Pin size={12} color={PawlyColors.primary} />}
                  </View>
                  <Text style={styles.time}>{room.lastTimestamp}</Text>
                </View>

                <View style={styles.rowBottom}>
                  <Text
                    style={[
                      styles.lastMsg,
                      room.unreadCount > 0 && { color: PawlyColors.primary },
                    ]}
                    numberOfLines={1}
                  >
                    {room.lastMessage}
                  </Text>
                  {room.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{room.unreadCount}</Text>
                    </View>
                  )}
                </View>
              </View>
            </SpringPressable>
          </StaggerCard>
        ))}
      </ScrollView>

      {/* Floating Orange Action Button */}
      <SpringPressable
        onPress={() =>
          router.push({
            pathname: '/chat/[roomId]',
            params: { roomId: chatRooms[0]?.id ?? 'room-family' },
          })
        }
        style={[styles.fab, PawlyShadow.floating]}
      >
        <MessageSquarePlus size={22} color="#FFFFFF" />
      </SpringPressable>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.neutral10 },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helloLabel: { fontSize: 12.5, fontWeight: '500', color: PawlyColors.neutral50 },
  userName: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: PawlyColors.textPrimary,
  },
  searchWrap: { paddingHorizontal: PawlySpacing.lg, paddingBottom: 10 },
  searchInput: {
    height: 42,
    borderRadius: 21,
    backgroundColor: PawlyColors.neutral20,
    paddingHorizontal: 16,
    fontSize: 14,
    color: PawlyColors.textPrimary,
  },
  tabsShell: {
    marginHorizontal: PawlySpacing.lg,
    marginBottom: 8,
    flexDirection: 'row',
    backgroundColor: PawlyColors.neutral20,
    borderRadius: PawlyRadius.pill,
    padding: 4,
  },
  tabPill: {
    flex: 1,
    height: 38,
    borderRadius: PawlyRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: PawlyColors.primary,
  },
  tabText: { fontSize: 13.5, fontWeight: '600', color: PawlyColors.neutral50 },
  tabTextActive: { color: '#FFFFFF', fontWeight: '700' },
  listContent: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 6,
    paddingBottom: 100,
    gap: 4,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  rowBody: { flex: 1, gap: 4 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  nameRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  roomTitle: { fontSize: 15.5, fontWeight: '700', color: PawlyColors.textPrimary },
  time: { fontSize: 11.5, color: PawlyColors.neutral50, fontWeight: '500' },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  lastMsg: { flex: 1, fontSize: 13, color: PawlyColors.neutral50 },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
