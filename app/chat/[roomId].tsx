/* Lucian UX/UI Prompt #005 & #078 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#005 */
import React, { useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { ArrowLeft, Mic, Paperclip, Phone, Send, Video } from 'lucide-react-native';
import { PushScreenSlide, SlideBackPressable } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function ChatRoomScreen() {
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { chatRooms, chatMessages, sendChatMessage } = usePetStore();
  const room = chatRooms.find((r) => r.id === roomId) ?? chatRooms[0];
  const messages = chatMessages[room.id] ?? [];

  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const sendPlaneScale = useSharedValue(1);
  const sendPlaneStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendPlaneScale.value }],
  }));

  const handleSend = () => {
    if (!draft.trim()) return;
    sendPlaneScale.value = withSequence(
      withSpring(0.76, { damping: 14, stiffness: 320 }),
      withSpring(1.12, { damping: 12, stiffness: 260 }),
      withSpring(1, { damping: 16, stiffness: 240 })
    );
    sendChatMessage(room.id, draft.trim());
    setDraft('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const initials = room.title
    .split(' ')
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  return (
    <PushScreenSlide>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar style="dark" />

        {/* White Header + Orange Call / Video Call Container with White Icons */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <View style={styles.headerLeft}>
            <SlideBackPressable style={styles.backBtn}>
              <ArrowLeft size={20} color={PawlyColors.inkDark} />
            </SlideBackPressable>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.onlineDot} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roomTitle} numberOfLines={1}>
              {room.title}
            </Text>
            <Text style={styles.statusText}>Online</Text>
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
        {messages.map((msg) => (
          <Animated.View
            key={msg.id}
            entering={FadeInDown.duration(260).springify().damping(18)}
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
          </Animated.View>
        ))}
      </ScrollView>

      {/* Composer */}
      <View
        style={[
          styles.inputRow,
          { paddingBottom: Math.max(insets.bottom, 14) + 4 },
        ]}
      >
        <View style={styles.inputPill}>
          <Mic size={18} color={PawlyColors.neutral50} />
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message..."
            placeholderTextColor={PawlyColors.neutral50}
            style={styles.input}
            onSubmitEditing={handleSend}
          />
          <Paperclip size={18} color={PawlyColors.neutral50} />
        </View>

        <SpringPressable style={styles.sendCircle} onPress={handleSend}>
          <Animated.View style={sendPlaneStyle}>
            <Send size={18} color="#FFFFFF" />
          </Animated.View>
        </SpringPressable>
      </View>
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
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 10,
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 18,
  },
  bubbleIncoming: {
    alignSelf: 'flex-start',
    backgroundColor: PawlyColors.primary,
    borderBottomLeftRadius: 4,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: PawlyColors.neutral20,
    borderBottomRightRadius: 4,
  },
  msgText: { fontSize: 14.5, lineHeight: 20 },
  msgTextIncoming: { color: '#FFFFFF', fontWeight: '500' },
  msgTextMe: { color: PawlyColors.inkDark, fontWeight: '500' },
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
});
