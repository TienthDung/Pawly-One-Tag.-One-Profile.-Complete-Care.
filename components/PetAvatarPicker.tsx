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
import { Camera, Image as ImageIcon, Palette, Sparkles, Trash2, X } from 'lucide-react-native';
import { DemoDogAvatar, DemoDogBreed } from '@/components/DemoDogAvatar';
import {
  PET_AVATAR_ICONS,
  PET_COLOR_PALETTE,
  PetAvatar,
  PetAvatarIconKey,
  PetBadgeIcon,
} from '@/components/PetAvatar';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

interface PetAvatarPickerProps {
  avatarUri?: string;
  presetAvatar?: DemoDogBreed;
  avatarIcon?: PetAvatarIconKey;
  accentColor: string;
  onAccentColorChange?: (color: string) => void;
  onChange: (payload: {
    avatarUri?: string;
    presetAvatar?: DemoDogBreed;
    avatarIcon?: PetAvatarIconKey;
  }) => void;
}

const PRESETS: { breed: DemoDogBreed; label: string }[] = [
  { breed: 'corgi', label: 'Corgi (Bo)' },
  { breed: 'golden', label: 'Golden (Mit)' },
  { breed: 'poodle', label: 'Poodle (Soc)' },
];

type SheetView = 'menu' | 'presets' | 'icon-color';

export function PetAvatarPicker({
  avatarUri,
  presetAvatar,
  avatarIcon,
  accentColor,
  onAccentColorChange,
  onChange,
}: PetAvatarPickerProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetView, setSheetView] = useState<SheetView>('menu');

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
        onChange({ avatarUri: result.assets[0].uri, presetAvatar, avatarIcon: undefined });
        setSheetOpen(false);
      }
    } catch {
      Alert.alert('Camera Unavailable', 'Use Choose from Library, Icon, or Preset on Web preview.');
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
        onChange({ avatarUri: result.assets[0].uri, presetAvatar, avatarIcon: undefined });
        setSheetOpen(false);
      }
    } catch {
      Alert.alert('Gallery Error', 'Unable to open image library.');
    }
  };

  const handleRemove = () => {
    onChange({ avatarUri: undefined, presetAvatar: undefined, avatarIcon: avatarIcon ?? 'paw' });
    setSheetOpen(false);
    setSheetView('menu');
  };

  return (
    <View style={styles.container}>
      <SpringPressable
        onPress={() => {
          setSheetView('menu');
          setSheetOpen(true);
        }}
        style={styles.avatarButton}
      >
        <PetAvatar
          avatarUri={avatarUri}
          presetAvatar={presetAvatar}
          avatarIcon={avatarIcon}
          accentColor={accentColor}
          size={104}
          ringWidth={3.5}
        />
        <View
          style={[
            styles.cameraBadge,
            PawlyShadow.floating,
            { borderColor: palette.background },
          ]}
        >
          <Camera size={16} color="#FFFFFF" />
        </View>
      </SpringPressable>
      <Text style={[styles.hintText, { color: palette.textSecondary }]}>
        Tap to upload photo or pick icon
      </Text>

      <Modal
        visible={sheetOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSheetOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setSheetOpen(false)}
          />
          <View
            style={[
              styles.sheet,
              PawlyShadow.floating,
              { backgroundColor: palette.surface },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: palette.textPrimary }]}>
                {sheetView === 'presets'
                  ? 'Choose Pawly Preset'
                  : sheetView === 'icon-color'
                  ? 'Icon & Color Palette'
                  : 'Customize Pet Avatar'}
              </Text>
              <Pressable onPress={() => setSheetOpen(false)} style={styles.closeBtn}>
                <X size={20} color={palette.textSecondary} />
              </Pressable>
            </View>

            {sheetView === 'presets' ? (
              <View style={styles.presetGrid}>
                {PRESETS.map((item) => (
                  <SpringPressable
                    key={item.breed}
                    onPress={() => {
                      onChange({
                        avatarUri: undefined,
                        avatarIcon: undefined,
                        presetAvatar: item.breed,
                      });
                      setSheetOpen(false);
                      setSheetView('menu');
                    }}
                    style={[
                      styles.presetCard,
                      {
                        backgroundColor: palette.background,
                        borderColor: palette.border,
                      },
                      !avatarUri &&
                        !avatarIcon &&
                        presetAvatar === item.breed &&
                        styles.presetCardActive,
                    ]}
                  >
                    <DemoDogAvatar breed={item.breed} size={64} />
                    <Text style={[styles.presetLabel, { color: palette.textPrimary }]}>
                      {item.label}
                    </Text>
                  </SpringPressable>
                ))}
              </View>
            ) : sheetView === 'icon-color' ? (
              <View style={{ gap: 14 }}>
                <Text style={[styles.subLabel, { color: palette.textSecondary }]}>
                  Select Icon
                </Text>
                <View style={styles.iconGrid}>
                  {PET_AVATAR_ICONS.map((ic) => {
                    const active = !avatarUri && avatarIcon === ic.key;
                    return (
                      <SpringPressable
                        key={ic.key}
                        onPress={() => {
                          onChange({
                            avatarUri: undefined,
                            presetAvatar: undefined,
                            avatarIcon: ic.key,
                          });
                        }}
                        style={[
                          styles.iconCell,
                          {
                            backgroundColor: active
                              ? `${accentColor}22`
                              : palette.surfaceMuted,
                            borderColor: active ? accentColor : palette.border,
                          },
                        ]}
                      >
                        <PetBadgeIcon
                          name={ic.key}
                          size={22}
                          color={active ? accentColor : palette.textPrimary}
                        />
                        <Text
                          style={[
                            styles.iconCellLabel,
                            { color: active ? accentColor : palette.textSecondary },
                          ]}
                        >
                          {ic.label}
                        </Text>
                      </SpringPressable>
                    );
                  })}
                </View>

                {onAccentColorChange && (
                  <>
                    <Text style={[styles.subLabel, { color: palette.textSecondary }]}>
                      Color Palette
                    </Text>
                    <View style={styles.colorRow}>
                      {PET_COLOR_PALETTE.map((c) => (
                        <Pressable
                          key={c}
                          onPress={() => onAccentColorChange(c)}
                          style={[
                            styles.colorDot,
                            { backgroundColor: c },
                            accentColor === c && {
                              borderWidth: 3,
                              borderColor: palette.textPrimary,
                            },
                          ]}
                        />
                      ))}
                    </View>
                  </>
                )}

                <SpringPressable
                  onPress={() => setSheetOpen(false)}
                  style={styles.doneBtn}
                >
                  <Text style={styles.doneBtnText}>Apply</Text>
                </SpringPressable>
              </View>
            ) : (
              <View style={styles.actionList}>
                <SpringPressable
                  style={[
                    styles.actionRow,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}
                  onPress={handleTakePhoto}
                >
                  <View style={styles.actionIcon}>
                    <Camera size={20} color={palette.textPrimary} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={[styles.actionTitle, { color: palette.textPrimary }]}>
                      Take Photo (Camera)
                    </Text>
                    <Text style={[styles.actionSub, { color: palette.textSecondary }]}>
                      Snap a live portrait of your pet
                    </Text>
                  </View>
                </SpringPressable>

                <SpringPressable
                  style={[
                    styles.actionRow,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}
                  onPress={handlePickLibrary}
                >
                  <View style={styles.actionIcon}>
                    <ImageIcon size={20} color={palette.textPrimary} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={[styles.actionTitle, { color: palette.textPrimary }]}>
                      Choose from Library
                    </Text>
                    <Text style={[styles.actionSub, { color: palette.textSecondary }]}>
                      Select from your photos or computer
                    </Text>
                  </View>
                </SpringPressable>

                <SpringPressable
                  style={[
                    styles.actionRow,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}
                  onPress={() => setSheetView('icon-color')}
                >
                  <View style={styles.actionIcon}>
                    <Palette size={20} color={PawlyColors.primaryPressed} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={[styles.actionTitle, { color: palette.textPrimary }]}>
                      Use Icon & Color Palette
                    </Text>
                    <Text style={[styles.actionSub, { color: palette.textSecondary }]}>
                      Pick a badge icon & theme color without uploading
                    </Text>
                  </View>
                </SpringPressable>

                <SpringPressable
                  style={[
                    styles.actionRow,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}
                  onPress={() => setSheetView('presets')}
                >
                  <View style={styles.actionIcon}>
                    <Sparkles size={20} color={PawlyColors.primary} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={[styles.actionTitle, { color: palette.textPrimary }]}>
                      Choose Pawly Preset
                    </Text>
                    <Text style={[styles.actionSub, { color: palette.textSecondary }]}>
                      Corgi, Golden Retriever, or Toy Poodle
                    </Text>
                  </View>
                </SpringPressable>

                <SpringPressable
                  style={[
                    styles.actionRow,
                    { backgroundColor: palette.background, borderColor: palette.border },
                  ]}
                  onPress={handleRemove}
                >
                  <View style={styles.actionIcon}>
                    <Trash2 size={20} color={PawlyColors.lostText} />
                  </View>
                  <View style={styles.actionBody}>
                    <Text style={[styles.actionTitle, { color: PawlyColors.lostText }]}>
                      Remove Photo
                    </Text>
                    <Text style={[styles.actionSub, { color: palette.textSecondary }]}>
                      Switch to clean icon badge
                    </Text>
                  </View>
                </SpringPressable>
              </View>
            )}
          </View>
        </View>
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
  },
  hintText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 19, 23, 0.48)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: PawlySpacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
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
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconCell: {
    width: '23%',
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconCellLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  doneBtn: {
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  doneBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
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
    borderWidth: 1,
  },
  actionIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBody: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  actionSub: {
    fontSize: 12,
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
    borderWidth: 1.5,
  },
  presetCardActive: {
    borderColor: PawlyColors.primary,
    backgroundColor: PawlyColors.primarySoft,
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default PetAvatarPicker;
