import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';

export type HapticKind = 'light' | 'medium' | 'heavy' | 'selection' | 'success';

/**
 * Cross-platform tactile haptic feedback helper.
 * Uses native Taptic Engine / Android haptics via expo-haptics,
 * with a safe navigator.vibrate fallback on supported mobile browsers.
 */
export function triggerHaptic(kind: HapticKind = 'medium') {
  if (Platform.OS === 'web') {
    try {
      const nav = typeof navigator !== 'undefined' ? navigator : undefined;
      if (nav && typeof nav.vibrate === 'function') {
        const pattern =
          kind === 'heavy'
            ? [18]
            : kind === 'success'
            ? [10, 35, 14]
            : kind === 'medium'
            ? [12]
            : [6];
        nav.vibrate(pattern);
      }
    } catch {
      // Ignore unsupported browser vibration API errors
    }
    return;
  }

  try {
    if (kind === 'selection') {
      void Haptics.selectionAsync();
      return;
    }
    if (kind === 'success') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }
    const style =
      kind === 'heavy'
        ? Haptics.ImpactFeedbackStyle.Heavy
        : kind === 'light'
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium;
    void Haptics.impactAsync(style);
  } catch {
    try {
      Vibration.vibrate(kind === 'heavy' ? 18 : 10);
    } catch {
      // Ignore fallback errors
    }
  }
}

export default triggerHaptic;
