/** Bottom tab bar: Home · Crossings · Receipts · Account (DESIGN.md §4 Driver app). Active = blue + icon + label. */
import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { c } from '../../src/ui/theme';

type Name = ComponentProps<typeof Feather>['name'];
const icon = (name: Name) =>
  function TabIcon({ color }: { color: string }) {
    return <Feather name={name} size={24} color={color} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.blue[700],
        tabBarInactiveTintColor: c[500],
        tabBarLabelStyle: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
        tabBarStyle: { height: 80, paddingTop: 8, paddingBottom: 16, borderTopColor: c[200], backgroundColor: c[0] },
        sceneStyle: { backgroundColor: c.canvas }
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="crossings" options={{ title: 'Crossings', tabBarIcon: icon('repeat') }} />
      <Tabs.Screen name="receipts" options={{ title: 'Receipts', tabBarIcon: icon('file-text') }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('user') }} />
    </Tabs>
  );
}
