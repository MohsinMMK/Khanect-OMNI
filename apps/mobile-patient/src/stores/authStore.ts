import { create } from 'zustand';
import { signOutWithLocalFallback } from '@khanect/shared/auth';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { clearTokens as clearGatewayTokens, syncTokensFromSession } from '../lib/auth/token';
import { resolveSessionPatientId } from '../lib/auth/patient-identity';
import { queryClient } from '../lib/query-client';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  biometricEnabled: boolean;
  biometricConsentGiven: boolean;
  patientId: string | null;
  setUser: (user: User | null) => void;
  setBiometricEnabled: (enabled: boolean) => void;
  setBiometricConsentGiven: (given: boolean) => void;
  setPatientId: (patientId: string | null) => void;
  signOut: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

type SessionDerivedState = Pick<AuthState, 'session' | 'user' | 'isAuthenticated' | 'isLoading' | 'patientId'>;

let hasInitializedListener = false;

/**
 * Store state derived from a Supabase session. The patient id comes from
 * trusted claims only (never user_metadata).
 */
function stateFromSession(session: Session | null): SessionDerivedState {
  return {
    session,
    user: session?.user ?? null,
    isAuthenticated: !!session,
    isLoading: false,
    patientId: resolveSessionPatientId(session),
  };
}

/**
 * Mirror the session into the gateway token bundle that the tRPC client,
 * REST wrappers and voice room read their bearer token from. Failures are
 * logged, not thrown: the next auth event (or refresh) re-syncs the bundle.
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
  biometricEnabled: false,
  biometricConsentGiven: false,
  patientId: null,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setBiometricEnabled: (enabled) => set({ biometricEnabled: enabled }),
  setBiometricConsentGiven: (given) => set({ biometricConsentGiven: given }),
  setPatientId: (patientId) => set({ patientId }),
  signOut: async () => {
    const currentSession = useAuthStore.getState().session;
    const accessToken = currentSession?.access_token;
    if (accessToken && Platform.OS !== 'web') {
      try {
        const { unregisterDevicePushToken } = await import('../lib/push');
        await unregisterDevicePushToken(accessToken);
      } catch {
        // Push unregister failures should not block sign out.
      }
    }
    await signOutWithLocalFallback(supabase.auth);
    await clearGatewayTokens().catch(() => undefined);
    // Cached query data (appointments, billing, records) is not keyed by user.
    queryClient.clear();
    set({
      ...stateFromSession(null),
      biometricEnabled: false,
      biometricConsentGiven: false,
    });
  },
  initializeAuth: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    await syncGatewayTokens(session);
    set(stateFromSession(session));

    if (!hasInitializedListener) {
      hasInitializedListener = true;
      // Awaited inside the callback: supabase-js awaits auth listeners before
      // signInWithPassword / setSession / refreshSession resolve, so the token
      // bundle is written before the first API call after login.
      // syncGatewayTokens only touches SecureStore (no supabase calls), so this
      // cannot deadlock the auth client.
      supabase.auth.onAuthStateChange(async (_event: string, currentSession: Session | null) => {
        await syncGatewayTokens(currentSession);
        set(stateFromSession(currentSession));
      });
    }
  },
}));
