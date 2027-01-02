import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthProvider } from '../auth/AuthProvider';
import { useAuth } from '../auth/useAuth';
import { UserButton } from '../components/UserButton';
import { queryClient } from '../lib/queryClient';
import { colors, fonts } from '../lib/theme';

// Keep the splash screen until our fonts are ready
void SplashScreen.preventAutoHideAsync();

// Tell Google which "address" (audience) the ID token must be for → our backend
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    [fonts.regular]: require('../../assets/fonts/AnekLatin-Regular.ttf'),
    [fonts.semiBold]: require('../../assets/fonts/AnekLatin-SemiBold.ttf'),
    [fonts.bold]: require('../../assets/fonts/AnekLatin-Bold.ttf'),
    [fonts.display]: require('../../assets/fonts/AnekLatin-Display.ttf'),
  });
  // If the fonts fail, still open the app (with the phone's own font)
  const ready = fontsLoaded || fontsError !== null;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootStack />
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RootStack() {
  const { isStaff } = useAuth();

  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.plum,
        headerTitleStyle: { fontFamily: fonts.semiBold, fontSize: 18 },
        headerStyle: { backgroundColor: colors.white },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.mist },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'DressDrop',
          headerTitle: () => <Logo />,
          headerRight: () => <UserButton />,
        }}
      />
      {/* Customers cannot open this screen (the API checks the role too) */}
      <Stack.Protected guard={isStaff}>
        <Stack.Screen name="staff/new" options={{ title: 'Add a dress' }} />
      </Stack.Protected>
    </Stack>
  );
}

function Logo() {
  return (
    <View style={styles.logo}>
      <Image
        source={require('../../assets/images/icon.png')}
        style={styles.logoMark}
      />
      <Text style={styles.logoText}>DressDrop</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logoMark: { width: 32, height: 32, borderRadius: 6 },
  logoText: { fontFamily: fonts.display, fontSize: 21, color: colors.plum },
});
