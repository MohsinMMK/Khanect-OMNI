import 'react-native-url-polyfill/auto';

import { createClient, processLock } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';
import type { Database } from '@khanect/shared/supabase';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

const whenUnlockedThisDeviceOnly = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' in SecureStore
  ? SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  : undefined;

const secureStoreOptions: SecureStore.SecureStoreOptions = {
  // Keep false so Supabase can refresh tokens in background without biometric prompts.
  requireAuthentication: false,
  ...(whenUnlockedThisDeviceOnly ? { keychainAccessible: whenUnlockedThisDeviceOnly } : {}),
};

const ExpoSecureStoreAdapter = {
  getItem: async (key: string) => {
    try { return await SecureStore.getItemAsync(key, secureStoreOptions); } catch { return null; }
  },
  setItem: (key: string, value: string) =>
    SecureStore.setItemAsync(key, value, secureStoreOptions),
  removeItem: (key: string) =>
    SecureStore.deleteItemAsync(key, secureStoreOptions),
};

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock,
  },
});

let autoRefreshSubscription: { remove(): void } | null = null;

export function setupSupabaseAutoRefresh(): () => void {
  if (autoRefreshSubscription) {
    return () => {};
  }

  if (AppState.currentState === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }

  autoRefreshSubscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });

  return () => {
    autoRefreshSubscription?.remove();
    autoRefreshSubscription = null;
    supabase.auth.stopAutoRefresh();
  };
}

