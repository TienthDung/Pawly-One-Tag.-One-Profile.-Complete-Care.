import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { PawlyEmptyState } from '@/components/ui/PawlyEmptyState';
import { getPawlyPalette, PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { Compass } from 'lucide-react-native';

export default function NotFoundScreen() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={[styles.container, { backgroundColor: palette.background }]}>
        <PawlyEmptyState
          icon={<Compass size={26} color={PawlyColors.primaryPressed} />}
          title="Page not found"
          description="This screen is no longer available."
          actionLabel="Go to Home"
          onAction={() => router.replace('/(tabs)/home')}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});
