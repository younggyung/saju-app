import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { color } from '@/design';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
      <StatusBar style="dark" />
    </>
  );
}
