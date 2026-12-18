import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PawlyColors, PawlySpacing } from '@/constants/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightElement?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, rightElement }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
      <SpringPressable onPress={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={20} color={PawlyColors.textPrimary} />
      </SpringPressable>
      <View style={styles.titleWrap}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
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
    backgroundColor: PawlyColors.background,
    borderBottomWidth: 1,
    borderBottomColor: PawlyColors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PawlyColors.surface,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3, color: PawlyColors.textPrimary },
  subtitle: { fontSize: 12, color: PawlyColors.textSecondary, marginTop: 1 },
  rightWrap: { minWidth: 40, alignItems: 'flex-end' },
});

export default ScreenHeader;
