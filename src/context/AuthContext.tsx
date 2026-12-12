import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, getSupabaseConfigStatus } from '../services/supabase/supabaseClient';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  supabaseReady: boolean;
  supabaseStatusReason?: string;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ ok: boolean; message: string }>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const configStatus = getSupabaseConfigStatus();
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    if (!supabaseReady || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabaseReady]);

  const signUp = async (email: string, password: string, fullName?: string) => {
    if (!supabaseReady || !supabase) {
      return {
        ok: false,
        message: configStatus.reason || 'Supabase is not connected yet. Configure Project URL & Publishable/Anon key first.',
      };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName?.trim() || 'Farmer' } },
    });
    if (error) return { ok: false, message: error.message };
    if (data.user && !data.session) {
      return { ok: true, message: 'Account created. Please check your email to confirm before logging in.' };
    }
    return { ok: true, message: 'Account created and signed in.' };
  };

  const signIn = async (email: string, password: string) => {
    if (!supabaseReady || !supabase) {
      return {
        ok: false,
        message: configStatus.reason || 'Supabase is not connected yet.',
      };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: 'Signed in successfully.' };
  };

  const signOut = async () => {
    if (supabaseReady && supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
  };

  const sendPasswordReset = async (email: string) => {
    if (!supabaseReady || !supabase) {
      return { ok: false, message: 'Supabase is not connected yet.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: 'Password recovery email sent if account exists.' };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        supabaseReady,
        supabaseStatusReason: configStatus.reason,
        signUp,
        signIn,
        signOut,
        sendPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
