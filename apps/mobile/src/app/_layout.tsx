import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { AuthProvider } from '../auth/AuthProvider';
import { UserButton } from '../components/UserButton';
import { queryClient } from '../lib/queryClient';

// Tell Google which "address" (audience) the ID token must be for → our backend
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Stack
          screenOptions={{
            headerTitle: '👗 DressDrop',
            headerTintColor: '#e11d48',
            headerStyle: { backgroundColor: '#ffffff' },
            contentStyle: { backgroundColor: '#fff1f2' },
          }}
        >
          <Stack.Screen
            name="index"
            options={{ headerRight: () => <UserButton /> }}
          />
        </Stack>
      </AuthProvider>
    </QueryClientProvider>
  );
}
