import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import {
  getPawlyPalette,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
  PawlyTypography,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { PillButton } from './PawlyPrimitives';

/**
 * Unified Apple HIG Empty State card.
 * Clean centered icon badge, concise title + subtitle, optional pill CTA (>= 44pt).
 */
export function PawlyEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
  style,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface },
        compact && styles.cardCompact,
        style,
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: palette.surfaceWarm }]}>
        {icon}
      </View>
      <Text style={[styles.title, { color: palette.textPrimary }]}>{title}</Text>
      {description ? (
        <Text style={[styles.desc, { color: palette.textSecondary }]}>
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <View style={styles.ctaWrap}>
          <PillButton label={actionLabel} onPress={onAction} variant="primary" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: PawlyRadius.card,
    paddingHorizontal: PawlySpacing.xl,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 8,
  },
  cardCompact: {
    paddingVertical: 20,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    ...PawlyTypography.headline,
    textAlign: 'center',
  },
  desc: {
    ...PawlyTypography.subheadline,
    textAlign: 'center',
    maxWidth: 280,
  },
  ctaWrap: {
    marginTop: 8,
  },
});
