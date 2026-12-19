import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ChevronRight } from 'lucide-react-native';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
  PawlyTypography,
} from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

/**
 * Adaptive phone/tablet content container.
 * Uses full width with 16pt gutters on phones, and centers within 680pt on tablets.
 */
export function ResponsiveContainer({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { width } = useWindowDimensions();
  const isTablet = width >= PawlyLayout.tabletBreakpoint;

  return (
    <View
      style={[
        styles.responsiveBase,
        {
          paddingHorizontal: isTablet
            ? PawlyLayout.tabletGutter
            : PawlyLayout.horizontalGutter,
        },
        isTablet && styles.responsiveTablet,
        style,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * Apple HIG Inset Grouped Section (content layer — crisp opaque surface, no glass blur).
 */
export function GroupedSection({
  title,
  footer,
  action,
  children,
  style,
}: {
  title?: string;
  footer?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View style={[styles.sectionWrap, style]}>
      {(title || action) && (
        <View style={styles.sectionHeaderRow}>
          {title ? (
            <Text style={[styles.sectionHeader, { color: palette.textSecondary }]}>
              {title}
            </Text>
          ) : (
            <View />
          )}
          {action}
        </View>
      )}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.surface },
        ]}
      >
        {children}
      </View>
      {footer ? (
        <Text style={[styles.sectionFooter, { color: palette.textMuted }]}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Apple HIG Grouped List Row with >= 44pt touch target, leading icon, value, and chevron.
 */
export function GroupedRow({
  title,
  subtitle,
  value,
  leading,
  trailing,
  showChevron = false,
  showSeparator = true,
  destructive = false,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  showSeparator?: boolean;
  destructive?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const inner = (
    <View style={styles.rowInner}>
      {leading ? <View style={styles.rowLeading}>{leading}</View> : null}
      <View style={styles.rowBody}>
        <Text
          style={[
            styles.rowTitle,
            { color: destructive ? palette.lostText : palette.textPrimary },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[styles.rowSubtitle, { color: palette.textSecondary }]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text
          style={[styles.rowValue, { color: palette.textSecondary }]}
          numberOfLines={1}
        >
          {value}
        </Text>
      ) : null}
      {trailing}
      {showChevron ? (
        <ChevronRight size={18} color={palette.textMuted} strokeWidth={2} />
      ) : null}
    </View>
  );

  return (
    <View>
      {onPress ? (
        <Pressable
          onPress={() => {
            triggerHaptic('selection');
            onPress();
          }}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? title}
          style={({ pressed }) => [
            styles.rowTouch,
            pressed && {
              backgroundColor:
                palette.mode === 'dark'
                  ? 'rgba(255, 255, 255, 0.06)'
                  : 'rgba(28, 28, 30, 0.04)',
            },
          ]}
        >
          {inner}
        </Pressable>
      ) : (
        <View style={styles.rowTouch}>{inner}</View>
      )}
      {showSeparator ? (
        <View
          style={[
            styles.rowSeparator,
            {
              backgroundColor: palette.separator,
              marginLeft: leading ? 56 : 16,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

export const InsetGroupedSection = GroupedSection;
export const IOSListRow = GroupedRow;

export type PillButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tinted'
  | 'destructive'
  | 'plain';

/**
 * Minimalist Apple HIG Pill Button with guaranteed >= 44pt touch target.
 */
export function PillButton({
  label,
  icon,
  variant = 'primary',
  disabled = false,
  fullWidth = false,
  onPress,
  style,
  accessibilityLabel,
}: {
  label: string;
  icon?: React.ReactNode;
  variant?: PillButtonVariant;
  disabled?: boolean;
  fullWidth?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const bg =
    variant === 'primary'
      ? PawlyColors.primary
      : variant === 'destructive'
      ? palette.lostBorder
      : variant === 'tinted'
      ? palette.primary50
      : variant === 'secondary'
      ? palette.surfaceMuted
      : 'transparent';

  const fg =
    variant === 'primary' || variant === 'destructive'
      ? '#FFFFFF'
      : variant === 'tinted' || variant === 'plain'
      ? PawlyColors.primaryPressed
      : palette.textPrimary;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        triggerHaptic('light');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.pillBtn,
        { backgroundColor: bg },
        fullWidth && styles.pillBtnFull,
        disabled && styles.pillBtnDisabled,
        pressed && !disabled && styles.pillBtnPressed,
        style,
      ]}
    >
      {icon}
      <Text style={[styles.pillBtnText, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export interface SegmentedOption<T extends string> {
  key: T;
  label: string;
}

/**
 * Apple HIG Segmented Control (pill container, >= 44pt height, smooth withTiming slide).
 */
export function SegmentedPill<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const [width, setWidth] = useState(0);

  const pad = 4;
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.key === value)
  );
  const slotWidth = width > 0 ? (width - pad * 2) / Math.max(options.length, 1) : 0;

  const thumbX = useSharedValue(0);

  useEffect(() => {
    if (slotWidth > 0) {
      thumbX.value = withTiming(activeIndex * slotWidth, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [activeIndex, slotWidth, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    width: slotWidth,
    transform: [{ translateX: thumbX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.segTrack,
        { backgroundColor: palette.surfaceMuted },
        style,
      ]}
    >
      {slotWidth > 0 && (
        <Animated.View
          style={[
            styles.segThumb,
            PawlyShadow.card,
            { backgroundColor: PawlyColors.primary },
            thumbStyle,
          ]}
        />
      )}
      {options.map((opt) => {
        const selected = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => {
              if (!selected) {
                triggerHaptic('selection');
                onChange(opt.key);
              }
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.segTab}
          >
            <Text
              style={[
                styles.segLabel,
                { color: selected ? '#FFFFFF' : palette.textSecondary },
                selected && styles.segLabelActive,
              ]}
              numberOfLines={1}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Inclusive Status Badge (always pairs icon + text label, never color-only).
 */
export function StatusBadge({
  label,
  icon,
  tone = 'neutral',
}: {
  label: string;
  icon?: React.ReactNode;
  tone?: 'neutral' | 'orange' | 'success' | 'danger';
}) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  const bg =
    tone === 'orange'
      ? palette.primary50
      : tone === 'success'
      ? palette.vetVerifiedBg
      : tone === 'danger'
      ? palette.lostBg
      : palette.surfaceMuted;

  const fg =
    tone === 'orange'
      ? PawlyColors.primaryPressed
      : tone === 'success'
      ? palette.vetVerifiedText
      : tone === 'danger'
      ? palette.lostText
      : palette.textSecondary;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      {icon}
      <Text style={[styles.badgeText, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  responsiveBase: {
    width: '100%',
    alignSelf: 'center',
  },
  responsiveTablet: {
    maxWidth: PawlyLayout.maxContentWidth,
  },
  sectionWrap: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  sectionHeader: {
    ...PawlyTypography.footnote,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  sectionCard: {
    borderRadius: PawlyRadius.card,
    overflow: 'hidden',
  },
  sectionFooter: {
    ...PawlyTypography.caption1,
    paddingHorizontal: 6,
  },
  rowTouch: {
    minHeight: 48,
    justifyContent: 'center',
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PawlySpacing.lg,
    paddingVertical: 11,
    gap: 12,
  },
  rowLeading: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    ...PawlyTypography.body,
    fontWeight: '500',
  },
  rowSubtitle: {
    ...PawlyTypography.footnote,
    fontWeight: '400',
  },
  rowValue: {
    ...PawlyTypography.subheadline,
    maxWidth: 130,
  },
  rowSeparator: {
    height: 0.5,
  },
  pillBtn: {
    minHeight: PawlyLayout.minTouchTarget,
    paddingHorizontal: 18,
    borderRadius: PawlyRadius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pillBtnFull: {
    width: '100%',
  },
  pillBtnDisabled: {
    opacity: 0.45,
  },
  pillBtnPressed: {
    opacity: 0.82,
  },
  pillBtnText: {
    ...PawlyTypography.callout,
    fontWeight: '600',
  },
  segTrack: {
    minHeight: PawlyLayout.minTouchTarget,
    borderRadius: PawlyRadius.pill,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  segThumb: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: PawlyRadius.pill,
  },
  segTab: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  segLabel: {
    ...PawlyTypography.subheadline,
    fontWeight: '500',
  },
  segLabelActive: {
    fontWeight: '700',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: PawlyRadius.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    ...PawlyTypography.caption1,
    fontWeight: '600',
  },
});
