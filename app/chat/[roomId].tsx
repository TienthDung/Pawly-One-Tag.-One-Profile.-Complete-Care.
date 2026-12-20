import React, { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  runOnJS,
  SlideInDown,
  ZoomIn,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, type PathProps } from 'react-native-svg';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Copy,
  CornerUpLeft,
  CornerUpRight,
  Mic,
  Paperclip,
  Phone,
  Send,
  SmilePlus,
  Trash2,
  Video,
  X,
} from 'lucide-react-native';
import { PushScreenSlide, SlideBackPressable } from '@/components/FullScreenSlide';
import { FloatingUndoToast } from '@/components/FloatingUndoToast';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlySpacing } from '@/constants/theme';
import { ChatMessage, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const QUICK_EMOJIS = ['❤️', '😆', '😮', '😢', '😡', '👍'] as const;
const REPLY_SWIPE_THRESHOLD = 48;
const REPLY_DROPLET_RADIUS = 17;
const REPLY_DETACH_DIST = 44;

function buildReplyDropletPathWorklet(tx: number, w: number, h: number): string {
  'worklet';
  const d = Math.abs(tx);
  if (d < 8 || w <= 0 || h <= 0) return '';

  const isLeft = tx < 0; // swiping left -> droplet on right edge
  const cy = h / 2;
  const edgeX = isLeft ? w + tx : tx;
  const dir = isLeft ? 1 : -1;
  const r = Math.min(REPLY_DROPLET_RADIUS, 6 + d * 0.24);
  const cx = isLeft
    ? w - Math.min(d * 0.48, 30)
    : Math.min(d * 0.48, 30);

  if (d >= REPLY_DETACH_DIST) {
    const circle = `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
    const gap = Math.abs(cx - edgeX) - r;
    if (gap < 18) {
      const t = 1 - Math.max(0, gap) / 18;
      const rootSpread = 12 * t;
      const tipX = edgeX + dir * (3.5 * t);
      const root = `M ${edgeX} ${cy - rootSpread} Q ${tipX} ${cy} ${edgeX} ${cy + rootSpread} Z`;
      return `${circle} ${root}`;
    }
    return circle;
  }

  const p = Math.min(1, (d - 8) / (REPLY_DETACH_DIST - 8));
  const neckHalf = r * (0.68 - 0.50 * p);
  const rootHalf = r * (1.25 - 0.42 * p);
  const midX = (edgeX + cx) / 2;

  return [
    `M ${edgeX} ${cy - rootHalf}`,
    `C ${edgeX + dir * (cx - edgeX) * 0.25} ${cy - rootHalf * 0.55}, ${midX} ${cy - neckHalf}, ${cx} ${cy - r}`,
    `A ${r} ${r} 0 1 ${isLeft ? 1 : 0} ${cx} ${cy + r}`,
    `C ${midX} ${cy + neckHalf}, ${edgeX + dir * (cx - edgeX) * 0.25} ${cy + rootHalf * 0.55}, ${edgeX} ${cy + rootHalf}`,
    'Z',
  ].join(' ');
}

/**
 * Directional liquid-droplet swipe-to-reply wrapper:
 * - Outgoing message (isMe): swipe LEFT -> droplet matches bubbleMe color, black reply icon
 * - Incoming message (!isMe): swipe RIGHT -> droplet matches bubbleIncoming (orange) color, black reply icon
 */
function SwipeToReplyRow({
  isMe,
  onReply,
  children,
}: {
  isMe: boolean;
  onReply: () => void;
  children: React.ReactNode;
}) {
  const isWeb = Platform.OS === 'web';
  const [size, setSize] = useState({ width: 320, height: 54 });
  const webPathRef = useRef<SVGPathElement | null>(null);
  const translateX = useSharedValue(0);
  const widthSv = useSharedValue(320);
  const heightSv = useSharedValue(54);
  const triggeredRef = useRef(false);
  const onReplyRef = useRef(onReply);
  onReplyRef.current = onReply;

  const updateWebPath = (dStr: string) => {
    if (webPathRef.current) {
      webPathRef.current.setAttribute('d', dStr);
    }
  };

  useAnimatedReaction(
    () => buildReplyDropletPathWorklet(translateX.value, widthSv.value, heightSv.value),
    (dStr, prev) => {
      if (isWeb && dStr !== prev) {
        runOnJS(updateWebPath)(dStr);
      }
    }
  );

  const nativeDropletProps = useAnimatedProps<PathProps>(() => {
    'worklet';
    return {
      d: buildReplyDropletPathWorklet(translateX.value, widthSv.value, heightSv.value),
    };
  });

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) => {
          const correctDir = isMe ? g.dx < -10 : g.dx > 10;
          return correctDir && Math.abs(g.dx) > Math.abs(g.dy) * 1.4;
        },
        onPanResponderGrant: () => {
          triggeredRef.current = false;
        },
        onPanResponderMove: (_evt, g) => {
          const raw = isMe ? Math.min(0, g.dx) : Math.max(0, g.dx);
          const clamped = isMe ? Math.max(-78, raw) : Math.min(78, raw);
          translateX.value = clamped;
          if (!triggeredRef.current && Math.abs(clamped) >= REPLY_SWIPE_THRESHOLD) {
            triggeredRef.current = true;
            triggerHaptic('selection');
          }
        },
        onPanResponderRelease: (_evt, g) => {
          const passed = isMe
            ? g.dx <= -REPLY_SWIPE_THRESHOLD
            : g.dx >= REPLY_SWIPE_THRESHOLD;
          if (passed) {
            onReplyRef.current();
          }
          translateX.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
        },
        onPanResponderTerminate: () => {
          translateX.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.cubic) });
        },
      }),
    [isMe, translateX]
  );

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const iconStyle = useAnimatedStyle(() => {
    const tx = translateX.value;
    const d = Math.abs(tx);
    const w = widthSv.value;
    if (d < 10 || w <= 0) {
      return {
        opacity: 0,
        transform: [{ translateX: -100 }, { scale: 0.4 }],
      };
    }
    const offset = Math.min(d * 0.48, 30);
    const cx = tx < 0 ? w - offset : offset;
    const p = Math.min(1, Math.max(0, (d - 10) / 30));
    return {
      opacity: p,
      transform: [{ translateX: cx - 14 }, { scale: 0.45 + 0.55 * p }],
    };
  });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      widthSv.value = width;
      heightSv.value = height;
      if (Math.abs(size.width - width) > 1 || Math.abs(size.height - height) > 1) {
        setSize({ width, height });
      }
    }
  };

  const dropletFill = isMe ? PawlyColors.neutral20 : PawlyColors.primary;

  return (
    <View style={styles.swipeWrap} onLayout={handleLayout} {...panResponder.panHandlers}>
      <View
        style={[styles.dropletBackdrop, { height: size.height }]}
        pointerEvents="none"
      >
        {isWeb ? (
          <svg
            width={size.width}
            height={size.height}
            viewBox={`0 0 ${size.width} ${size.height}`}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              pointerEvents: 'none',
              overflow: 'visible',
            }}
          >
            <path ref={webPathRef} d="" fill={dropletFill} stroke="none" />
          </svg>
        ) : (
          <Svg
            width={size.width}
            height={size.height}
            viewBox={`0 0 ${size.width} ${size.height}`}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          >
            <AnimatedPath
              animatedProps={nativeDropletProps}
              fill={dropletFill}
              stroke="none"
            />
          </Svg>
        )}

        <Animated.View
          style={[
            styles.swipeReplyIcon,
            { top: Math.max(0, (size.height - 28) / 2) },
            iconStyle,
          ]}
        >
          {isMe ? (
            <CornerUpLeft size={16} color="#1C1C1E" strokeWidth={2.4} />
          ) : (
            <CornerUpRight size={16} color="#1C1C1E" strokeWidth={2.4} />
          )}
        </Animated.View>
      </View>
      <Animated.View style={slideStyle}>{children}</Animated.View>
    </View>
  );
}

export default function ChatRoomScreen() {
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const {
    settings,
    chatRooms,
    chatMessages,
    sendChatMessage,
    toggleChatReaction,
    markChatRoomSeen,
    markChatMessageSeen,
    deleteChatMessage,
    restoreChatMessage,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = settings.themeMode === 'dark';
  const room = chatRooms.find((r) => r.id === roomId) ?? chatRooms[0];
  const messages = chatMessages[room.id] ?? [];

  const [draft, setDraft] = useState('');
  const [expandedMsgId, setExpandedMsgId] = useState<string | null>(null);
  const [reactionTarget, setReactionTarget] = useState<ChatMessage | null>(null);
  const [reactionAnchor, setReactionAnchor] = useState({ x: 16, y: 260, width: 220, height: 42 });
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [undoDelete, setUndoDelete] = useState<{
    message: ChatMessage;
    index: number;
    stamp: number;
  } | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const bubbleRefs = useRef<Record<string, ComponentRef<typeof View> | null>>({});
  const seenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    markChatRoomSeen(room.id);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 60);
    return () => {
      if (seenTimerRef.current) clearTimeout(seenTimerRef.current);
    };
  }, [room.id, markChatRoomSeen]);

  const sendPlaneScale = useSharedValue(1);
  const sendPlaneStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendPlaneScale.value }],
  }));

  const handleSend = () => {
    if (!draft.trim()) return;
    triggerHaptic('light');
    sendPlaneScale.value = withSequence(
      withTiming(0.88, { duration: 75, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 110, easing: Easing.out(Easing.cubic) })
    );
    const newMsgId = sendChatMessage(room.id, draft.trim());
    setDraft('');
    setReplyTo(null);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

    // Simulate realistic Messenger "Seen" transition after a brief moment
    if (seenTimerRef.current) clearTimeout(seenTimerRef.current);
    seenTimerRef.current = setTimeout(() => {
      markChatMessageSeen(room.id, newMsgId);
    }, 1400);
  };

  const closeReactionMenu = () => {
    setReactionTarget(null);
  };

  const handleOpenReaction = (msg: ChatMessage) => {
    triggerHaptic('medium');
    const node = bubbleRefs.current[msg.id];
    if (node) {
      node.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) {
          setReactionAnchor({ x, y, width, height });
        }
        setReactionTarget(msg);
      });
    } else {
      setReactionTarget(msg);
    }
  };

  const handleSelectEmoji = (emoji: string) => {
    if (!reactionTarget) return;
    triggerHaptic('success');
    toggleChatReaction(room.id, reactionTarget.id, emoji);
    closeReactionMenu();
  };

  const handleCopyMessage = () => {
    if (!reactionTarget) return;
    triggerHaptic('light');
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(reactionTarget.text).catch(() => {});
    }
    setCopiedNotice(true);
    closeReactionMenu();
    setTimeout(() => setCopiedNotice(false), 1600);
  };

  const handleReplyMessage = () => {
    if (!reactionTarget) return;
    triggerHaptic('light');
    setReplyTo(reactionTarget);
    closeReactionMenu();
  };

  const handleDeleteMessage = () => {
    if (!reactionTarget) return;
    triggerHaptic('medium');
    const idx = messages.findIndex((m) => m.id === reactionTarget.id);
    const removed = reactionTarget;
    deleteChatMessage(room.id, removed.id);
    setUndoDelete({ message: removed, index: idx, stamp: Date.now() });
    closeReactionMenu();
  };

  const handleUndoDeleteMessage = () => {
    if (!undoDelete) return;
    restoreChatMessage(room.id, undoDelete.message, undoDelete.index);
    setUndoDelete(null);
  };

  const initials = room.title
    .split(' ')
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  // Index of the last outgoing message to show Messenger seen avatar / status pill below it
  const lastMyMsgId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].isMe) return messages[i].id;
    }
    return null;
  }, [messages]);

  return (
    <PushScreenSlide>
      <KeyboardAvoidingView
        style={[styles.screen, { backgroundColor: palette.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />

        {/* Header + Orange Call / Video Call Container with White Icons */}
        <View
          style={[
            styles.header,
            {
              paddingTop: Math.max(insets.top, 14) + 6,
              backgroundColor: palette.surface,
              borderBottomColor: palette.border,
            },
          ]}
        >
          <View style={styles.headerLeft}>
            <SlideBackPressable
              style={[
                styles.backBtn,
                isDark && { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <ArrowLeft size={20} color={palette.textPrimary} />
            </SlideBackPressable>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.onlineDot} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.roomTitle, { color: palette.textPrimary }]}
                numberOfLines={1}
              >
                {room.title}
              </Text>
              <Text style={styles.statusText}>Active now</Text>
            </View>
          </View>

          <View style={styles.headerCallContainer}>
            <SpringPressable style={styles.actionIcon}>
              <Video size={19} color="#FFFFFF" />
            </SpringPressable>
            <SpringPressable style={styles.actionIcon}>
              <Phone size={18} color="#FFFFFF" />
            </SpringPressable>
          </View>
        </View>

        {/* White Chat Canvas: Incoming = Orange, Outgoing = Light Neutral */}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messagesWrap}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg, idx) => {
            const prevMsg = idx > 0 ? messages[idx - 1] : null;
            const showDateDivider =
              !prevMsg || prevMsg.dateLabel !== msg.dateLabel;
            const isExpanded = expandedMsgId === msg.id;
            const isLastMyMsg = msg.id === lastMyMsgId;
            const reactions = msg.reactions ?? [];
            const hasReactions = reactions.length > 0;

            return (
              <View key={msg.id} style={styles.msgGroup}>
                {/* Centered Messenger Date/Time Header */}
                {showDateDivider && (
                  <View style={styles.dateDivider}>
                    <Text style={styles.dateDividerText}>
                      {msg.dateLabel ? `${msg.dateLabel} · ${msg.timestamp}` : msg.timestamp}
                    </Text>
                  </View>
                )}

                {/* Per-message timestamp revealed on tap (Messenger style) */}
                {isExpanded && !showDateDivider && (
                  <Animated.View
                    entering={FadeIn.duration(180)}
                    style={styles.inlineTimestampWrap}
                  >
                    <Text style={styles.inlineTimestampText}>
                      {msg.dateLabel ? `${msg.dateLabel}, ${msg.timestamp}` : msg.timestamp}
                    </Text>
                  </Animated.View>
                )}

                <SwipeToReplyRow
                  isMe={msg.isMe}
                  onReply={() => setReplyTo(msg)}
                >
                <Animated.View
                  entering={FadeInDown.duration(180)}
                  style={[
                    styles.bubbleRow,
                    msg.isMe ? styles.bubbleRowMe : styles.bubbleRowIncoming,
                    hasReactions && styles.bubbleRowWithReactions,
                  ]}
                >
                  {/* Quick react trigger button on the left of outgoing bubbles */}
                  {msg.isMe && (
                    <Pressable
                      onPress={() => handleOpenReaction(msg)}
                      style={({ pressed }) => [
                        styles.reactTriggerBtn,
                        pressed && { opacity: 0.5, transform: [{ scale: 0.9 }] },
                        Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                      ]}
                      accessibilityLabel="React with emoji"
                      hitSlop={6}
                    >
                      <SmilePlus size={15} color={PawlyColors.neutral40} />
                    </Pressable>
                  )}

                  <View
                    ref={(el) => {
                      bubbleRefs.current[msg.id] = el;
                    }}
                    collapsable={false}
                    style={[
                      styles.bubblePressWrap,
                      msg.isMe ? styles.alignEnd : styles.alignStart,
                    ]}
                  >
                  <Pressable
                    onPress={() =>
                      setExpandedMsgId((curr) => (curr === msg.id ? null : msg.id))
                    }
                    onLongPress={() => handleOpenReaction(msg)}
                    delayLongPress={260}
                    style={[
                      msg.isMe ? styles.alignEnd : styles.alignStart,
                      Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                    ]}
                  >
                    <View
                      style={[
                        styles.bubble,
                        msg.isMe ? styles.bubbleMe : styles.bubbleIncoming,
                      ]}
                    >
                      <Text
                        style={[
                          styles.msgText,
                          msg.isMe ? styles.msgTextMe : styles.msgTextIncoming,
                        ]}
                      >
                        {msg.text}
                      </Text>
                    </View>

                    {/* Floating Emoji Reaction Pills (Messenger style) */}
                    {hasReactions && (
                      <Animated.View
                        entering={ZoomIn.duration(150)}
                        style={[
                          styles.reactionsBar,
                          msg.isMe ? styles.reactionsBarMe : styles.reactionsBarIncoming,
                        ]}
                      >
                        {reactions.map((emoji) => (
                          <Pressable
                            key={emoji}
                            onPress={() => {
                              triggerHaptic('light');
                              toggleChatReaction(room.id, msg.id, emoji);
                            }}
                            style={styles.reactionPill}
                            accessibilityLabel={`Remove reaction ${emoji}`}
                          >
                            <Text style={styles.reactionEmoji}>{emoji}</Text>
                          </Pressable>
                        ))}
                      </Animated.View>
                    )}
                  </Pressable>
                  </View>

                  {/* Quick react trigger button on the right of incoming bubbles */}
                  {!msg.isMe && (
                    <Pressable
                      onPress={() => handleOpenReaction(msg)}
                      style={({ pressed }) => [
                        styles.reactTriggerBtn,
                        pressed && { opacity: 0.5, transform: [{ scale: 0.9 }] },
                        Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                      ]}
                      accessibilityLabel="React with emoji"
                      hitSlop={6}
                    >
                      <SmilePlus size={15} color={PawlyColors.neutral40} />
                    </Pressable>
                  )}
                </Animated.View>
                </SwipeToReplyRow>

                {/* Messenger-style Seen / Delivered Status Row */}
                {msg.isMe && (isLastMyMsg || isExpanded) && (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    style={styles.seenRow}
                  >
                    {isExpanded ? (
                      <Text style={styles.seenText}>
                        {msg.status === 'seen'
                          ? `Seen${msg.seenAt ? ` ${msg.seenAt}` : ''}`
                          : msg.status === 'delivered'
                          ? `Delivered · ${msg.timestamp}`
                          : `Sent · ${msg.timestamp}`}
                      </Text>
                    ) : null}

                    {msg.status === 'seen' ? (
                      <Animated.View
                        entering={ZoomIn.duration(150)}
                        style={styles.seenAvatar}
                        accessibilityLabel={`Seen by ${room.title}`}
                      >
                        <Text style={styles.seenAvatarText}>
                          {initials.slice(0, 1)}
                        </Text>
                      </Animated.View>
                    ) : msg.status === 'delivered' ? (
                      <View style={styles.statusIconWrap} accessibilityLabel="Delivered">
                        <CheckCheck size={13} color={PawlyColors.neutral50} strokeWidth={2.2} />
                      </View>
                    ) : (
                      <View style={styles.statusIconWrap} accessibilityLabel="Sent">
                        <Check size={13} color={PawlyColors.neutral40} strokeWidth={2.2} />
                      </View>
                    )}
                  </Animated.View>
                )}
              </View>
            );
          })}
        </ScrollView>

        {/* Reply Preview Strip / Copied Feedback */}
        {copiedNotice && (
          <Animated.View entering={FadeIn.duration(140)} style={styles.copiedToast}>
            <Text style={styles.copiedToastText}>Copied • Ready to paste</Text>
          </Animated.View>
        )}

        {replyTo && (
          <View
            style={[
              styles.replyBanner,
              {
                backgroundColor: palette.surface,
                borderTopColor: palette.border,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.replyLabel, { color: palette.textPrimary }]}>
                Replying to {replyTo.isMe ? 'yourself' : replyTo.senderName}
              </Text>
              <Text
                style={[styles.replyPreview, { color: palette.textSecondary }]}
                numberOfLines={1}
              >
                {replyTo.text}
              </Text>
            </View>
            <Pressable
              onPress={() => setReplyTo(null)}
              hitSlop={8}
              accessibilityLabel="Cancel reply"
            >
              <X size={16} color={palette.textSecondary} />
            </Pressable>
          </View>
        )}

        {/* Composer (hidden while message reaction/action bar is open so nothing overlaps) */}
        <View
          style={[
            styles.inputRow,
            {
              paddingBottom: Math.max(insets.bottom, 14) + 4,
              backgroundColor: palette.background,
              borderTopColor: palette.border,
            },
            Boolean(reactionTarget) && { opacity: 0 },
          ]}
          pointerEvents={reactionTarget ? 'none' : 'auto'}
        >
          <View
            style={[
              styles.inputPill,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Mic size={18} color={palette.textSecondary} />
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Message..."
              placeholderTextColor={palette.textMuted}
              style={[styles.input, { color: palette.textPrimary }]}
              onSubmitEditing={handleSend}
            />
            <Paperclip size={18} color={palette.textSecondary} />
          </View>

          <SpringPressable style={styles.sendCircle} onPress={handleSend}>
            <Animated.View style={sendPlaneStyle}>
              <Send size={18} color="#FFFFFF" />
            </Animated.View>
          </SpringPressable>
        </View>

        {/* Clean Messenger Reaction Bar (anchored right at the message) + Transparent Reply/Copy/Delete Bar */}
        <Modal
          visible={Boolean(reactionTarget)}
          transparent
          animationType="none"
          onRequestClose={closeReactionMenu}
        >
          <View style={styles.messengerBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={closeReactionMenu}
              accessibilityLabel="Close message menu"
            />

            {/* Floating Emoji Bar anchored directly above the tapped message */}
            {reactionTarget && (
              <Animated.View
                entering={FadeIn.duration(110)}
                style={[
                  styles.messengerEmojiPill,
                  isDark && {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    borderWidth: 1,
                  },
                  {
                    top: Math.max(64, reactionAnchor.y - 58),
                    left: reactionTarget.isMe
                      ? Math.max(12, Math.min(reactionAnchor.x + reactionAnchor.width - 252, winW - 264))
                      : Math.max(12, Math.min(reactionAnchor.x, winW - 264)),
                  },
                ]}
              >
                {QUICK_EMOJIS.map((emoji) => {
                  const active = Boolean(reactionTarget.reactions?.includes(emoji));
                  return (
                    <Pressable
                      key={emoji}
                      onPress={() => handleSelectEmoji(emoji)}
                      style={({ pressed }) => [
                        styles.messengerEmojiBtn,
                        active && styles.messengerEmojiBtnActive,
                        pressed && { transform: [{ scale: 1.28 }] },
                        Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                      ]}
                      accessibilityLabel={`React with ${emoji}`}
                    >
                      <Text style={styles.messengerEmojiText}>{emoji}</Text>
                    </Pressable>
                  );
                })}
              </Animated.View>
            )}

            {/* Transparent Bottom Action Bar: Reply | Copy | Delete */}
            <Animated.View
              entering={SlideInDown.duration(95)}
              style={[
                styles.messengerActionBar,
                { paddingBottom: Math.max(insets.bottom, 12) + 8 },
              ]}
            >
              <Pressable
                onPress={handleReplyMessage}
                style={({ pressed }) => [
                  styles.messengerActionItem,
                  pressed && { opacity: 0.55 },
                  Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                ]}
              >
                <CornerUpLeft size={21} color={PawlyColors.inkDark} strokeWidth={2.2} />
                <Text style={styles.messengerActionLabel}>Reply</Text>
              </Pressable>

              <Pressable
                onPress={handleCopyMessage}
                style={({ pressed }) => [
                  styles.messengerActionItem,
                  pressed && { opacity: 0.55 },
                  Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                ]}
              >
                <Copy size={20} color={PawlyColors.inkDark} strokeWidth={2.1} />
                <Text style={styles.messengerActionLabel}>Copy</Text>
              </Pressable>

              <Pressable
                onPress={handleDeleteMessage}
                style={({ pressed }) => [
                  styles.messengerActionItem,
                  pressed && { opacity: 0.55 },
                  Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
                ]}
              >
                <Trash2 size={20} color={PawlyColors.lostBorder} strokeWidth={2.1} />
                <Text style={[styles.messengerActionLabel, { color: PawlyColors.lostBorder }]}>
                  Delete
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </Modal>
        {/* Undo Toast after Deleting a Message */}
        <FloatingUndoToast
          visible={Boolean(undoDelete) && !reactionTarget}
          toastKey={undoDelete?.stamp}
          message="Message deleted"
          variant="delete"
          onUndo={handleUndoDeleteMessage}
          onDismiss={() => setUndoDelete(null)}
        />
      </KeyboardAvoidingView>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    paddingLeft: PawlySpacing.md,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: PawlyColors.neutral20,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PawlyColors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 14, fontWeight: '700', color: PawlyColors.primary },
  onlineDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: PawlyColors.vetVerifiedText,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  roomTitle: { fontSize: 16, fontWeight: '700', color: PawlyColors.inkDark },
  statusText: { fontSize: 11.5, color: PawlyColors.neutral50 },
  headerCallContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: PawlyColors.primary,
    paddingLeft: 14,
    paddingRight: 16,
    paddingVertical: 10,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  actionIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesWrap: {
    paddingHorizontal: PawlySpacing.md,
    paddingTop: 12,
    paddingBottom: 22,
    gap: 6,
  },
  msgGroup: {
    width: '100%',
    gap: 3,
  },
  dateDivider: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  dateDividerText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: PawlyColors.neutral50,
  },
  inlineTimestampWrap: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 2,
  },
  inlineTimestampText: {
    fontSize: 11,
    fontWeight: '500',
    color: PawlyColors.neutral50,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '100%',
  },
  bubbleRowIncoming: {
    justifyContent: 'flex-start',
  },
  bubbleRowMe: {
    justifyContent: 'flex-end',
  },
  bubbleRowWithReactions: {
    marginBottom: 14,
  },
  swipeWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  dropletBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    zIndex: 0,
  },
  swipeReplyIcon: {
    position: 'absolute',
    left: 0,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  bubblePressWrap: {
    maxWidth: '76%',
    position: 'relative',
  },
  alignStart: {
    alignItems: 'flex-start',
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  bubble: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleIncoming: {
    backgroundColor: PawlyColors.primary,
    borderBottomLeftRadius: 4,
  },
  bubbleMe: {
    backgroundColor: PawlyColors.neutral20,
    borderBottomRightRadius: 4,
  },
  msgText: { fontSize: 14.5, lineHeight: 20 },
  msgTextIncoming: { color: '#FFFFFF', fontWeight: '500' },
  msgTextMe: { color: PawlyColors.inkDark, fontWeight: '500' },
  reactTriggerBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.72,
  },
  reactionsBar: {
    position: 'absolute',
    bottom: -14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: PawlyColors.neutral20,
    ...Platform.select({
      web: {
        boxShadow: '0px 2px 8px rgba(30, 29, 32, 0.1)',
      },
      default: {
        shadowColor: '#000000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      },
    }),
  },
  reactionsBarIncoming: {
    right: 6,
  },
  reactionsBarMe: {
    left: 6,
  },
  reactionPill: {
    paddingHorizontal: 2,
    paddingVertical: 1,
  },
  reactionEmoji: {
    fontSize: 13,
    lineHeight: 16,
  },
  seenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    paddingRight: 2,
    marginTop: 2,
  },
  seenText: {
    fontSize: 10.5,
    fontWeight: '500',
    color: PawlyColors.neutral50,
  },
  seenAvatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: PawlyColors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  seenAvatarText: {
    fontSize: 9,
    fontWeight: '800',
    color: PawlyColors.primary,
  },
  statusIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  inputPill: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: PawlyColors.neutral20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 14.5, color: PawlyColors.inkDark },
  sendCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copiedToast: {
    alignSelf: 'center',
    backgroundColor: '#242426',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 6,
  },
  copiedToastText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: PawlyColors.neutral30,
  },
  replyAccentBar: {
    width: 3,
    height: 30,
    borderRadius: 2,
    backgroundColor: PawlyColors.primary,
  },
  replyLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  replyPreview: {
    fontSize: 12.5,
    color: PawlyColors.neutral50,
  },
  messengerBackdrop: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  messengerEmojiPill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: PawlyColors.neutral20,
    ...Platform.select({
      web: {
        boxShadow: '0px 6px 20px rgba(22, 22, 28, 0.14)',
      },
      default: {
        shadowColor: '#000000',
        shadowOpacity: 0.14,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
      },
    }),
  },
  messengerEmojiBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messengerEmojiBtnActive: {
    backgroundColor: PawlyColors.primary50,
  },
  messengerEmojiText: {
    fontSize: 22,
  },
  messengerActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'transparent',
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  messengerActionItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: 72,
    paddingVertical: 6,
  },
  messengerActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: PawlyColors.inkDark,
  },
});
