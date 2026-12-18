import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Check, ChevronsUpDown } from 'lucide-react-native';
import { getPawlyPalette, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

export interface PawlySelectOption<T extends string> {
  key: T;
  label: string;
  badge?: string;
}

interface PawlySelectProps<T extends string> {
  label: string;
  options: PawlySelectOption<T>[];
  value: T;
  open: boolean;
  onToggleOpen: () => void;
  onChange: (value: T) => void;
}

const MENU_WIDTH = 244;
const ROW_HEIGHT = 46;
const MENU_PADDING = 8;

/**
 * iOS-style floating select dropdown (UIMenu popover).
 * Trigger shows Label (left), muted selected value + ChevronsUpDown (right).
 * Opening displays a frosted white floating popover with left-aligned checkmark gutter.
 */
export function PawlySelect<T extends string>({
  label,
  options,
  value,
  open,
  onToggleOpen,
  onChange,
}: PawlySelectProps<T>) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';
  const { width: winW, height: winH } = useWindowDimensions();

  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, width: 320, height: 48 });
  const [mounted, setMounted] = useState(open);

  const scaleX = useSharedValue(0.35);
  const scaleY = useSharedValue(0.28);
  const translateY = useSharedValue(-10);
  const opacity = useSharedValue(0);

  const finishUnmount = () => {
    setMounted(false);
  };

  useEffect(() => {
    if (open) {
      setMounted(true);
      triggerRef.current?.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) {
          setAnchor({ x, y, width, height });
        }
      });
      // Snappy water-bubble jelly bloom
      scaleX.value = 0.54;
      scaleY.value = 0.46;
      translateY.value = -6;
      opacity.value = 0;

      opacity.value = withTiming(1, {
        duration: 95,
        easing: Easing.out(Easing.cubic),
      });
      scaleX.value = withSpring(1, {
        damping: 16,
        stiffness: 460,
        mass: 0.5,
      });
      scaleY.value = withSpring(1, {
        damping: 15,
        stiffness: 420,
        mass: 0.52,
      });
      translateY.value = withSpring(0, {
        damping: 18,
        stiffness: 440,
        mass: 0.5,
      });
    } else if (mounted) {
      opacity.value = withTiming(0, { duration: 80, easing: Easing.in(Easing.cubic) });
      scaleX.value = withTiming(0.72, { duration: 85, easing: Easing.in(Easing.cubic) });
      scaleY.value = withTiming(
        0.64,
        { duration: 85, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(finishUnmount)();
          }
        }
      );
      translateY.value = withTiming(-5, { duration: 85, easing: Easing.in(Easing.cubic) });
    }
  }, [open, mounted, opacity, scaleX, scaleY, translateY]);

  const menuAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
    ],
  }));

  const selected = options.find((o) => o.key === value) ?? options[0];

  // Position floating menu near right side of trigger, clamped cleanly inside viewport
  const estimatedMenuH = Math.min(options.length * ROW_HEIGHT + MENU_PADDING * 2 + 12, 340);
  const menuLeft = Math.max(
    PawlySpacing.md,
    Math.min(anchor.x + anchor.width - MENU_WIDTH, winW - MENU_WIDTH - PawlySpacing.md)
  );
  const prefersBelow = anchor.y + estimatedMenuH + 24 < winH;
  const menuTop = prefersBelow
    ? Math.max(54, anchor.y - 4)
    : Math.max(54, anchor.y + anchor.height - estimatedMenuH + 4);

  const optionItems = options.map((opt, idx) => {
    const isSelected = opt.key === value;
    const isSeparatedTail = options.length >= 5 && idx === options.length - 1;

    return (
      <React.Fragment key={opt.key}>
        {isSeparatedTail && (
          <View
            style={[
              styles.tailDivider,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.12)'
                  : 'rgba(22, 22, 28, 0.1)',
              },
            ]}
          />
        )}
        <Animated.View
          entering={FadeInDown.delay(Math.min(idx * 10, 50))
            .duration(115)
            .springify()
            .damping(18)}
        >
          <Pressable
            onPress={() => {
              triggerHaptic('selection');
              onChange(opt.key);
              onToggleOpen();
            }}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.option,
              pressed && {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.09)'
                  : 'rgba(22, 22, 28, 0.05)',
              },
              Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
            ]}
          >
            {/* Fixed left checkmark gutter like iOS UIMenu */}
            <View style={styles.checkGutter}>
              {isSelected && (
                <Check
                  size={16}
                  color={isDark ? '#FFFFFF' : '#16161A'}
                  strokeWidth={2.5}
                />
              )}
            </View>

            <Text
              style={[
                styles.optionLabel,
                { color: isDark ? '#FFFFFF' : '#16161A' },
                isSelected && styles.optionLabelActive,
              ]}
              numberOfLines={1}
            >
              {opt.label}
            </Text>
          </Pressable>
        </Animated.View>
      </React.Fragment>
    );
  });

  return (
    <View style={styles.wrap} ref={triggerRef} collapsable={false}>
      <Pressable
        onPress={() => {
          triggerHaptic('light');
          triggerRef.current?.measureInWindow((x, y, width, height) => {
            if (width > 0 && height > 0) {
              setAnchor({ x, y, width, height });
            }
          });
          onToggleOpen();
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${label}: ${selected?.label}`}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.08)'
              : 'rgba(255, 255, 255, 0.92)',
            borderColor: isDark
              ? 'rgba(255, 255, 255, 0.12)'
              : 'rgba(22, 22, 28, 0.06)',
          },
          Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
          pressed && { opacity: 0.78 },
        ]}
      >
        <Text style={[styles.label, { color: palette.textPrimary }]}>{label}</Text>
        <View style={styles.valueWrap}>
          <Text
            style={[styles.valueText, { color: palette.textSecondary }]}
            numberOfLines={1}
          >
            {selected?.label}
          </Text>
          <ChevronsUpDown
            size={15}
            color={palette.textMuted}
            strokeWidth={2.1}
          />
        </View>
      </Pressable>

      {/* Floating iOS-style UIMenu Popover */}
      <Modal
        visible={mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={onToggleOpen}
      >
        <View style={styles.modalLayer}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onToggleOpen}
            accessibilityLabel="Close menu"
          />

          <Animated.View
            style={[
              styles.popover,
              {
                left: anchor.width > 0 ? menuLeft : undefined,
                top: anchor.y > 0 ? menuTop : '28%',
                width: MENU_WIDTH,
                backgroundColor: isDark
                  ? 'rgba(38, 38, 44, 0.94)'
                  : 'rgba(255, 255, 255, 0.94)',
                borderColor: isDark
                  ? 'rgba(255, 255, 255, 0.14)'
                  : 'rgba(255, 255, 255, 0.98)',
              },
              Platform.OS === 'web' &&
                ({
                  transformOrigin: prefersBelow ? 'top right' : 'bottom right',
                  WebkitBackdropFilter: 'blur(26px) saturate(190%)',
                  backdropFilter: 'blur(26px) saturate(190%)',
                  boxShadow: isDark
                    ? '0px 18px 42px rgba(0, 0, 0, 0.52), 0px 0px 0px 1px rgba(255, 255, 255, 0.08)'
                    : '0px 18px 42px rgba(22, 22, 28, 0.16), 0px 2px 8px rgba(22, 22, 28, 0.06)',
                } as object),
              menuAnimStyle,
            ]}
          >
            {options.length > 6 ? (
              <ScrollView
                style={styles.optionScroll}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
              >
                {optionItems}
              </ScrollView>
            ) : (
              optionItems
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  trigger: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  valueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  valueText: {
    fontSize: 14.5,
    fontWeight: '500',
  },
  modalLayer: {
    flex: 1,
    backgroundColor: 'rgba(22, 22, 28, 0.04)',
  },
  popover: {
    position: 'absolute',
    borderRadius: 26,
    borderWidth: 1,
    paddingVertical: MENU_PADDING,
    paddingHorizontal: 6,
    overflow: 'hidden',
    ...Platform.select({
      default: {
        shadowColor: '#000000',
        shadowOpacity: 0.16,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 12 },
        elevation: 14,
      },
      web: {},
    }),
  },
  optionScroll: {
    maxHeight: 310,
  },
  option: {
    minHeight: ROW_HEIGHT,
    borderRadius: 16,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkGutter: {
    width: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '400',
    letterSpacing: -0.2,
  },
  optionLabelActive: {
    fontWeight: '600',
  },
  tailDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 6,
    marginHorizontal: 14,
  },
});

export default PawlySelect;
