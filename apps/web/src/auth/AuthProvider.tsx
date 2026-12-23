import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, tokenStore } from '../lib/api';
import type { User } from '../types';
import { AuthContext } from './auth-context';

type LoginResponse = {
  accessToken: string;
  user: User;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  // On page load: if we saved a wristband before, ask the API "who am I?"
  useEffect(() => {
    if (!tokenStore.get()) return;

    api<User>('/auth/me')
      .then(setUser)
      .catch(() => {
        // Wristband expired or invalid → forget it
        tokenStore.clear();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const data = await api<LoginResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
    tokenStore.set(data.accessToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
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
