import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft } from 'lucide-react-native';
import { usePushSlideBack } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getPawlyPalette, PawlySpacing } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, rightElement }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const slideBack = usePushSlideBack();
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 14) + 6,
          backgroundColor: palette.background,
          borderBottomColor: palette.border,
        },
      ]}
    >
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <SpringPressable
        onPress={() => slideBack()}
        style={styles.backBtn}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <ArrowLeft size={21} color={palette.textPrimary} />
      </SpringPressable>
      <View style={styles.titleWrap}>
        <Text style={[styles.title, { color: palette.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: palette.textSecondary }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.rightWrap}>{rightElement}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: PawlySpacing.lg,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', letterSpacing: -0.25 },
  subtitle: { fontSize: 12.5, marginTop: 1 },
  rightWrap: { minWidth: 44, alignItems: 'flex-end' },
});

export default ScreenHeader;
