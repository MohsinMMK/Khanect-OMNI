import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  clearTokens as clearGatewayTokens,
  storeGatewayTokens,
} from '../lib/auth/token';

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

async function syncGatewayTokens(session: Session | null): Promise<void> {
  if (!session?.access_token || !session.refresh_token) {
    await clearGatewayTokens();
    return;
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresIn = (session as { expires_in?: number }).expires_in ?? 3600;
  const expiresAt = session.expires_at ?? issuedAt + expiresIn;
  const tenantId = session.user?.user_metadata?.tenant_id as string | undefined;

  await storeGatewayTokens({
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt,
    issuedAt,
    tenantId,
  });
}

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
    await syncGatewayTokens(session);
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: !!session,
      isLoading: false,
    });

    if (!hasInitializedListener) {
      hasInitializedListener = true;
      supabase.auth.onAuthStateChange((_event, currentSession) => {
        void syncGatewayTokens(currentSession).catch(() => undefined);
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
    await syncGatewayTokens(data.session);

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
    await syncGatewayTokens(data.session);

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
    await clearGatewayTokens();
    set({
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));
