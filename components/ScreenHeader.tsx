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
      <SpringPressable onPress={() => slideBack()} style={styles.backBtn}>
        <ArrowLeft size={20} color={palette.textPrimary} />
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
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 12, marginTop: 1 },
  rightWrap: { minWidth: 40, alignItems: 'flex-end' },
});

export default ScreenHeader;
