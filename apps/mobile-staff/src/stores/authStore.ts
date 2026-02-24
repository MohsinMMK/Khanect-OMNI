import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setSession: (session: Session | null) => void;
  initializeAuth: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  refreshSession: () => Promise<Session | null>;
  signOut: () => Promise<void>;
}

let hasInitializedListener = false;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
  setSession: (session) => set({
    session,
    user: session?.user ?? null,
    isAuthenticated: !!session,
  }),
  initializeAuth: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: !!session,
      isLoading: false,
    });

    if (!hasInitializedListener) {
      hasInitializedListener = true;
      supabase.auth.onAuthStateChange((_event, currentSession) => {
        set({
          session: currentSession,
          user: currentSession?.user ?? null,
          isAuthenticated: !!currentSession,
          isLoading: false,
        });
      });
    }
  },
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    set({
      session: data.session,
      user: data.user,
      isAuthenticated: !!data.session,
      isLoading: false,
    });
  },
  refreshSession: async () => {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) return null;

    set({
      session: data.session,
      user: data.session.user,
      isAuthenticated: true,
      isLoading: false,
    });

    return data.session;
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));

