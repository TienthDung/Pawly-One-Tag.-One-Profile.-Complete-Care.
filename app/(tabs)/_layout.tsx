import React from 'react';
import { Tabs, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PawlyTabBar } from '@/components/PawlyTabBar';
import { getPawlyPalette } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export const unstable_settings = {
  anchor: 'home',
};

export default function TabsLayout() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const segments = useSegments() as string[];
  const useLightStatusBar =
    segments.includes('home') ||
    segments.includes('profile') ||
    segments[segments.length - 1] === '(tabs)';

  return (
    <>
      <StatusBar
        style={useLightStatusBar ? 'light' : themeMode === 'dark' ? 'light' : 'dark'}
        animated
      />
      <Tabs
        tabBar={(props) => <PawlyTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: palette.background },
        }}
      >
        <Tabs.Screen name="care" options={{ title: 'Care' }} />
        <Tabs.Screen name="health" options={{ title: 'Health' }} />
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="safety" options={{ title: 'Safety' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      </Tabs>
    </>
  );
}
