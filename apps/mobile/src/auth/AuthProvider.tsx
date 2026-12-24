import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, ApiError, tokenStore } from '../lib/api';
import type { User } from '../lib/types';
import { AuthContext } from './auth-context';

type LoginResponse = {
  accessToken: string;
  user: User;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // When the app opens: do we have a saved wristband? Ask "who am I?"
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const token = await tokenStore.get();
        if (!token) return;
        const me = await api<User>('/auth/me');
        if (active) setUser(me);
      } catch (error) {
        // Only forget the token if the API says it's expired/invalid (401).
        // If the server just can't be reached, keep it for next time.
        if (error instanceof ApiError && error.status === 401) {
          await tokenStore.clear();
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const loginWithGoogle = useCallback(async () => {
    // 1. Make sure Google Play Services is ready on this phone
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    // 2. Show Google's account chooser
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) {
      return false; // user closed the popup
    }

    // 3. The Google ID token 🪪 (addressed to our WEB client ID)
    const idToken = response.data.idToken;
    if (!idToken) {
      throw new Error(
        'Google did not return a login token. Check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.',
      );
    }

    // 4. Our backend checks it and gives our JWT 🎟️
    const data = await api<LoginResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });

    // 5. Save the wristband in the secure vault 🔐
    await tokenStore.set(data.accessToken);
    setUser(data.user);
    return true;
  }, []);

  const logout = useCallback(async () => {
    await tokenStore.clear();
    try {
      // Also forget the Google account, so next time the chooser shows again
      await GoogleSignin.signOut();
    } catch {
      // not important if this fails
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isStaff: user?.role === 'STAFF' || user?.role === 'OWNER',
      loginWithGoogle,
      logout,
    }),
    [user, loading, loginWithGoogle, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
