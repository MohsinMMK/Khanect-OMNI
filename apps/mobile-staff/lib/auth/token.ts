// Token management for mobile staff app
import 'react-native-url-polyfill/auto';

import * as SecureStore from 'expo-secure-store';
import { createClient, Session } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

// Storage keys
const ACCESS_TOKEN_KEY = 'khanect.staff.access_token';
const REFRESH_TOKEN_KEY = 'khanect.staff.refresh_token';
const SESSION_DATA_KEY = 'khanect.staff.session_data';
const whenUnlockedThisDeviceOnly = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' in SecureStore
  ? SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  : undefined;
const secureStoreOptions: SecureStore.SecureStoreOptions = {
  ...(whenUnlockedThisDeviceOnly ? { keychainAccessible: whenUnlockedThisDeviceOnly } : {}),
  requireAuthentication: false,
};

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: false, // We handle persistence manually with SecureStore
    detectSessionInUrl: false,
  },
});

/**
 * Save session to secure storage
 */
export async function saveSession(session: Session): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.access_token, secureStoreOptions);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refresh_token, secureStoreOptions);
  await SecureStore.setItemAsync(SESSION_DATA_KEY, JSON.stringify({
    expires_at: session.expires_at,
    user: session.user,
  }), secureStoreOptions);
}

/**
 * Clear session from secure storage
 */
export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(SESSION_DATA_KEY);
}

/**
 * Get access token from secure storage
 */
export async function getAccessToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

/**
 * Get refresh token from secure storage
 */
export async function getRefreshToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

/**
 * Get auth header for API requests
 */
export async function getAuthHeader(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  
  if (!token) {
    return {};
  }

  return {
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Refresh the access token
 */
export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  
  if (!refreshToken) {
    return null;
  }

  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session) {
    console.error('Error refreshing token:', error);
    await clearSession();
    return null;
  }

  await saveSession(data.session);
  return data.session.access_token;
}

/**
 * Check if token needs refresh
 */
export async function shouldRefreshToken(): Promise<boolean> {
  const sessionData = await SecureStore.getItemAsync(SESSION_DATA_KEY);
  if (!sessionData) return true;

  try {
    const { expires_at } = JSON.parse(sessionData);
    const now = Math.floor(Date.now() / 1000);
    // Refresh if expiring in less than 5 minutes
    return expires_at - now < 300;
  } catch {
    return true;
  }
}

/**
 * Ensure valid token (refresh if needed)
 */
export async function ensureValidToken(): Promise<string | null> {
  if (await shouldRefreshToken()) {
    return await refreshAccessToken();
  }
  return await getAccessToken();
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAccessToken();
  return !!token;
}

/**
 * Parse JWT payload without verification
 */
export function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64Payload = token.split('.')[1];
    const payload = atob(base64Payload);
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

/**
 * Get tenant ID from token
 */
export async function getTenantIdFromToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;
  
  const payload = parseJwtPayload(token);
  const appMetadata = payload?.app_metadata as Record<string, string> | undefined;
  return appMetadata?.tenant_id || (payload?.tenant_id as string) || null;
}

/**
 * Get user role from token
 */
export async function getUserRoleFromToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;
  
  const payload = parseJwtPayload(token);
  const appMetadata = payload?.app_metadata as Record<string, string> | undefined;
  return appMetadata?.role || (payload?.role as string) || null;
}

/**
 * Get user ID from token
 */
export async function getUserIdFromToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;
  
  const payload = parseJwtPayload(token);
  return payload?.sub as string || null;
}
