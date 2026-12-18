import React, { useState } from 'react';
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
import { ArrowLeft, Mic, Paperclip, Phone, Send, Video } from 'lucide-react-native';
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

  const handleSend = () => {
    if (!draft.trim()) return;
    sendChatMessage(room.id, draft.trim());
    setDraft('');
  };

  const initials = room.title
    .split(' ')
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />

      {/* Orange Header matching reference thread screen */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <View style={styles.headerLeft}>
          <SpringPressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color="#FFFFFF" />
          </SpringPressable>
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

        <View style={styles.headerRightTab}>
          <SpringPressable style={styles.actionIcon}>
            <Video size={19} color={PawlyColors.inkDark} />
          </SpringPressable>
          <SpringPressable style={styles.actionIcon}>
            <Phone size={18} color={PawlyColors.inkDark} />
          </SpringPressable>
        </View>
      </View>

      {/* Message Bubbles */}
      <ScrollView
        contentContainerStyle={styles.messagesWrap}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.bubble,
              msg.isMe ? styles.bubbleMe : styles.bubbleOther,
            ]}
          >
            <Text style={[styles.msgText, msg.isMe ? styles.msgTextMe : styles.msgTextOther]}>
              {msg.text}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Bottom White Floating Input Pill + White Send Circle */}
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
          <Send size={18} color={PawlyColors.primary} />
        </SpringPressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.primary },
  header: {
    paddingLeft: PawlySpacing.md,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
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
    backgroundColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  onlineDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2B8A3E',
    borderWidth: 2,
    borderColor: PawlyColors.primary,
  },
  roomTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  statusText: { fontSize: 11.5, color: 'rgba(255,255,255,0.85)' },
  headerRightTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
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
    paddingTop: 10,
    paddingBottom: 20,
    gap: 10,
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 18,
  },
  bubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    borderBottomLeftRadius: 4,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderBottomRightRadius: 4,
  },
  msgText: { fontSize: 14.5, lineHeight: 20 },
  msgTextOther: { color: '#FFFFFF', fontWeight: '500' },
  msgTextMe: { color: PawlyColors.inkDark, fontWeight: '500' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: PawlySpacing.lg,
    paddingTop: 8,
  },
  inputPill: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
