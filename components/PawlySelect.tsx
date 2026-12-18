/* Lucian UX/UI Prompt #031 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#031 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Check, ChevronDown } from 'lucide-react-native';
import { getPawlyPalette, PawlyColors, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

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

/**
 * Ported from Lucian UX/UI Prompt #031 (Custom select listbox).
 * Rotating chevron trigger + smooth inline animated listbox with active checkmark.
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

  const selected = options.find((o) => o.key === value) ?? options[0];
  const rotation = useSharedValue(open ? 180 : 0);

  useEffect(() => {
    rotation.value = withSpring(open ? 180 : 0, {
      damping: 18,
      stiffness: 240,
    });
  }, [open, rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(18)}
      style={styles.wrap}
    >
      <Pressable
        onPress={onToggleOpen}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${label}: ${selected?.label}`}
        style={[
          styles.trigger,
          {
            backgroundColor: palette.surfaceMuted,
            borderColor: open ? PawlyColors.primary : palette.border,
          },
        ]}
      >
        <Text style={[styles.label, { color: palette.textPrimary }]}>{label}</Text>
        <View style={styles.valueWrap}>
          <Text style={[styles.valueText, { color: palette.textSecondary }]}>
            {selected?.label}
          </Text>
          <Animated.View style={chevronStyle}>
            <ChevronDown size={17} color={palette.textMuted} strokeWidth={2.1} />
          </Animated.View>
        </View>
      </Pressable>

      {open && (
        <Animated.View
          entering={FadeIn.duration(160)}
          exiting={FadeOut.duration(120)}
          style={[
            styles.dropdown,
            PawlyShadow.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          {options.map((opt) => {
            const isSelected = opt.key === value;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  onChange(opt.key);
                  onToggleOpen();
                }}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.option,
                  isSelected && { backgroundColor: palette.surfaceMuted },
                ]}
              >
                <Text
                  style={[
                    styles.optionLabel,
                    { color: palette.textPrimary },
                    isSelected && { fontWeight: '700' },
                  ]}
                >
                  {opt.label}
                </Text>
                {isSelected && (
                  <Check size={16} color={PawlyColors.primaryPressed} strokeWidth={2.5} />
                )}
              </Pressable>
            );
          })}
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  trigger: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  valueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  valueText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  dropdown: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 5,
    gap: 3,
  },
  option: {
    height: 42,
    borderRadius: 11,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default PawlySelect;
