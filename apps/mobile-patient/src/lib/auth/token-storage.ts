/**
 * Secure Token Storage Module
 * 
 * Handles secure storage and retrieval of JWT tokens using expo-secure-store.
 * Provides typed access to tokens with proper error handling and offline support.
 */

import * as SecureStore from 'expo-secure-store';

// Storage keys
const TOKEN_KEYS = {
  ACCESS_TOKEN: 'auth.access_token',
  REFRESH_TOKEN: 'auth.refresh_token',
  TOKEN_EXPIRY: 'auth.token_expiry',
  SESSION_DATA: 'auth.session_data',
  TOKEN_ISSUED_AT: 'auth.token_issued_at',
} as const;

// Token data structure
export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix timestamp in seconds
  issuedAt: number;  // Unix timestamp in seconds
}

// Token storage error
export class TokenStorageError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'TokenStorageError';
  }
}

/**
 * Store tokens securely
 */
export async function storeTokens(tokens: StoredTokens): Promise<void> {
  try {
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEYS.ACCESS_TOKEN, tokens.accessToken),
      SecureStore.setItemAsync(TOKEN_KEYS.REFRESH_TOKEN, tokens.refreshToken),
      SecureStore.setItemAsync(TOKEN_KEYS.TOKEN_EXPIRY, String(tokens.expiresAt)),
      SecureStore.setItemAsync(TOKEN_KEYS.TOKEN_ISSUED_AT, String(tokens.issuedAt)),
    ]);
  } catch (error) {
    throw new TokenStorageError('Failed to store tokens securely', error);
  }
}

/**
 * Retrieve stored tokens
 */
export async function getStoredTokens(): Promise<StoredTokens | null> {
  try {
    const [accessToken, refreshToken, expiresAtStr, issuedAtStr] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEYS.ACCESS_TOKEN),
      SecureStore.getItemAsync(TOKEN_KEYS.REFRESH_TOKEN),
      SecureStore.getItemAsync(TOKEN_KEYS.TOKEN_EXPIRY),
      SecureStore.getItemAsync(TOKEN_KEYS.TOKEN_ISSUED_AT),
    ]);

    if (!accessToken || !refreshToken || !expiresAtStr) {
      return null;
    }

    const expiresAt = parseInt(expiresAtStr, 10);
    const issuedAt = issuedAtStr ? parseInt(issuedAtStr, 10) : 0;

    if (isNaN(expiresAt)) {
      return null;
    }

    return {
      accessToken,
      refreshToken,
      expiresAt,
      issuedAt,
    };
  } catch (error) {
    throw new TokenStorageError('Failed to retrieve stored tokens', error);
  }
}

/**
 * Get only the access token
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEYS.ACCESS_TOKEN);
  } catch (error) {
    throw new TokenStorageError('Failed to retrieve access token', error);
  }
}

/**
 * Get only the refresh token
 */
export async function getRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEYS.REFRESH_TOKEN);
  } catch (error) {
    throw new TokenStorageError('Failed to retrieve refresh token', error);
  }
}

/**
 * Clear all stored tokens (logout)
 */
export async function clearTokens(): Promise<void> {
  try {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(TOKEN_KEYS.REFRESH_TOKEN),
      SecureStore.deleteItemAsync(TOKEN_KEYS.TOKEN_EXPIRY),
      SecureStore.deleteItemAsync(TOKEN_KEYS.TOKEN_ISSUED_AT),
      SecureStore.deleteItemAsync(TOKEN_KEYS.SESSION_DATA),
    ]);
  } catch (error) {
    throw new TokenStorageError('Failed to clear tokens', error);
  }
}

/**
 * Check if tokens exist and are not expired
 */
export async function hasValidTokens(): Promise<boolean> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) return false;

    // Check if token is expired (with 60-second buffer)
    const now = Math.floor(Date.now() / 1000);
    return tokens.expiresAt > now + 60;
  } catch {
    return false;
  }
}

/**
 * Check if token needs refresh (expires within 5 minutes)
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
 * Get token expiration time
 */
export async function getTokenExpiry(): Promise<number | null> {
  try {
    const expiryStr = await SecureStore.getItemAsync(TOKEN_KEYS.TOKEN_EXPIRY);
    if (!expiryStr) return null;
    const expiry = parseInt(expiryStr, 10);
    return isNaN(expiry) ? null : expiry;
  } catch {
    return null;
  }
}

/**
 * Store additional session data
 */
export async function storeSessionData(data: Record<string, unknown>): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEYS.SESSION_DATA, JSON.stringify(data));
  } catch (error) {
    throw new TokenStorageError('Failed to store session data', error);
  }
}

/**
 * Get stored session data
 */
export async function getSessionData<T = Record<string, unknown>>(): Promise<T | null> {
  try {
    const data = await SecureStore.getItemAsync(TOKEN_KEYS.SESSION_DATA);
    if (!data) return null;
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

// Export token keys for testing
export { TOKEN_KEYS };
