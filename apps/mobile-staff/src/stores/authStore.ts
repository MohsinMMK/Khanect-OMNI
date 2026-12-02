import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { signOutWithLocalFallback } from '@khanect/shared/auth';
import { supabase } from '../lib/supabase';
import {
  clearTokens as clearGatewayTokens,
  syncTokensFromSession,
  decodeJwtRole,
  decodeJwtStaffId,
} from '../lib/auth/token';
import { queryClient } from '../lib/query-client';

type StaffRole = 'admin' | 'provider' | 'fulfillment' | 'facilities' | 'super_admin' | null;

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  role: StaffRole;
  staffId: string | null;
  biometricEnabled: boolean;
  setSession: (session: Session | null) => void;
  setBiometricEnabled: (enabled: boolean) => void;
  initializeAuth: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  refreshSession: () => Promise<Session | null>;
  signOut: () => Promise<void>;
}

type SessionDerivedState = Pick<
  AuthState,
  'session' | 'user' | 'isAuthenticated' | 'isLoading' | 'role' | 'staffId'
>;

let hasInitializedListener = false;

/**
 * Store state derived from a Supabase session. Role and staff id come from
 * trusted JWT claims only (see decode-jwt.ts).
 */
function stateFromSession(session: Session | null): SessionDerivedState {
  return {
    session,
    user: session?.user ?? null,
    isAuthenticated: !!session,
    isLoading: false,
    role: (session ? decodeJwtRole(session.access_token) : null) as StaffRole,
    staffId: session ? decodeJwtStaffId(session.access_token) : null,
  };
}

/**
 * Mirror the session into the gateway token bundle. Failures are logged, not
 * thrown: the Supabase session stays the source of truth and the next auth
 * event (or refresh) re-syncs the bundle.
 */
async function syncGatewayTokens(session: Session | null): Promise<void> {
  try {
    await syncTokensFromSession(session);
  } catch (error) {
    console.warn('Failed to sync gateway tokens from session.', error);
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
  role: null,
  staffId: null,
  biometricEnabled: false,

  setSession: (session) => set({
    session,
    user: session?.user ?? null,
    isAuthenticated: !!session,
  }),

  setBiometricEnabled: (enabled) => set({ biometricEnabled: enabled }),

  initializeAuth: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    await syncGatewayTokens(session);
    set(stateFromSession(session));

    if (!hasInitializedListener) {
      hasInitializedListener = true;
      // Awaited inside the callback: supabase-js awaits auth listeners before
      // signInWithPassword / refreshSession resolve, so the bundle is written
      // before any API call that follows a sign-in. syncGatewayTokens only
      // touches SecureStore (no supabase calls), so this cannot deadlock.
      supabase.auth.onAuthStateChange(async (_event, currentSession) => {
        await syncGatewayTokens(currentSession);
        set(stateFromSession(currentSession));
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
    set(stateFromSession(data.session));
  },

  refreshSession: async () => {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) return null;
    await syncGatewayTokens(data.session);
    set(stateFromSession(data.session));
    return data.session;
  },

  signOut: async () => {
    await signOutWithLocalFallback(supabase.auth);
    await clearGatewayTokens();
    // Cached query data (patients, tasks, vitals) is not keyed by user/tenant.
    queryClient.clear();
    set({
      ...stateFromSession(null),
      biometricEnabled: false,
    });
  },
}));
