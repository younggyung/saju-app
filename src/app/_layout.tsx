import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { color } from '@/design';
import { ProfileProvider } from '@/features/profile/ProfileContext';
import { PurchasesProvider } from '@/features/purchases/PurchasesContext';

export default function RootLayout() {
  return (
    <ProfileProvider>
      <PurchasesProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />
        <StatusBar style="dark" />
      </PurchasesProvider>
    </ProfileProvider>
  );
}
