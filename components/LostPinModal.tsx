import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { AlertTriangle, Lock } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

const OWNER_LOST_PIN = '0000';

interface LostPinPromptProps {
  visible: boolean;
  targetLabel?: string;
  onCancel: () => void;
  onConfirmSuccess: () => void;
}

/**
 * Shared hidden-PIN confirmation overlay content (safe inside an existing Modal).
 */
export function LostPinOverlay({
  visible,
  targetLabel,
  onCancel,
  onConfirmSuccess,
}: LostPinPromptProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setPin('');
      setError('');
    }
  }, [visible]);

  if (!visible) return null;

  const submitPin = () => {
    if (pin.trim() === OWNER_LOST_PIN) {
      setError('');
      setPin('');
      onConfirmSuccess();
      return;
    }
    setError('Incorrect PIN. Please try again.');
    setPin('');
  };

  return (
    <Animated.View entering={FadeIn.duration(150)} style={styles.overlayBackdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
      <View style={styles.backdropDismiss} pointerEvents="box-none">
        <Animated.View
          entering={FadeInDown.springify().damping(20).stiffness(220)}
          style={[
            styles.card,
            PawlyShadow.floating,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={styles.iconRow}>
            <AlertTriangle size={26} color={PawlyColors.lostBorder} />
          </View>

          <Text style={[styles.title, { color: palette.textPrimary }]}>
            Confirm Report Lost
          </Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            {targetLabel
              ? `Enter owner PIN to activate Lost Mode for ${targetLabel}.`
              : 'Enter owner PIN to confirm Lost Mode activation.'}
          </Text>

          <View
            style={[
              styles.pinInputWrap,
              {
                backgroundColor: palette.surfaceMuted,
                borderColor: error ? PawlyColors.lostBorder : palette.border,
              },
            ]}
          >
            <Lock size={15} color={palette.textMuted} />
            <TextInput
              value={pin}
              onChangeText={(txt) => {
                const digitsOnly = txt.replace(/[^0-9]/g, '').slice(0, 4);
                setPin(digitsOnly);
                if (error) setError('');
              }}
              placeholder="••••"
              placeholderTextColor={palette.textMuted}
              secureTextEntry
              keyboardType="number-pad"
              maxLength={4}
              autoFocus
              onSubmitEditing={submitPin}
              style={[styles.pinInput, { color: palette.textPrimary }]}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.actions}>
            <SpringPressable
              onPress={onCancel}
              style={[
                styles.cancelBtn,
                { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <Text style={[styles.cancelText, { color: palette.textPrimary }]}>
                Cancel
              </Text>
            </SpringPressable>

            <SpringPressable
              onPress={submitPin}
              style={[styles.confirmLostBtn, PawlyShadow.card]}
            >
              <Text style={styles.confirmLostText}>Report Lost</Text>
            </SpringPressable>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

/**
 * Top-level Modal wrapper for screens not already inside a Modal.
 */
export function LostPinModal(props: LostPinPromptProps) {
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={props.onCancel}
    >
      <LostPinOverlay {...props} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(20, 19, 23, 0.56)',
    zIndex: 100,
  },
  backdropDismiss: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 10,
  },
  iconRow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 4,
  },
  pinInputWrap: {
    width: '100%',
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pinInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 10,
    textAlign: 'center',
    paddingRight: 20,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: PawlyColors.lostBorder,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmLostBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: PawlyColors.lostBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmLostText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default LostPinModal;
