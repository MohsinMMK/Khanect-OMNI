/**
 * Secure Token Storage Module
 *
 * Handles secure storage and retrieval of JWT tokens using expo-secure-store.
 * Uses a single atomic key for session bundle to prevent partial-write inconsistency.
 * Includes migration from legacy multi-key storage.
 */

import * as SecureStore from 'expo-secure-store';

// Atomic storage key
const SESSION_BUNDLE_KEY = 'auth.session_bundle';

// Legacy keys (for migration)
const LEGACY_KEYS = {
  ACCESS_TOKEN: 'auth.access_token',
  REFRESH_TOKEN: 'auth.refresh_token',
  TOKEN_EXPIRY: 'auth.token_expiry',
  TOKEN_ISSUED_AT: 'auth.token_issued_at',
  SESSION_DATA: 'auth.session_data',
} as const;

const MAX_BUNDLE_SIZE = 2048; // 2KB

// Token data structure
export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp in seconds
  issuedAt: number;  // Unix timestamp in seconds
  tenantId?: string;
  staffId?: string;
  role?: string;
}

// Token storage error
export class TokenStorageError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'TokenStorageError';
  }
}

/**
 * Migrate legacy multi-key tokens into a single atomic bundle.
 * If any legacy key exists, assemble the bundle, write it, then clear legacy keys.
 */
async function migrateLegacyTokens(): Promise<StoredTokens | null> {
  try {
    const [accessToken, refreshToken, expiresAtStr, issuedAtStr] = await Promise.all([
      SecureStore.getItemAsync(LEGACY_KEYS.ACCESS_TOKEN),
      SecureStore.getItemAsync(LEGACY_KEYS.REFRESH_TOKEN),
      SecureStore.getItemAsync(LEGACY_KEYS.TOKEN_EXPIRY),
      SecureStore.getItemAsync(LEGACY_KEYS.TOKEN_ISSUED_AT),
    ]);

    const hasAnyLegacy = accessToken || refreshToken || expiresAtStr || issuedAtStr;
    if (!hasAnyLegacy) {
      return null;
    }

    const expiresAt = expiresAtStr ? parseInt(expiresAtStr, 10) : 0;
    const issuedAt = issuedAtStr ? parseInt(issuedAtStr, 10) : 0;

    // Attempt to extract tenantId/role/staffId from legacy session data if present
    let tenantId = '';
    let role: string | undefined;
    let staffId: string | undefined;

    try {
      const sessionDataStr = await SecureStore.getItemAsync(LEGACY_KEYS.SESSION_DATA);
      if (sessionDataStr) {
        const parsed = JSON.parse(sessionDataStr) as Record<string, unknown>;
        if (typeof parsed.tenantId === 'string') tenantId = parsed.tenantId;
        if (typeof parsed.role === 'string') role = parsed.role;
        if (typeof parsed.staffId === 'string') staffId = parsed.staffId;
      }
    } catch {
      // ignore malformed session data
    }

    const bundle: StoredTokens = {
      accessToken: accessToken || '',
      refreshToken: refreshToken || '',
      expiresAt: isNaN(expiresAt) ? 0 : expiresAt,
      issuedAt: isNaN(issuedAt) ? 0 : issuedAt,
      tenantId,
      role,
      staffId,
    };

    // Write atomic bundle
    const serialized = JSON.stringify(bundle);
    if (serialized.length > MAX_BUNDLE_SIZE) {
      throw new TokenStorageError('Legacy token bundle exceeds max size after migration');
    }
    await SecureStore.setItemAsync(SESSION_BUNDLE_KEY, serialized);

    // Clear all legacy keys
    await Promise.all([
      SecureStore.deleteItemAsync(LEGACY_KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(LEGACY_KEYS.REFRESH_TOKEN),
      SecureStore.deleteItemAsync(LEGACY_KEYS.TOKEN_EXPIRY),
      SecureStore.deleteItemAsync(LEGACY_KEYS.TOKEN_ISSUED_AT),
      SecureStore.deleteItemAsync(LEGACY_KEYS.SESSION_DATA),
    ]);

    return bundle;
  } catch (error) {
    if (error instanceof TokenStorageError) throw error;
    throw new TokenStorageError('Failed to migrate legacy tokens', error);
  }
}

/**
 * Store tokens securely as a single atomic bundle.
 */
export async function storeTokens(tokens: StoredTokens): Promise<void> {
  try {
    const serialized = JSON.stringify(tokens);
    if (serialized.length > MAX_BUNDLE_SIZE) {
      throw new TokenStorageError(
        `Token bundle size (${serialized.length} bytes) exceeds maximum (${MAX_BUNDLE_SIZE} bytes)`
      );
    }
    await SecureStore.setItemAsync(SESSION_BUNDLE_KEY, serialized);
  } catch (error) {
    if (error instanceof TokenStorageError) throw error;
    throw new TokenStorageError('Failed to store tokens securely', error);
  }
}

/**
 * Retrieve stored tokens.
 * Attempts migration from legacy keys if atomic bundle is missing.
 */
export async function getStoredTokens(): Promise<StoredTokens | null> {
  try {
    const bundle = await SecureStore.getItemAsync(SESSION_BUNDLE_KEY);
    if (bundle) {
      return JSON.parse(bundle) as StoredTokens;
    }

    // Attempt migration from legacy keys
    return await migrateLegacyTokens();
  } catch (error) {
    if (error instanceof TokenStorageError) throw error;
    throw new TokenStorageError('Failed to retrieve stored tokens', error);
  }
}

/**
 * Get only the access token.
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    const tokens = await getStoredTokens();
    return tokens?.accessToken ?? null;
  } catch (error) {
    if (error instanceof TokenStorageError) throw error;
    throw new TokenStorageError('Failed to retrieve access token', error);
  }
}

/**
 * Get only the refresh token.
 */
export async function getRefreshToken(): Promise<string | null> {
  try {
    const tokens = await getStoredTokens();
    return tokens?.refreshToken ?? null;
  } catch (error) {
    if (error instanceof TokenStorageError) throw error;
    throw new TokenStorageError('Failed to retrieve refresh token', error);
  }
}

/**
 * Clear all stored tokens (logout).
 */
export async function clearTokens(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SESSION_BUNDLE_KEY);
  } catch {
    // Best-effort: atomic key deletion failure should not block legacy cleanup
  }
  // Also clear legacy keys in case migration never ran (best-effort)
  await Promise.allSettled([
    SecureStore.deleteItemAsync(LEGACY_KEYS.ACCESS_TOKEN),
    SecureStore.deleteItemAsync(LEGACY_KEYS.REFRESH_TOKEN),
    SecureStore.deleteItemAsync(LEGACY_KEYS.TOKEN_EXPIRY),
    SecureStore.deleteItemAsync(LEGACY_KEYS.TOKEN_ISSUED_AT),
    SecureStore.deleteItemAsync(LEGACY_KEYS.SESSION_DATA),
  ]);
}

/**
 * Check if tokens exist and are not expired.
 */
export async function hasValidTokens(): Promise<boolean> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) return false;

    const now = Math.floor(Date.now() / 1000);
    return tokens.expiresAt > now + 60;
  } catch {
    return false;
  }
}

/**
 * Check if token needs refresh (expires within 5 minutes).
 */
export async function shouldRefreshToken(): Promise<boolean> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) return false;

    const now = Math.floor(Date.now() / 1000);
    const refreshThreshold = 300; // 5 minutes

    return tokens.expiresAt - now < refreshThreshold;
  } catch {
    return false;
  }
}

/**
 * Get token expiration time.
 */
export async function getTokenExpiry(): Promise<number | null> {
  try {
    const tokens = await getStoredTokens();
    return tokens?.expiresAt ?? null;
  } catch {
    return null;
  }
}

/**
 * Get tenant ID from stored tokens.
 */
export async function getTenantId(): Promise<string | null> {
  try {
    const tokens = await getStoredTokens();
    return tokens?.tenantId || null;
  } catch {
    return null;
  }
}

/**
 * Get staff ID from stored tokens.
 */
export async function getStaffId(): Promise<string | null> {
  try {
    const tokens = await getStoredTokens();
    return tokens?.staffId || null;
  } catch {
    return null;
  }
}

/**
 * Store additional session data by merging into the atomic bundle.
 * @deprecated Use storeTokens with full StoredTokens object instead.
 */
export async function storeSessionData(data: Record<string, unknown>): Promise<void> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) {
      throw new TokenStorageError('Cannot store session data: no tokens exist');
    }
    const merged = { ...tokens };
    if (typeof data.tenantId === 'string') merged.tenantId = data.tenantId;
    if (typeof data.role === 'string') merged.role = data.role;
    if (typeof data.staffId === 'string') merged.staffId = data.staffId;
    await storeTokens(merged);
  } catch (error) {
    if (error instanceof TokenStorageError) throw error;
    throw new TokenStorageError('Failed to store session data', error);
  }
}

/**
 * Get stored session data from the atomic bundle.
 * @deprecated Access StoredTokens fields directly instead.
 */
export async function getSessionData<T = Record<string, unknown>>(): Promise<T | null> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) return null;
    return {
      tenantId: tokens.tenantId,
      role: tokens.role,
      staffId: tokens.staffId,
    } as T;
  } catch {
    return null;
  }
}
