import {
  FullScreenSlideOverlay,
  PushScreenSlide,
  SlideBackPressable,
} from '@/components/FullScreenSlide';
import { GlassSurface } from '@/components/GlassSurface';
import { DropletPressable, SpringPressable, StaggerCard } from '@/components/MotionPrimitives';
import { PawlyAmbientBackground } from '@/components/PawlyAmbientBackground';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { ChatCategory, ChatRoom, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';
import { router } from 'expo-router';
import {
  ArrowLeft,
  Ban,
  Bell,
  BellOff,
  Check,
  Mail,
  MailOpen,
  MessageCircle,
  MessageSquarePlus,
  Pin,
  PinOff,
  Search,
  Stethoscope,
  Trash2,
  Users,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ChatTabFilter = 'all' | 'family' | 'vet';

interface AvailablePerson {
  id: string;
  name: string;
  subtitle: string;
  initials: string;
  color: string;
}

const NAV_ITEMS: {
  key: ChatTabFilter;
  label: string;
  Icon: typeof MessageCircle;
}[] = [
    { key: 'all', label: 'All Chats', Icon: MessageCircle },
    { key: 'family', label: 'Family', Icon: Users },
    { key: 'vet', label: 'Vets', Icon: Stethoscope },
  ];

export default function ChatInboxScreen() {
  const insets = useSafeAreaInsets();
  const {
    chatRooms,
    familyMembers,
    settings,
    togglePinChatRoom,
    toggleMuteChatRoom,
    toggleUnreadChatRoom,
    toggleBlockChatRoom,
    deleteChatRoom,
    createGroupChatRoom,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = palette.mode === 'dark';

  const [filter, setFilter] = useState<ChatTabFilter>('all');
  const [query, setQuery] = useState('');
  const [sheetRoomId, setSheetRoomId] = useState<string | null>(null);

  // Create Group Chat overlay state (slides in from LEFT -> RIGHT)
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [peopleQuery, setPeopleQuery] = useState('');
  const [selectedPeopleIds, setSelectedPeopleIds] = useState<string[]>([]);

  const sheetRoom: ChatRoom | null = sheetRoomId
    ? chatRooms.find((r) => r.id === sheetRoomId) ?? null
    : null;

  // Build available people list from household members + vet/care contacts
  const availablePeople = useMemo<AvailablePerson[]>(() => {
    const memberItems: AvailablePerson[] = familyMembers.map((m) => ({
      id: m.id,
      name: m.name,
      subtitle: m.role,
      initials: m.avatarInitials,
      color: m.color,
    }));
    const extras: AvailablePerson[] = [
      {
        id: 'contact-dr-minh',
        name: 'Dr. Minh Nguyen',
        subtitle: 'Veterinarian',
        initials: 'MN',
        color: PawlyColors.primary400,
      },
      {
        id: 'contact-paws-bubbles',
        name: 'Paws & Bubbles',
        subtitle: 'Grooming & Spa',
        initials: 'PB',
        color: '#6C8CE5',
      },
      {
        id: 'contact-pawly-care',
        name: 'Pawly Care Team',
        subtitle: 'Support',
        initials: 'PC',
        color: '#4F525A',
      },
    ];
    return [...memberItems, ...extras];
  }, [familyMembers]);

  const filteredPeople = useMemo(() => {
    const q = peopleQuery.trim().toLowerCase();
    if (!q) return availablePeople;
    return availablePeople.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)
    );
  }, [availablePeople, peopleQuery]);

  // Filter + pin-first sort
  const rooms = useMemo(() => {
    const filtered = chatRooms.filter((r) => {
      if (filter === 'family' && r.category !== 'family') return false;
      if (filter === 'vet' && r.category !== 'vet' && r.category !== 'service')
        return false;
      if (query.trim() && !r.title.toLowerCase().includes(query.toLowerCase()))
        return false;
      return true;
    });
    return [...filtered].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [chatRooms, filter, query]);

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

  const openCreateGroupFlow = (seedRoom?: ChatRoom | null) => {
    setSheetRoomId(null);
    setGroupName('');
    setPeopleQuery('');
    if (seedRoom && seedRoom.category === 'family' && familyMembers[0]) {
      setSelectedPeopleIds([familyMembers[0].id]);
    } else {
      setSelectedPeopleIds([]);
    }
    setGroupModalOpen(true);
  };

  const toggleSelectPerson = (id: string) => {
    triggerHaptic('selection');
    setSelectedPeopleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmCreateGroup = () => {
    if (selectedPeopleIds.length === 0) return;
    triggerHaptic('success');
    const chosenNames = availablePeople
      .filter((p) => selectedPeopleIds.includes(p.id))
      .map((p) => p.name);
    const newRoomId = createGroupChatRoom(groupName, chosenNames);
    setGroupModalOpen(false);
    setGroupName('');
    setPeopleQuery('');
    setSelectedPeopleIds([]);
    setTimeout(() => {
      router.push({ pathname: '/chat/[roomId]', params: { roomId: newRoomId } });
    }, 220);
  };

  const bottomSafe = Math.max(insets.bottom, 14);

  return (
    <PushScreenSlide>
      <View style={[styles.screen, { backgroundColor: palette.background }]}>
        <PawlyAmbientBackground />

        {/* Clean Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <View style={styles.headerLeft}>
            <SlideBackPressable style={styles.iconBtn}>
              <ArrowLeft size={20} color={palette.textPrimary} />
            </SlideBackPressable>
            <Text style={[styles.pageTitle, { color: palette.textPrimary }]}>
              Messages
            </Text>
          </View>
        </View>

        {/* Always-Visible White Blur-Glass Search Bar */}
        <View style={styles.searchWrap}>
          <GlassSurface
            variant="pill"
            borderRadius={23}
            contentStyle={styles.searchBarInner}
          >
            <Search size={18} color={palette.textMuted} strokeWidth={2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search chats..."
              placeholderTextColor={palette.textMuted}
              style={[
                styles.searchInput,
                { color: palette.textPrimary },
                Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
              ]}
            />
          </GlassSurface>

          {/* 3 Pill Filter Buttons directly below Search Bar */}
          <View style={styles.filterPillsRow}>
            {NAV_ITEMS.map(({ key, label }) => {
              const active = filter === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    triggerHaptic('selection');
                    setFilter(key);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [
                    styles.filterPillBtn,
                    {
                      backgroundColor: active
                        ? PawlyColors.primary
                        : palette.surface,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      {
                        color: active ? '#FFFFFF' : palette.textPrimary,
                        fontWeight: active ? '700' : '600',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Chat List (Long press any row to open Bottom Action Sheet) */}
        <ScrollView
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomSafe + 92 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {rooms.map((room, idx) => (
            <StaggerCard key={room.id} index={idx}>
              <SpringPressable
                onPress={() =>
                  router.push({ pathname: '/chat/[roomId]', params: { roomId: room.id } })
                }
                onLongPress={() => {
                  triggerHaptic('medium');
                  setSheetRoomId(room.id);
                }}
                delayLongPress={260}
                scaleTo={0.98}
              >
                <GlassSurface
                  variant="card"
                  borderRadius={18}
                  bordered={false}
                  contentStyle={[
                    styles.chatRow,
                    room.blocked && { opacity: 0.6 },
                  ]}
                >
                  <View style={[styles.avatar, { backgroundColor: getAccent(room.category) }]}>
                    <Text style={styles.avatarText}>{getInitials(room.title)}</Text>
                  </View>

                  <View style={styles.rowBody}>
                    <View style={styles.rowTop}>
                      <View style={styles.nameRow}>
                        <Text
                          style={[styles.roomTitle, { color: palette.textPrimary }]}
                          numberOfLines={1}
                        >
                          {room.title}
                        </Text>
                        {room.pinned && <Pin size={12} color={PawlyColors.primary} />}
                        {room.muted && <BellOff size={12} color={palette.textMuted} />}
                        {room.blocked && <Ban size={12} color={PawlyColors.lostBorder} />}
                      </View>
                      <Text style={styles.time}>{room.lastTimestamp}</Text>
                    </View>

                    <View style={styles.rowBottom}>
                      <Text
                        style={[
                          styles.lastMsg,
                          room.unreadCount > 0 && {
                            color: PawlyColors.primary,
                            fontWeight: '600',
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {room.blocked ? 'Blocked conversation' : room.lastMessage}
                      </Text>
                      {room.unreadCount > 0 && (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadText}>{room.unreadCount}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </GlassSurface>
              </SpringPressable>
            </StaggerCard>
          ))}

          {rooms.length === 0 && (
            <View style={styles.emptyWrap}>
              <MessageCircle size={24} color={palette.textMuted} />
              <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
                No chats found
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Floating Compose Button -> Opens Create Group / New Chat */}
        <DropletPressable
          onPress={() => openCreateGroupFlow()}
          style={[styles.fab, PawlyShadow.floating, { bottom: bottomSafe + 20 }]}
          accessibilityLabel="Create group chat"
        >
          <MessageSquarePlus size={22} color="#FFFFFF" />
        </DropletPressable>

        {/* Long-Press Bottom Action Sheet */}
        <Modal
          visible={Boolean(sheetRoom)}
          transparent
          animationType="none"
          onRequestClose={() => setSheetRoomId(null)}
        >
          <View style={styles.sheetBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setSheetRoomId(null)}
              accessibilityLabel="Close actions"
            />
            {sheetRoom && (
              <Animated.View
                entering={SlideInDown.duration(360).easing(Easing.bezier(0.16, 1, 0.3, 1))}
                style={[
                  styles.sheetCard,
                  {
                    paddingBottom: bottomSafe + 6,
                    backgroundColor: isDark ? '#1C1C22' : '#F4F4F7',
                  },
                ]}
              >
                <View style={styles.sheetGrabber} />
                <Text
                  style={[styles.sheetTitle, { color: palette.textPrimary }]}
                  numberOfLines={1}
                >
                  {sheetRoom.title}
                </Text>

                <View
                  style={[
                    styles.sheetGroup,
                    { backgroundColor: isDark ? '#26262E' : '#FFFFFF' },
                  ]}
                >
                  <SheetOptionRow
                    icon={sheetRoom.pinned ? PinOff : Pin}
                    label={sheetRoom.pinned ? 'Unpin' : 'Pin'}
                    color={palette.textPrimary}
                    divider={false}
                    onPress={() => {
                      triggerHaptic('selection');
                      togglePinChatRoom(sheetRoom.id);
                      setSheetRoomId(null);
                    }}
                  />
                  <SheetOptionRow
                    icon={sheetRoom.muted ? Bell : BellOff}
                    label={
                      sheetRoom.muted ? 'Turn on notifications' : 'Mute notifications'
                    }
                    color={palette.textPrimary}
                    divider
                    dividerColor={palette.border}
                    onPress={() => {
                      triggerHaptic('selection');
                      toggleMuteChatRoom(sheetRoom.id);
                      setSheetRoomId(null);
                    }}
                  />
                  <SheetOptionRow
                    icon={Users}
                    label="Create group chat"
                    color={palette.textPrimary}
                    divider
                    dividerColor={palette.border}
                    onPress={() => {
                      triggerHaptic('light');
                      openCreateGroupFlow(sheetRoom);
                    }}
                  />
                  <SheetOptionRow
                    icon={sheetRoom.unreadCount > 0 ? MailOpen : Mail}
                    label={
                      sheetRoom.unreadCount > 0 ? 'Mark as read' : 'Mark as unread'
                    }
                    color={palette.textPrimary}
                    divider
                    dividerColor={palette.border}
                    onPress={() => {
                      triggerHaptic('selection');
                      toggleUnreadChatRoom(sheetRoom.id);
                      setSheetRoomId(null);
                    }}
                  />
                  <SheetOptionRow
                    icon={Ban}
                    label={sheetRoom.blocked ? 'Unblock' : 'Block'}
                    color={palette.textPrimary}
                    divider
                    dividerColor={palette.border}
                    onPress={() => {
                      triggerHaptic('medium');
                      toggleBlockChatRoom(sheetRoom.id);
                      setSheetRoomId(null);
                    }}
                  />
                  <SheetOptionRow
                    icon={Trash2}
                    label="Delete"
                    color={PawlyColors.lostBorder}
                    divider
                    dividerColor={palette.border}
                    onPress={() => {
                      triggerHaptic('medium');
                      deleteChatRoom(sheetRoom.id);
                      setSheetRoomId(null);
                    }}
                  />
                </View>
              </Animated.View>
            )}
          </View>
        </Modal>

        {/* Create Group Chat Overlay — slides in from LEFT -> RIGHT */}
        <FullScreenSlideOverlay
          visible={groupModalOpen}
          direction="left-to-right"
          onClose={() => setGroupModalOpen(false)}
        >
          {({ close }) => (
            <View style={[styles.screen, { backgroundColor: palette.background }]}>
              <PawlyAmbientBackground />

              {/* Header: Close (Left) | Create Group (Center) | Create (Right) */}
              <View
                style={[
                  styles.groupHeader,
                  { paddingTop: Math.max(insets.top, 14) + 6 },
                ]}
              >
                <Pressable
                  onPress={close}
                  style={styles.groupHeaderBtn}
                  hitSlop={8}
                  accessibilityLabel="Cancel"
                >
                  <X size={22} color={palette.textPrimary} />
                </Pressable>

                <Text
                  style={[styles.groupHeaderTitle, { color: palette.textPrimary }]}
                >
                  Create Group
                </Text>

                <Pressable
                  onPress={handleConfirmCreateGroup}
                  disabled={selectedPeopleIds.length === 0}
                  style={[
                    styles.groupCreateBtn,
                    selectedPeopleIds.length === 0 && { opacity: 0.4 },
                  ]}
                  accessibilityLabel="Create"
                >
                  <Text style={styles.groupCreateText}>Create</Text>
                </Pressable>
              </View>

              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.groupContent}
                showsVerticalScrollIndicator={false}
              >
                {/* Optional Group Name Input */}
                <GlassSurface
                  variant="card"
                  borderRadius={16}
                  bordered={false}
                  contentStyle={styles.groupInputBox}
                >
                  <TextInput
                    value={groupName}
                    onChangeText={setGroupName}
                    placeholder="Group name (optional)"
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.groupInput,
                      { color: palette.textPrimary },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                    ]}
                  />
                </GlassSurface>

                {/* Search People Input */}
                <GlassSurface
                  variant="pill"
                  borderRadius={22}
                  contentStyle={styles.searchBarInner}
                >
                  <Search size={17} color={palette.textMuted} strokeWidth={2} />
                  <TextInput
                    value={peopleQuery}
                    onChangeText={setPeopleQuery}
                    placeholder="Search people..."
                    placeholderTextColor={palette.textMuted}
                    style={[
                      styles.searchInput,
                      { color: palette.textPrimary },
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                    ]}
                  />
                </GlassSurface>

                {/* Selected People Chips */}
                {selectedPeopleIds.length > 0 && (
                  <Animated.View entering={FadeIn.duration(160)}>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.selectedChipsRow}
                    >
                      {availablePeople
                        .filter((p) => selectedPeopleIds.includes(p.id))
                        .map((person) => (
                          <Pressable
                            key={person.id}
                            onPress={() => toggleSelectPerson(person.id)}
                            style={styles.selectedChip}
                          >
                            <Text style={styles.selectedChipText}>{person.name}</Text>
                            <X size={13} color="#FFFFFF" strokeWidth={2.5} />
                          </Pressable>
                        ))}
                    </ScrollView>
                  </Animated.View>
                )}

                {/* Available People List */}
                <Text
                  style={[styles.groupSectionLabel, { color: palette.textSecondary }]}
                >
                  Available People
                </Text>

                <View style={styles.peopleGap}>
                  {filteredPeople.map((person) => {
                    const selected = selectedPeopleIds.includes(person.id);
                    return (
                      <SpringPressable
                        key={person.id}
                        onPress={() => toggleSelectPerson(person.id)}
                        scaleTo={0.98}
                      >
                        <GlassSurface
                          variant="card"
                          borderRadius={16}
                          bordered={false}
                          contentStyle={styles.personRow}
                        >
                          <View
                            style={[
                              styles.personAvatar,
                              { backgroundColor: person.color },
                            ]}
                          >
                            <Text style={styles.avatarText}>{person.initials}</Text>
                          </View>

                          <View style={{ flex: 1, gap: 2 }}>
                            <Text
                              style={[
                                styles.personName,
                                { color: palette.textPrimary },
                              ]}
                              numberOfLines={1}
                            >
                              {person.name}
                            </Text>
                            <Text
                              style={[
                                styles.personSub,
                                { color: palette.textSecondary },
                              ]}
                              numberOfLines={1}
                            >
                              {person.subtitle}
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.selectCircle,
                              selected
                                ? styles.selectCircleActive
                                : { borderColor: palette.border },
                            ]}
                          >
                            {selected && (
                              <Check size={13} color="#FFFFFF" strokeWidth={3} />
                            )}
                          </View>
                        </GlassSurface>
                      </SpringPressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          )}
        </FullScreenSlideOverlay>
      </View>
    </PushScreenSlide>
  );
}

function MessagesSlidingNav({
  value,
  onChange,
  bottomSafe,
  isDark,
  textSecondary,
}: {
  value: ChatTabFilter;
  onChange: (next: ChatTabFilter) => void;
  bottomSafe: number;
  isDark: boolean;
  textSecondary: string;
}) {
  const [barWidth, setBarWidth] = useState(0);
  const pad = 6;
  const tabWidth = barWidth > 0 ? (barWidth - pad * 2) / NAV_ITEMS.length : 0;
  const activeIdx = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.key === value)
  );

  const pillX = useSharedValue(0);
  const pillScale = useSharedValue(1);
  const tabWidthRef = useRef(0);
  const startXRef = useRef(0);
  const activeIdxRef = useRef(activeIdx);
  const onChangeRef = useRef(onChange);
  tabWidthRef.current = tabWidth;
  activeIdxRef.current = activeIdx;
  onChangeRef.current = onChange;

  useEffect(() => {
    if (tabWidth > 0) {
      pillX.value = withTiming(activeIdx * tabWidth, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [activeIdx, tabWidth, pillX]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) =>
          Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: () => {
          startXRef.current = activeIdxRef.current * tabWidthRef.current;
          pillScale.value = withTiming(1, { duration: 100 });
        },
        onPanResponderMove: (_evt, g) => {
          const w = tabWidthRef.current;
          if (w <= 0) return;
          const maxX = w * (NAV_ITEMS.length - 1);
          const nextX = Math.max(0, Math.min(maxX, startXRef.current + g.dx));
          pillX.value = nextX;
          const hoveredIdx = Math.max(
            0,
            Math.min(NAV_ITEMS.length - 1, Math.round(nextX / w))
          );
          if (hoveredIdx !== activeIdxRef.current) {
            activeIdxRef.current = hoveredIdx;
            triggerHaptic('selection');
            onChangeRef.current(NAV_ITEMS[hoveredIdx].key);
          }
        },
        onPanResponderRelease: () => {
          const w = tabWidthRef.current;
          pillScale.value = withTiming(1, { duration: 120 });
          if (w > 0) {
            pillX.value = withTiming(activeIdxRef.current * w, {
              duration: 180,
              easing: Easing.out(Easing.cubic),
            });
          }
        },
        onPanResponderTerminate: () => {
          const w = tabWidthRef.current;
          pillScale.value = withTiming(1, { duration: 120 });
          if (w > 0) {
            pillX.value = withTiming(activeIdxRef.current * w, {
              duration: 180,
              easing: Easing.out(Easing.cubic),
            });
          }
        },
      }),
    [pillX, pillScale]
  );

  const slidingPillStyle = useAnimatedStyle(() => ({
    width: tabWidth,
    transform: [{ translateX: pillX.value }, { scaleY: pillScale.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={[styles.bottomNavWrap, { paddingBottom: bottomSafe }]}>
      <View
        onLayout={handleLayout}
        {...panResponder.panHandlers}
        style={[
          styles.iosTabBar,
          PawlyShadow.floating,
          {
            backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
            borderColor: isDark
              ? 'rgba(84, 84, 88, 0.45)'
              : 'rgba(60, 60, 67, 0.12)',
          },
        ]}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.iosSlidingActivePill,
              Platform.OS === 'web' &&
              ({
                boxShadow: '0px 6px 16px rgba(245, 146, 69, 0.34)',
              } as object),
              slidingPillStyle,
            ]}
          />
        )}

        {NAV_ITEMS.map(({ key, label, Icon }) => {
          const active = value === key;
          const fillColor = active && key !== 'vet' ? '#FFFFFF' : 'none';
          return (
            <Pressable
              key={key}
              onPress={() => {
                triggerHaptic('selection');
                onChange(key);
              }}
              style={[
                styles.iosTabItem,
                Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Icon
                size={21}
                color={active ? '#FFFFFF' : textSecondary}
                fill={fillColor}
                strokeWidth={active ? 2.3 : 1.9}
              />
              <Text
                style={[
                  styles.iosTabLabel,
                  {
                    color: active ? '#FFFFFF' : textSecondary,
                    fontWeight: active ? '700' : '500',
                  },
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function SheetOptionRow({
  icon: Icon,
  label,
  color,
  divider,
  dividerColor,
  onPress,
}: {
  icon: typeof Pin;
  label: string;
  color: string;
  divider: boolean;
  dividerColor?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.sheetRow,
        divider && {
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: dividerColor ?? 'rgba(136,135,137,0.2)',
        },
        pressed && { opacity: 0.6 },
        Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
      ]}
    >
      <Icon size={19} color={color} strokeWidth={2} />
      <Text style={[styles.sheetRowText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  searchWrap: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 10,
  },
  searchBarInner: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
  },
  listContent: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 4,
    gap: 10,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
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
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nameRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  roomTitle: { fontSize: 15.5, fontWeight: '700' },
  time: { fontSize: 11.5, color: PawlyColors.neutral50, fontWeight: '500' },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  lastMsg: { flex: 1, fontSize: 13, color: PawlyColors.neutral50 },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  emptyWrap: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  filterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  filterPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: PawlyRadius.pill,
  },
  filterPillText: {
    fontSize: 13,
  },
  bottomNavWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: 14,
    zIndex: 20,
  },
  iosTabBar: {
    position: 'relative',
    width: '100%',
    maxWidth: 340,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: PawlyRadius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 6,
  },
  iosSlidingActivePill: {
    position: 'absolute',
    left: 6,
    top: 6,
    bottom: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
    zIndex: 0,
  },
  iosTabItem: {
    flex: 1,
    minHeight: 44,
    height: '100%',
    borderRadius: PawlyRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    zIndex: 1,
  },
  iosTabLabel: {
    fontSize: 10.5,
    lineHeight: 12,
    letterSpacing: 0.05,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 22, 0.36)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 10,
    gap: 12,
  },
  sheetGrabber: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(136, 135, 137, 0.38)',
  },
  sheetTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  sheetGroup: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  sheetRowText: {
    fontSize: 15.5,
    fontWeight: '500',
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PawlySpacing.md,
    paddingBottom: 12,
  },
  groupHeaderBtn: {
    width: 40,
    height: 36,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  groupHeaderTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  groupCreateBtn: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupCreateText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  groupContent: {
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 6,
    paddingBottom: 42,
    gap: 12,
  },
  groupInputBox: {
    height: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  groupInput: {
    fontSize: 15,
  },
  selectedChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
  },
  selectedChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  groupSectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  peopleGap: {
    gap: 8,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  personAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  personSub: {
    fontSize: 12,
  },
  selectCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectCircleActive: {
    backgroundColor: PawlyColors.primary,
    borderColor: PawlyColors.primary,
  },
});
