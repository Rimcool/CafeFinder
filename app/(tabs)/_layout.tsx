// app/_layout.tsx
import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { View, ActivityIndicator } from 'react-native';

function RootNavigator() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return; // wait until Firebase responds

    if (user) {
      router.replace('/(tabs)');
    } else {
      router.replace('/auth/login');
    }
  }, [user, loading]);

  // Show spinner while Firebase is checking auth
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F5EBD2', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#A03C14" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)"      options={{ headerShown: false }} />
      <Stack.Screen name="auth/login"  options={{ headerShown: false }} />
      <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
      <Stack.Screen name="cafe/[id]"   options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}