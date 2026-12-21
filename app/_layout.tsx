import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getPawlyPalette } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';

export default function RootLayout() {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: palette.background }}>
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} animated />
        <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="splash" options={{ animation: 'fade' }} />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="pets/index" />
        <Stack.Screen name="pets/[id]" />
        <Stack.Screen
          name="pets/new"
          options={{
            presentation: 'transparentModal',
            animation: 'none',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen name="health/[recordId]" />
        <Stack.Screen
          name="health/add"
          options={{
            presentation: 'transparentModal',
            animation: 'none',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen name="health/pet/[petId]" />
        <Stack.Screen
          name="care/task-form"
          options={{
            presentation: 'transparentModal',
            animation: 'none',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen
          name="care/invite-family"
          options={{
            presentation: 'transparentModal',
            animation: 'none',
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
        <Stack.Screen name="safety/scan-qr" />
        <Stack.Screen name="safety/pet-map" />
        <Stack.Screen name="safety/bulk-lost" />
        <Stack.Screen name="safety/public-preview" />
        <Stack.Screen name="chat/index" />
        <Stack.Screen name="chat/[roomId]" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="billing/plans" />
        <Stack.Screen name="billing/checkout" />
        <Stack.Screen name="billing/history" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="settings/account" />
        <Stack.Screen name="settings/security" />
        <Stack.Screen name="settings/notifications" />
        <Stack.Screen name="settings/privacy" />
        <Stack.Screen name="settings/preferences" />
      </Stack>
      </View>
    </SafeAreaProvider>
  );
}
