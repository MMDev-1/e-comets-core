import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { adaptLaravelUserToSupabaseShape } from '@/lib/adaptLaravelUser';
import {
  clearStoredLaravelToken,
  formatLaravelError,
  getStoredLaravelToken,
  isLaravelAuthEnabled,
} from '@/lib/laravelApi';
import { laravelFetchCurrentUser, laravelLogin, laravelLogout, laravelRegister } from '@/lib/laravelAuth';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    fullName?: string,
  ) => Promise<{
    error: Error | null;
    user?: User | null;
    session?: Session | null;
  }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function laravelSessionFromToken(token: string, u: User): Session {
  return {
    access_token: token,
    token_type: 'bearer',
    expires_in: -1,
    refresh_token: '',
    user: u,
  } as Session;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLaravelAuthEnabled()) {
      let cancelled = false;
      (async () => {
        const token = getStoredLaravelToken();
        if (!token) {
          if (!cancelled) {
            setLoading(false);
          }
          return;
        }
        try {
          const lu = await laravelFetchCurrentUser();
          if (cancelled) {
            return;
          }
          const adapted = adaptLaravelUserToSupabaseShape(lu);
          setUser(adapted);
          setSession(laravelSessionFromToken(token, adapted));
        } catch {
          clearStoredLaravelToken();
          if (!cancelled) {
            setUser(null);
            setSession(null);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session: sess } }) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName?: string) => {
    if (isLaravelAuthEnabled()) {
      try {
        const { user: lu, token } = await laravelRegister({
          name: fullName?.trim() || email.split('@')[0] || 'Merchant',
          email,
          password,
        });
        const adapted = adaptLaravelUserToSupabaseShape(lu);
        setUser(adapted);
        setSession(laravelSessionFromToken(token, adapted));
        return { error: null, user: adapted, session: laravelSessionFromToken(token, adapted) };
      } catch (e) {
        return { error: new Error(formatLaravelError(e)), user: null, session: null };
      }
    }

    const redirectUrl = `${window.location.origin}/`;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { full_name: fullName },
      },
    });

    return { error, user: data?.user, session: data?.session };
  };

  const signIn = async (email: string, password: string) => {
    if (isLaravelAuthEnabled()) {
      try {
        const { user: lu, token } = await laravelLogin(email, password);
        const adapted = adaptLaravelUserToSupabaseShape(lu);
        setUser(adapted);
        setSession(laravelSessionFromToken(token, adapted));
        return { error: null };
      } catch (e) {
        return { error: new Error(formatLaravelError(e)) };
      }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error };
  };

  const signOut = async () => {
    if (isLaravelAuthEnabled()) {
      try {
        await laravelLogout();
      } catch (error) {
        console.error('Sign out error:', error);
        clearStoredLaravelToken();
      }
      setSession(null);
      setUser(null);
      return;
    }

    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setSession(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
