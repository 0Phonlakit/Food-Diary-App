import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { StoreProvider } from '../data/store';
import { C, T } from '../ui/kit';

export default function RootLayout() {
  return (
    <StoreProvider
      fallback={(error) => (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <T center color={error ? C.warn : C.mute}>
            {error ? `เปิดฐานข้อมูลไม่สำเร็จ: ${error}` : 'กำลังโหลด...'}
          </T>
        </View>
      )}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
    </StoreProvider>
  );
}
