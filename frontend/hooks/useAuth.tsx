'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, getAuthToken, setAuthToken, removeAuthToken } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  store?: {
    id: string;
    name: string;
    slug: string;
    subscription_plan: string;
    subscription_status: string;
    trial_ends_at: string | null;
  } | null;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    fullName?: string,
    storeName?: string,
  ) => Promise<{ error: Error | null; user?: AuthUser | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session from token on mount
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    api.get<{ user: AuthUser }>('/auth/me')
      .then(({ user }) => setUser(user))
      .catch(() => removeAuthToken())
      .finally(() => setLoading(false));
  }, []);

  const signUp = async (
    email: string,
    password: string,
    fullName?: string,
    storeName?: string,
  ) => {
    try {
      const data = await api.post<{ token: string; user: AuthUser }>('/auth/register', {
        email,
        password,
        name: fullName,
        store_name: storeName ?? fullName ?? email.split('@')[0],
      });
      setAuthToken(data.token);
      setUser(data.user);
      return { error: null, user: data.user };
    } catch (e) {
      return { error: e as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const data = await api.post<{ token: string; user: AuthUser }>('/auth/login', {
        email,
        password,
      });
      setAuthToken(data.token);
      setUser(data.user);
      return { error: null };
    } catch (e) {
      return { error: e as Error };
    }
  };

  const signOut = async () => {
    try {
      await api.post('/auth/logout');
    } catch { /* ignore */ }
    removeAuthToken();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const { user } = await api.get<{ user: AuthUser }>('/auth/me');
      setUser(user);
    } catch { /* ignore */ }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
