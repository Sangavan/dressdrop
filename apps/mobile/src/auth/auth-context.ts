import { createContext } from 'react';
import type { User } from '../lib/types';

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  isStaff: boolean;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
