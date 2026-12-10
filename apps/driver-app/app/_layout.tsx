/**
 * Driver app (A1) root. Route map and specs: docs/SCREENS.md §Driver app.
 * All screens run on mock data in src/mocks.ts until the API is wired (TODO(api) per screen).
 */
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { c } from '../src/ui/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.canvas } }} />
    </SafeAreaProvider>
  );
}
