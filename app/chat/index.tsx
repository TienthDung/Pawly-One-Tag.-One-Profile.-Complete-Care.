import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Headphones, HeartHandshake, Stethoscope, Users } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { ChatCategory, usePetStore } from '@/store/usePetStore';

const CATEGORY_META: Record<
  ChatCategory,
  { label: string; Icon: typeof Users }
> = {
  family: { label: 'Family', Icon: Users },
  vet: { label: 'Vet', Icon: Stethoscope },
  service: { label: 'Service', Icon: HeartHandshake },
  support: { label: 'Support', Icon: Headphones },
};

export default function ChatInboxScreen() {
  const { chatRooms, pets } = usePetStore();
  const [filter, setFilter] = useState<'all' | ChatCategory>('all');

  const rooms = chatRooms.filter((r) => filter === 'all' || r.category === filter);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Service Chat" subtitle="Family, Vet, Pet Sitter & Support" />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(['all', 'family', 'vet', 'service', 'support'] as const).map((cat) => {
            const active = filter === cat;
            return (
              <SpringPressable
                key={cat}
                onPress={() => setFilter(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>
                  {cat === 'all' ? 'All Rooms' : CATEGORY_META[cat].label}
                </Text>
              </SpringPressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {rooms.map((room, idx) => {
            const meta = CATEGORY_META[room.category];
            const Icon = meta.Icon;
            const attachedPets = pets.filter((p) => room.petIds.includes(p.id));
            return (
              <StaggerCard key={room.id} index={idx}>
                <SpringPressable
                  onPress={() =>
                    router.push({
                      pathname: '/chat/[roomId]',
                      params: { roomId: room.id },
                    })
                  }
                  style={[styles.roomCard, PawlyShadow.card]}
                >
                  <View style={styles.iconBox}>
                    <Icon size={20} color={PawlyColors.inkDark} strokeWidth={1.9} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.roomTop}>
                      <Text style={styles.roomTitle} numberOfLines={1}>
                        {room.title}
                      </Text>
                      <Text style={styles.time}>{room.lastTimestamp}</Text>
                    </View>
                    <Text style={styles.lastMsg} numberOfLines={1}>
                      {room.lastMessage}
                    </Text>
                    <View style={styles.petRow}>
                      {attachedPets.map((p) => (
                        <View
                          key={p.id}
                          style={[
                            styles.petPill,
                            { backgroundColor: `${p.accentColor}1C` },
                          ]}
                        >
                          <Text style={[styles.petPillText, { color: p.accentColor }]}>
                            {p.name}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  {room.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{room.unreadCount}</Text>
                    </View>
                  )}
                </SpringPressable>
              </StaggerCard>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  content: { paddingVertical: PawlySpacing.lg, gap: PawlySpacing.md },
  filterRow: { paddingHorizontal: PawlySpacing.lg, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  chipActive: { backgroundColor: PawlyColors.textPrimary, borderColor: PawlyColors.textPrimary },
  chipText: { fontSize: 12.5, fontWeight: '700', color: PawlyColors.textSecondary },
  list: { paddingHorizontal: PawlySpacing.lg, gap: 10 },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PawlyColors.surface,
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.md,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  roomTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: PawlyColors.textPrimary },
  time: { fontSize: 11.5, color: PawlyColors.textMuted, fontWeight: '600' },
  lastMsg: { fontSize: 13, color: PawlyColors.textSecondary },
  petRow: { flexDirection: 'row', gap: 6, marginTop: 3 },
  petPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: PawlyRadius.pill },
  petPillText: { fontSize: 11, fontWeight: '800' },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
});
