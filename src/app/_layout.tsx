import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { color } from '@/design';
import { ProfileProvider } from '@/features/profile/ProfileContext';

export default function RootLayout() {
  return (
    <ProfileProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
      <StatusBar style="dark" />
    </ProfileProvider>
  );
}
