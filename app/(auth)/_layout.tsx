import { Stack } from 'expo-router';
import { PawlyColors } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: PawlyColors.background },
        animation: 'slide_from_right',
      }}
    />
  );
}
