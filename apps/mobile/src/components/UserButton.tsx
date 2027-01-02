import {
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/useAuth';
import { colors, fonts } from '../lib/theme';
import type { User } from '../lib/types';
import { Icon } from './Icon';
import { TempleBorder } from './TempleBorder';
import { Woven } from './Woven';

export function UserButton() {
  const { user, loading, isStaff, loginWithGoogle, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const insets = useSafeAreaInsets();

  // Checking a saved login, or logging in right now
  if (loading || busy) {
    return <ActivityIndicator color={colors.rose} />;
  }

  // Not logged in → "Sign in"
  if (!user) {
    return (
      <Pressable
        accessibilityRole="button"
        hitSlop={8}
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

  // Logged in → photo. Tap it for the account card
  const displayName = user.name ?? user.email;
  const roleLabel =
    user.role === 'OWNER' ? 'Owner' : user.role === 'STAFF' ? 'Staff' : null;

  return (
    <View style={styles.row}>
      {isStaff ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add dress"
          hitSlop={6}
          onPress={() => router.push('/staff/new')}
          style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
        >
          <View style={styles.addCircle}>
            <Icon name="plus" size={20} />
          </View>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Account: ${displayName}`}
        hitSlop={8}
        onPress={() => setMenuOpen(true)}
      >
        <Avatar user={user} size={38} />
      </Pressable>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setMenuOpen(false)}
      >
        {/* Tap anywhere outside the card to close it */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close account menu"
          style={styles.backdrop}
          onPress={() => setMenuOpen(false)}
        />
        <View style={[styles.card, { top: insets.top + 58 }]}>
          <Woven>
            <View style={styles.cardTop}>
              <Avatar user={user} size={52} />
              <View style={styles.cardText}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {displayName}
                </Text>
                <Text style={styles.cardEmail} numberOfLines={1}>
                  {user.email}
                </Text>
                {roleLabel ? <Text style={styles.cardRole}>{roleLabel}</Text> : null}
              </View>
            </View>
            <TempleBorder />
          </Woven>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMenuOpen(false);
              void logout();
            }}
            style={({ pressed }) => [styles.logout, pressed && styles.logoutPressed]}
          >
            <Icon name="logout" size={22} />
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

function Avatar({ user, size }: { user: User; size: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };

  return user.avatarUrl ? (
    <Image source={{ uri: user.avatarUrl }} style={[styles.avatar, shape]} />
  ) : (
    <View style={[styles.avatar, styles.initialBox, shape]}>
      <Text style={styles.initial}>
        {(user.name ?? user.email).charAt(0).toUpperCase()}
      </Text>
    </View>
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
    borderRadius: 999,
    backgroundColor: colors.plum,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  signInText: { color: colors.white, fontFamily: fonts.bold, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addButton: { borderRadius: 999, backgroundColor: colors.plum, padding: 5 },
  addPressed: { backgroundColor: colors.rose },
  addCircle: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.zari,
  },
  avatar: { borderWidth: 2, borderColor: colors.zari },
  initialBox: {
    backgroundColor: colors.rose,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: colors.white, fontFamily: fonts.bold, fontSize: 17 },

  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(43,27,39,0.45)',
  },
  card: {
    position: 'absolute',
    right: 12,
    width: 290,
    maxWidth: '92%',
    overflow: 'hidden',
    borderRadius: 14,
    backgroundColor: colors.white,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  cardText: { flex: 1, minWidth: 0 },
  cardName: { fontFamily: fonts.bold, fontSize: 18, color: colors.white },
  cardEmail: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  cardRole: { fontFamily: fonts.bold, fontSize: 14, color: colors.zari },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 58,
    paddingHorizontal: 20,
  },
  logoutPressed: { backgroundColor: colors.roseTint },
  logoutText: { fontFamily: fonts.semiBold, fontSize: 17, color: colors.plum },
});
