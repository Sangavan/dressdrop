import {
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { Image } from 'expo-image';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth } from '../auth/useAuth';

export function UserButton() {
  const { user, loading, loginWithGoogle, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  // Checking a saved login, or logging in right now
  if (loading || busy) {
    return <ActivityIndicator color="#e11d48" />;
  }

  // Not logged in → "Sign in"
  if (!user) {
    return (
      <Pressable
        style={styles.signInButton}
        onPress={async () => {
          setBusy(true);
          try {
            await loginWithGoogle();
          } catch (error) {
            Alert.alert('Login failed', friendlyError(error));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Text style={styles.signInText}>Sign in</Text>
      </Pressable>
    );
  }

  // Logged in → photo (tap for menu)
  const displayName = user.name ?? user.email;
  const roleLabel =
    user.role === 'OWNER'
      ? '👑 Owner'
      : user.role === 'STAFF'
        ? '👔 Staff'
        : '🛍️ Customer';

  return (
    <Pressable
      hitSlop={8}
      onPress={() =>
        Alert.alert(displayName, `${user.email}\n${roleLabel}`, [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Log out',
            style: 'destructive',
            onPress: () => void logout(),
          },
        ])
      }
    >
      {user.avatarUrl ? (
        <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.initialBox]}>
          <Text style={styles.initial}>
            {displayName.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

// Turn Google's error codes into words a person understands
function friendlyError(error: unknown): string {
  if (isErrorWithCode(error)) {
    if (error.code === statusCodes.IN_PROGRESS) {
      return 'Login is already in progress.';
    }
    if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      return 'Google Play Services is not available or needs an update.';
    }
    if (String(error.code) === '10') {
      return 'Google setup problem (DEVELOPER_ERROR). Check the package name, SHA-1 and Web Client ID, or wait a few minutes and try again.';
    }
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}

const styles = StyleSheet.create({
  signInButton: {
    backgroundColor: '#e11d48',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  signInText: { color: '#ffffff', fontWeight: '600', fontSize: 14 },
  avatar: { width: 34, height: 34, borderRadius: 17 },
  initialBox: {
    backgroundColor: '#ffe4e6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: '#be123c', fontWeight: '700' },
});
