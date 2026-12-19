import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PawlyEmptyState } from '@/components/ui/PawlyEmptyState';
import { getPawlyPalette, PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { Info } from 'lucide-react-native';

export default function ModalScreen() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <PawlyEmptyState
        icon={<Info size={24} color={PawlyColors.primaryPressed} />}
        title="Pawly"
        description="Smart pet care, health records, and QR/NFC protection."
        actionLabel="Done"
        onAction={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
      />
    </View>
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
