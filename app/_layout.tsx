import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSettingsStore } from '../store/settingsStore';
import { getThemePalette } from '../constants/theme';
import { requestNotificationPermission } from '../lib/notifications';

export default function RootLayout() {
  const { loadSettings, isDark } = useSettingsStore();
  const theme = getThemePalette(isDark);

  useEffect(() => {
    loadSettings();
    requestNotificationPermission();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.bg }}>
      <SafeAreaProvider>
        <StatusBar
          style={isDark ? 'light' : 'dark'}
          backgroundColor={theme.bg}
          translucent={false}
        />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.bg },
            // Smooth 120Hz-friendly transitions
            animation: 'fade_from_bottom',
            animationDuration: 200,
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
          <Stack.Screen
            name="chat/[id]"
            options={{
              presentation: 'card',
              animation: 'slide_from_right',
              animationDuration: 250,
            }}
          />
          <Stack.Screen name="+not-found" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
