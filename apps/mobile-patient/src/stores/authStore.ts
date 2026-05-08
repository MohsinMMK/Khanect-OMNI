import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';
import { Platform } from 'react-native';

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
    await supabase.auth.signOut();
    set({
      user: null,
      session: null,
      isAuthenticated: false,
      biometricEnabled: false,
      biometricConsentGiven: false,
      patientId: null,
    });
  },
  initializeAuth: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const patientId = (session?.user?.user_metadata?.patient_id as string) || null;
    set({ session, user: session?.user ?? null, isAuthenticated: !!session, isLoading: false, patientId });
    supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      const pid = (session?.user?.user_metadata?.patient_id as string) || null;
      set({ session, user: session?.user ?? null, isAuthenticated: !!session, patientId: pid });
    });
  },
}));
