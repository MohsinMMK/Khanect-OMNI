import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  clearTokens as clearGatewayTokens,
  storeGatewayTokens,
  decodeJwtRole,
  decodeJwtStaffId,
} from '../lib/auth/token';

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

let hasInitializedListener = false;

async function syncGatewayTokens(session: Session | null): Promise<void> {
  if (!session?.access_token || !session.refresh_token) {
    await clearGatewayTokens();
    return;
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresIn = (session as { expires_in?: number }).expires_in ?? 3600;
  const expiresAt = session.expires_at ?? issuedAt + expiresIn;

  // Extract role and staffId from JWT payload for client-side UI gating
  const role = decodeJwtRole(session.access_token);
  const staffId = decodeJwtStaffId(session.access_token);
  const tenantId = (session.user?.user_metadata?.tenant_id as string | undefined) || undefined;

  await storeGatewayTokens({
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt,
    issuedAt,
    tenantId,
    staffId: staffId || undefined,
    role: role || undefined,
  });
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

    const role = session ? decodeJwtRole(session.access_token) : null;
    const staffId = session ? decodeJwtStaffId(session.access_token) : null;

    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: !!session,
      isLoading: false,
      role: role as StaffRole,
      staffId,
    });

    if (!hasInitializedListener) {
      hasInitializedListener = true;
      supabase.auth.onAuthStateChange((_event, currentSession) => {
        void syncGatewayTokens(currentSession).catch(() => undefined);
        const newRole = currentSession ? decodeJwtRole(currentSession.access_token) : null;
        const newStaffId = currentSession ? decodeJwtStaffId(currentSession.access_token) : null;
        set({
          session: currentSession,
          user: currentSession?.user ?? null,
          isAuthenticated: !!currentSession,
          isLoading: false,
          role: newRole as StaffRole,
          staffId: newStaffId,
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

    const role = decodeJwtRole(data.session.access_token);
    const staffId = decodeJwtStaffId(data.session.access_token);

    set({
      session: data.session,
      user: data.user,
      isAuthenticated: !!data.session,
      isLoading: false,
      role: role as StaffRole,
      staffId,
    });
  },

  refreshSession: async () => {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) return null;
    await syncGatewayTokens(data.session);

    const role = decodeJwtRole(data.session.access_token);
    const staffId = decodeJwtStaffId(data.session.access_token);

    set({
      session: data.session,
      user: data.session.user,
      isAuthenticated: true,
      isLoading: false,
      role: role as StaffRole,
      staffId,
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
      role: null,
      staffId: null,
      biometricEnabled: false,
    });
  },
}));
