import {
  Figtree_400Regular,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_900Black,
} from '@expo-google-fonts/figtree';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColorScheme } from '../hooks/use-color-scheme';
import { usePushNotifications } from '../hooks/usePushNotifications';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();



import { StatusBar } from 'expo-status-bar';

// Expo Router usa este export para mostrar una pantalla de error recuperable
// en vez de una pantalla en blanco/roja cuando algo revienta en render.
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={errorStyles.container}>
      <Text style={errorStyles.title}>Algo salió mal</Text>
      <Text style={errorStyles.message}>{error?.message || 'Ocurrió un error inesperado.'}</Text>
      <TouchableOpacity style={errorStyles.button} onPress={retry}>
        <Text style={errorStyles.buttonText}>Reintentar</Text>
      </TouchableOpacity>
    </View>
  );
}

const errorStyles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12, backgroundColor: '#F3F4F6' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  message: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
  button: { backgroundColor: '#7E22CE', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 20, marginTop: 8 },
  buttonText: { color: 'white', fontWeight: 'bold' },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  usePushNotifications();

  const [loaded, error] = useFonts({
    'Figtree-400Regular': Figtree_400Regular,
    'Figtree-600SemiBold': Figtree_600SemiBold,
    'Figtree-700Bold': Figtree_700Bold,
    'Figtree-900Black': Figtree_900Black,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
