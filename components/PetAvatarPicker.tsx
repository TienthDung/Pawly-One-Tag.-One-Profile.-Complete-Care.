import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, Sparkles, Trash2, X } from 'lucide-react-native';
import { DemoDogAvatar, DemoDogBreed } from '@/components/DemoDogAvatar';
import { PetAvatar } from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';

interface PetAvatarPickerProps {
  avatarUri?: string;
  presetAvatar?: DemoDogBreed;
  accentColor: string;
  onChange: (payload: { avatarUri?: string; presetAvatar?: DemoDogBreed }) => void;
}

const PRESETS: { breed: DemoDogBreed; label: string }[] = [
  { breed: 'corgi', label: 'Corgi (Bo)' },
  { breed: 'golden', label: 'Golden (Mit)' },
  { breed: 'poodle', label: 'Poodle (Soc)' },
];

export function PetAvatarPicker({
  avatarUri,
  presetAvatar,
  accentColor,
  onChange,
}: PetAvatarPickerProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const handleTakePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted && Platform.OS !== 'web') {
        Alert.alert('Camera Permission', 'Please allow camera access to take a pet photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        onChange({ avatarUri: result.assets[0].uri, presetAvatar });
        setSheetOpen(false);
      }
    } catch {
      Alert.alert('Camera Unavailable', 'Use Choose from Library or Pawly Presets on Web preview.');
    }
  };

  const handlePickLibrary = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted && Platform.OS !== 'web') {
        Alert.alert('Photo Library Permission', 'Please allow photo library access.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        onChange({ avatarUri: result.assets[0].uri, presetAvatar });
        setSheetOpen(false);
      }
    } catch {
      Alert.alert('Gallery Error', 'Unable to open image library.');
    }
  };

  const handleRemove = () => {
    onChange({ avatarUri: undefined, presetAvatar: undefined });
    setSheetOpen(false);
    setShowPresets(false);
  };

  return (
    <View style={styles.container}>
      <SpringPressable
        onPress={() => {
          setShowPresets(false);
          setSheetOpen(true);
        }}
        style={styles.avatarButton}
      >
        <PetAvatar
          avatarUri={avatarUri}
          presetAvatar={presetAvatar}
          accentColor={accentColor}
          size={104}
          ringWidth={3.5}
        />
        <View style={[styles.cameraBadge, PawlyShadow.floating]}>
          <Camera size={16} color="#FFFFFF" />
        </View>
      </SpringPressable>
      <Text style={styles.hintText}>Tap to add or change photo</Text>

      <Modal
        visible={sheetOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSheetOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSheetOpen(false)}>
          <Pressable style={[styles.sheet, PawlyShadow.card]} onPress={() => {}}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {showPresets ? 'Choose Pawly Preset' : 'Update Pet Photo'}
              </Text>
              <Pressable onPress={() => setSheetOpen(false)} style={styles.closeBtn}>
                <X size={20} color={PawlyColors.textSecondary} />
              </Pressable>
            </View>

            {showPresets ? (
              <View style={styles.presetGrid}>
                {PRESETS.map((item) => (
                  <SpringPressable
                    key={item.breed}
                    onPress={() => {
                      onChange({ avatarUri: undefined, presetAvatar: item.breed });
                      setSheetOpen(false);
                      setShowPresets(false);
                    }}
                    style={[
                      styles.presetCard,
                      !avatarUri && presetAvatar === item.breed && styles.presetCardActive,
                    ]}
                  >
                    <DemoDogAvatar breed={item.breed} size={64} />
                    <Text style={styles.presetLabel}>{item.label}</Text>
                  </SpringPressable>
                ))}
              </View>
            ) : (
              <View style={styles.actionList}>
                <SpringPressable style={styles.actionRow} onPress={handleTakePhoto}>
                  <View style={styles.actionIcon}>
                    <Camera size={20} color={PawlyColors.inkDark} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={styles.actionTitle}>Take Photo (Camera)</Text>
                    <Text style={styles.actionSub}>Snap a live portrait of your pet</Text>
                  </View>
                </SpringPressable>

                <SpringPressable style={styles.actionRow} onPress={handlePickLibrary}>
                  <View style={styles.actionIcon}>
                    <ImageIcon size={20} color={PawlyColors.inkDark} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={styles.actionTitle}>Choose from Library</Text>
                    <Text style={styles.actionSub}>Select from your photos or computer</Text>
                  </View>
                </SpringPressable>

                <SpringPressable
                  style={styles.actionRow}
                  onPress={() => setShowPresets(true)}
                >
                  <View style={styles.actionIcon}>
                    <Sparkles size={20} color={PawlyColors.primary} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={styles.actionTitle}>Choose Pawly Preset</Text>
                    <Text style={styles.actionSub}>Corgi, Golden Retriever, or Toy Poodle</Text>
                  </View>
                </SpringPressable>

                <SpringPressable style={styles.actionRow} onPress={handleRemove}>
                  <View style={[styles.actionIcon, { backgroundColor: PawlyColors.lostBg }]}>
                    <Trash2 size={20} color={PawlyColors.lostText} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={[styles.actionTitle, { color: PawlyColors.lostText }]}>
                      Remove Photo
                    </Text>
                    <Text style={styles.actionSub}>Revert to default accent paw icon</Text>
                  </View>
                </SpringPressable>
              </View>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  avatarButton: {
    position: 'relative',
    width: 104,
    height: 104,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: PawlyColors.background,
  },
  hintText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: PawlyColors.textSecondary,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(42, 31, 26, 0.45)',
    justifyContent: 'flex-end',
    padding: PawlySpacing.lg,
  },
  sheet: {
    backgroundColor: PawlyColors.surface,
    borderRadius: 24,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: PawlyColors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionList: {
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: PawlyRadius.md,
    backgroundColor: PawlyColors.background,
    borderWidth: 1,
    borderColor: PawlyColors.border,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: PawlyColors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBody: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
  },
  actionSub: {
    fontSize: 12.5,
    color: PawlyColors.textSecondary,
  },
  presetGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 8,
  },
  presetCard: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: PawlyRadius.card,
    backgroundColor: PawlyColors.background,
    borderWidth: 1.5,
    borderColor: PawlyColors.border,
  },
  presetCardActive: {
    borderColor: PawlyColors.primary,
    backgroundColor: PawlyColors.primarySoft,
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: PawlyColors.textPrimary,
    textAlign: 'center',
  },
});

export default PetAvatarPicker;
