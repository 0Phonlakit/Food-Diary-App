import { Redirect, router, Tabs } from 'expo-router';
import { View } from 'react-native';

import { useStore } from '../../data/store';
import { C, T } from '../../ui/kit';

const TABS = [
  ['index', 'วันนี้', '🏠'],
  ['progress', 'คืบหน้า', '📈'],
  ['new', '', '＋'],
  ['coach', 'โค้ช', '💬'],
  ['profile', 'ฉัน', '👤'],
] as const;

export default function TabLayout() {
  const { settings } = useStore();
  if (!settings.profile) return <Redirect href="/onboarding" />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.deep, tabBarInactiveTintColor: C.mute }}>
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: name === 'new' ? 'เพิ่มอาหาร' : title,
            tabBarIcon: () =>
              name === 'new' ? (
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' }}>
                  <T size={22} color="#fff">{icon}</T>
                </View>
              ) : (
                <T size={18}>{icon}</T>
              ),
          }}
          listeners={
            name === 'new'
              ? {
                  tabPress: (event) => {
                    event.preventDefault();
                    router.push('/add');
                  },
                }
              : undefined
          }
        />
      ))}
    </Tabs>
  );
}
