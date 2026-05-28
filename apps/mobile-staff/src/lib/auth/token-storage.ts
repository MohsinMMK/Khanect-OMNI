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

const whenUnlockedThisDeviceOnly = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' in SecureStore
  ? SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  : undefined;

const secureStoreOptions: SecureStore.SecureStoreOptions = {
  // Keep false so token refresh can run without biometric prompts.
  requireAuthentication: false,
  ...(whenUnlockedThisDeviceOnly ? { keychainAccessible: whenUnlockedThisDeviceOnly } : {}),
};

// Legacy keys (for migration)
const LEGACY_KEYS = {
  ACCESS_TOKEN: 'auth.access_token',
  REFRESH_TOKEN: 'auth.refresh_token',
  TOKEN_EXPIRY: 'auth.token_expiry',
  TOKEN_ISSUED_AT: 'auth.token_issued_at',
  SESSION_DATA: 'auth.session_data',
} as const;

const KHANECT_LEGACY_KEYS = {
  ACCESS_TOKEN: 'khanect.access_token',
  REFRESH_TOKEN: 'khanect.refresh_token',
  SESSION_DATA: 'khanect.session_data',
} as const;

const KHANECT_STAFF_LEGACY_KEYS = {
  ACCESS_TOKEN: 'khanect.staff.access_token',
  REFRESH_TOKEN: 'khanect.staff.refresh_token',
  SESSION_DATA: 'khanect.staff.session_data',
} as const;

const LEGACY_KEY_SETS = [LEGACY_KEYS, KHANECT_STAFF_LEGACY_KEYS, KHANECT_LEGACY_KEYS] as const;

function getAllLegacyKeys(): string[] {
  return LEGACY_KEY_SETS.flatMap((keys) => Object.values(keys));
}

const MAX_BUNDLE_SIZE = 2048; // 2KB

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function asUnixSeconds(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? undefined : parsed;
  }
  return undefined;
}

function extractSessionMetadata(
  sessionDataStr: string | null,
): Pick<StoredTokens, 'expiresAt' | 'tenantId' | 'role' | 'staffId'> {
  if (!sessionDataStr) return { expiresAt: 0, tenantId: '', role: undefined, staffId: undefined };

  try {
    const parsed = JSON.parse(sessionDataStr) as unknown;
    if (!isRecord(parsed)) return { expiresAt: 0, tenantId: '', role: undefined, staffId: undefined };

    const user = isRecord(parsed.user) ? parsed.user : undefined;
    const appMetadata = isRecord(user?.app_metadata) ? user.app_metadata : undefined;
    const userMetadata = isRecord(user?.user_metadata) ? user.user_metadata : undefined;

    return {
      expiresAt: asUnixSeconds(parsed.expires_at) ?? 0,
      tenantId: asString(parsed.tenantId) ?? asString(appMetadata?.tenant_id) ?? asString(userMetadata?.tenant_id) ?? '',
      role: asString(parsed.role) ?? asString(appMetadata?.role) ?? asString(userMetadata?.role),
      staffId: asString(parsed.staffId) ?? asString(appMetadata?.staff_id) ?? asString(userMetadata?.staff_id) ?? asString(user?.id),
    };
  } catch {
    return { expiresAt: 0, tenantId: '', role: undefined, staffId: undefined };
  }
}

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
    let legacyKeySet: (typeof LEGACY_KEY_SETS)[number] | null = null;
    let accessToken: string | null = null;
    let refreshToken: string | null = null;
    let expiresAtStr: string | null = null;
    let issuedAtStr: string | null = null;

    for (const candidate of LEGACY_KEY_SETS) {
      const values = await Promise.all([
        SecureStore.getItemAsync(candidate.ACCESS_TOKEN),
        SecureStore.getItemAsync(candidate.REFRESH_TOKEN),
        'TOKEN_EXPIRY' in candidate ? SecureStore.getItemAsync(candidate.TOKEN_EXPIRY) : Promise.resolve(null),
        'TOKEN_ISSUED_AT' in candidate ? SecureStore.getItemAsync(candidate.TOKEN_ISSUED_AT) : Promise.resolve(null),
      ]);

      if (values.some(Boolean)) {
        legacyKeySet = candidate;
        [accessToken, refreshToken, expiresAtStr, issuedAtStr] = values;
        break;
      }
    }

    if (!legacyKeySet) {
      return null;
    }

    if (!accessToken || !refreshToken) {
      await Promise.allSettled(getAllLegacyKeys().map((key) => SecureStore.deleteItemAsync(key)));
      return null;
    }

    const sessionData = extractSessionMetadata(await SecureStore.getItemAsync(legacyKeySet.SESSION_DATA));
    const expiresAt = asUnixSeconds(expiresAtStr) ?? sessionData.expiresAt;
    const issuedAt = asUnixSeconds(issuedAtStr) ?? 0;

    const bundle: StoredTokens = {
      accessToken,
      refreshToken,
      expiresAt,
      issuedAt,
      tenantId: sessionData.tenantId,
      role: sessionData.role,
      staffId: sessionData.staffId,
    };

    // Write atomic bundle
    const serialized = JSON.stringify(bundle);
    if (serialized.length > MAX_BUNDLE_SIZE) {
      throw new TokenStorageError('Legacy token bundle exceeds max size after migration');
    }
    await SecureStore.setItemAsync(SESSION_BUNDLE_KEY, serialized, secureStoreOptions);

    // Clear all legacy keys
    await Promise.allSettled(getAllLegacyKeys().map((key) => SecureStore.deleteItemAsync(key)));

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
    await SecureStore.setItemAsync(SESSION_BUNDLE_KEY, serialized, secureStoreOptions);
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
  await Promise.allSettled(getAllLegacyKeys().map((key) => SecureStore.deleteItemAsync(key)));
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
