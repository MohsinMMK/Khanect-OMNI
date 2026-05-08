/**
 * Token Management for Auth Gateway
 *
 * Aligns mobile apps with the new auth gateway by:
 * - Forwarding Supabase access tokens in Authorization header
 * - Managing tenant context for multi-tenant requests
 * - Providing consistent token refresh behavior
 * - Storing tokens securely via expo-secure-store
 */

import { Platform } from 'react-native';
import { supabase } from '../supabase';
import {
  storeTokens,
  getStoredTokens,
  getAccessToken,
  clearTokens as clearTokensBase,
  hasValidTokens as hasValidTokensBase,
  shouldRefreshToken,
  type StoredTokens,
  TokenStorageError,
} from './token-storage';

// Token refresh threshold (10 minutes before expiry)
const TOKEN_REFRESH_THRESHOLD_SECONDS = 600;

// Error types for auth gateway
export class TokenError extends Error {
  constructor(
    message: string,
    public readonly code: 'TOKEN_EXPIRED' | 'REFRESH_FAILED' | 'UNAUTHORIZED' | 'NETWORK_ERROR' | 'NO_TENANT' | 'UNKNOWN',
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'TokenError';
  }
}

// Gateway token response interface
export interface GatewayTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  issuedAt: number;
  tenantId?: string;
}

// Request headers interface
export interface AuthHeaders {
  Authorization: string;
  'X-Client-Platform': string;
  'X-Client-Version': string;
}

// Singleton refresh gate to prevent concurrent refresh races
let refreshPromise: Promise<boolean> | null = null;

function base64UrlDecode(str: string): string {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4;
  const padded = padding ? normalized + '='.repeat(4 - padding) : normalized;
  return atob(padded);
}

/**
 * Decode JWT payload and extract tenant_id.
 */
export function decodeJwtTenantId(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return payload?.tenant_id || payload?.app_metadata?.tenant_id || null;
  } catch {
    return null;
  }
}

/**
 * Decode JWT payload and extract patient_id.
 * Searches user_metadata, then app_metadata, then top-level claim.
 */
export function decodeJwtPatientId(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return payload?.user_metadata?.patient_id || payload?.app_metadata?.patient_id || payload?.patient_id || null;
  } catch {
    return null;
  }
}

/**
 * Store tokens with gateway alignment
 * Stores both tokens and tenant context in a single atomic blob
 */
export async function storeGatewayTokens(tokens: GatewayTokens): Promise<void> {
  try {
    await storeTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
      issuedAt: tokens.issuedAt,
      tenantId: tokens.tenantId || '',
    });
  } catch (error) {
    throw new TokenError('Failed to store gateway tokens', 'UNKNOWN', undefined);
  }
}

/**
 * Get stored gateway tokens including tenant context
 */
export async function getGatewayTokens(): Promise<GatewayTokens | null> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) return null;

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
      issuedAt: tokens.issuedAt,
      tenantId: tokens.tenantId || undefined,
    };
  } catch (error) {
    throw new TokenError('Failed to retrieve gateway tokens', 'UNKNOWN', undefined);
  }
}

/**
 * Get valid access token for API calls
 * Refreshes if token is expired or about to expire
 */
export async function getValidAccessToken(): Promise<string> {
  const needsRefresh = await shouldRefreshToken();

  if (needsRefresh) {
    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      throw new TokenError('Session expired. Please sign in again.', 'TOKEN_EXPIRED', 401);
    }
    const token = await getAccessToken();
    if (!token) {
      throw new TokenError('Not authenticated', 'UNAUTHORIZED', 401);
    }
    return token;
  }

  const token = await getAccessToken();
  if (!token) {
    throw new TokenError('Not authenticated', 'UNAUTHORIZED', 401);
  }
  return token;
}

/**
 * Get tenant ID for multi-tenant requests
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
 * Build authentication headers for API requests
 * Includes Authorization header and client context
 */
export async function buildAuthHeaders(): Promise<AuthHeaders> {
  const accessToken = await getValidAccessToken();

  return {
    Authorization: `Bearer ${accessToken}`,
    'X-Client-Platform': Platform.OS,
    'X-Client-Version': process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
  };
}

/**
 * Refresh the access token using Supabase
 * Returns true if refresh was successful
 * Singleton gate prevents concurrent refresh races
 */
export async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async (): Promise<boolean> => {
    try {
      const existingTokens = await getStoredTokens();
      const { data, error } = await supabase.auth.refreshSession();

      if (error || !data.session) {
        console.error('Token refresh failed:', error);
        await clearTokensBase();
        return false;
      }

      // Calculate expiry
      const expiresIn = (data.session as { expires_in?: number }).expires_in ?? 3600;
      const issuedAt = Math.floor(Date.now() / 1000);

      // Preserve existing tenantId
      const tenantId = existingTokens?.tenantId || '';

      await storeTokens({
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token!,
        expiresAt: issuedAt + expiresIn,
        issuedAt,
        tenantId,
      });

      return true;
    } catch (error) {
      console.error('Token refresh error:', error);
      await clearTokensBase();
      return false;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

/**
 * Initialize tokens from Supabase session
 * Call this after successful login
 */
export async function initializeFromSession(): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();

  if (session?.access_token && session?.refresh_token) {
    const expiresIn = (session as { expires_in?: number }).expires_in ?? 3600;
    const issuedAt = Math.floor(Date.now() / 1000);

    // Extract tenant ID and patient ID from user metadata if available
    const tenantId = (session.user?.user_metadata?.tenant_id as string) || '';
    const patientId = (session.user?.user_metadata?.patient_id as string) || '';

    await storeTokens({
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: issuedAt + expiresIn,
      issuedAt,
      tenantId,
      patientId,
    });
  }
}

/**
 * Clear all auth tokens and tenant context
 */
export async function clearTokens(): Promise<void> {
  try {
    await clearTokensBase();
  } catch (error) {
    throw new TokenError('Failed to clear tokens', 'UNKNOWN', undefined);
  }
}

/**
 * Check if tokens are valid and not expired
 */
export async function hasValidTokens(): Promise<boolean> {
  return hasValidTokensBase();
}

/**
 * Handle 401 response by attempting token refresh
 * Returns true if refresh was successful and request should be retried
 */
export async function handleUnauthorizedError(): Promise<boolean> {
  return await refreshAccessToken();
}

/**
 * Check if error is an auth error that requires sign out
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof TokenError) {
    return error.code === 'TOKEN_EXPIRED' || error.code === 'UNAUTHORIZED' || error.code === 'REFRESH_FAILED';
  }
  return false;
}

/**
 * Get token expiration status
 */
export async function getTokenStatus(): Promise<{
  hasTokens: boolean;
  isExpired: boolean;
  expiresInSeconds: number | null;
  tenantId: string | null;
}> {
  const tokens = await getStoredTokens();

  if (!tokens) {
    return {
      hasTokens: false,
      isExpired: true,
      expiresInSeconds: null,
      tenantId: null,
    };
  }

  const now = Math.floor(Date.now() / 1000);
  const expiresInSeconds = tokens.expiresAt - now;
  const isExpired = expiresInSeconds <= 0;

  return {
    hasTokens: true,
    isExpired,
    expiresInSeconds,
    tenantId: tokens.tenantId || null,
  };
}

// Re-export types from token-storage for convenience
export { StoredTokens, TokenStorageError };
