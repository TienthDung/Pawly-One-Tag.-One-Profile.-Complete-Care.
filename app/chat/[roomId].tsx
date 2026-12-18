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
import { useLocalSearchParams } from 'expo-router';
import { Send, Sparkles, Stethoscope } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function ChatRoomScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { chatRooms, chatMessages, pets, sendChatMessage } = usePetStore();
  const room = chatRooms.find((r) => r.id === roomId) ?? chatRooms[0];
  const messages = chatMessages[room.id] ?? [];
  const attachedPets = pets.filter((p) => room.petIds.includes(p.id));

  const [draft, setDraft] = useState('');

  const handleSend = () => {
    if (!draft.trim()) return;
    sendChatMessage(room.id, draft.trim());
    setDraft('');
  };

  const handleSendRichCard = (type: 'vet-connect' | 'guest-care') => {
    sendChatMessage(
      room.id,
      type === 'vet-connect'
        ? 'Shared Vet Connect Medical Summary'
        : 'Shared Guest Care Routine Card',
      {
        richCard: {
          type,
          title: type === 'vet-connect' ? 'Vet Connect Card' : 'Guest Care Card',
          subtitle: `${attachedPets.map((p) => p.name).join(', ')} • Live synced`,
          petIds: room.petIds,
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title={room.title}
        subtitle={`Pets: ${attachedPets.map((p) => p.name).join(', ')}`}
      />

      <ScrollView contentContainerStyle={styles.messagesWrap}>
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[
              styles.bubble,
              msg.isMe ? styles.bubbleMe : styles.bubbleOther,
            ]}
          >
            {!msg.isMe && <Text style={styles.sender}>{msg.senderName}</Text>}
            <Text style={[styles.msgText, msg.isMe && { color: '#FFFFFF' }]}>
              {msg.text}
            </Text>
            {msg.richCard && (
              <View style={[styles.richCard, PawlyShadow.card]}>
                <Stethoscope size={18} color={PawlyColors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.richTitle}>{msg.richCard.title}</Text>
                  <Text style={styles.richSub}>{msg.richCard.subtitle}</Text>
                </View>
              </View>
            )}
            <Text style={[styles.time, msg.isMe && { color: '#FFE8D6' }]}>
              {msg.timestamp}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.quickCardsRow}>
        <SpringPressable
          style={styles.quickChip}
          onPress={() => handleSendRichCard('vet-connect')}
        >
          <Stethoscope size={13} color={PawlyColors.primary} />
          <Text style={styles.quickChipText}>+ Vet Connect Card</Text>
        </SpringPressable>
        <SpringPressable
          style={styles.quickChip}
          onPress={() => handleSendRichCard('guest-care')}
        >
          <Sparkles size={13} color={PawlyColors.petAccents.mit} />
          <Text style={[styles.quickChipText, { color: PawlyColors.petAccents.mit }]}>
            + Guest Care Card
          </Text>
        </SpringPressable>
      </View>

      <View style={styles.inputBar}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Message..."
          placeholderTextColor={PawlyColors.textMuted}
          style={styles.input}
          onSubmitEditing={handleSend}
        />
        <SpringPressable style={styles.sendBtn} onPress={handleSend}>
          <Send size={18} color="#FFFFFF" />
        </SpringPressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  messagesWrap: { padding: PawlySpacing.lg, gap: 10, paddingBottom: 20 },
  bubble: {
    maxWidth: '82%',
    padding: 12,
    borderRadius: 18,
    gap: 4,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: PawlyColors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    borderBottomLeftRadius: 4,
  },
  sender: { fontSize: 11.5, fontWeight: '800', color: PawlyColors.primary },
  msgText: { fontSize: 14.5, lineHeight: 20, color: PawlyColors.textPrimary },
  richCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: PawlyColors.background,
    borderRadius: 12,
    padding: 10,
    marginTop: 4,
  },
  richTitle: { fontSize: 13, fontWeight: '800', color: PawlyColors.textPrimary },
  richSub: { fontSize: 11.5, color: PawlyColors.textSecondary },
  time: { fontSize: 10.5, color: PawlyColors.textMuted, alignSelf: 'flex-end' },
  quickCardsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 8,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  quickChipText: { fontSize: 12, fontWeight: '700', color: PawlyColors.primary },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: PawlySpacing.md,
    paddingBottom: Platform.OS === 'ios' ? 28 : 14,
    backgroundColor: PawlyColors.surface,
    borderTopWidth: 1,
    borderColor: PawlyColors.border,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    paddingHorizontal: 16,
    fontSize: 14.5,
    color: PawlyColors.textPrimary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
