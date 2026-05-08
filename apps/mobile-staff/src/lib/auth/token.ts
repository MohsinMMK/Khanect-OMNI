/**
 * Token Management for Auth Gateway
 *
 * Aligns mobile apps with the new auth gateway by:
 * - Forwarding Supabase access tokens in Authorization header
 * - Managing tenant context for multi-tenant requests
 * - Providing consistent token refresh behavior
 * - Storing tokens securely via expo-secure-store (atomic blob)
 */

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
import { decodeJwtRole, decodeJwtStaffId, decodeJwtTenantId } from './decode-jwt';

// Token refresh threshold (5 minutes before expiry)
const TOKEN_REFRESH_THRESHOLD_SECONDS = 300;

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
  staffId?: string;
  role?: string;
}

// Request headers interface
export interface AuthHeaders {
  Authorization: string;
  'X-Tenant-ID'?: string;
  'X-Staff-ID'?: string;
  'X-Client-Platform': string;
  'X-Client-Version': string;
}

// Singleton refresh gate to prevent concurrent refresh races
let refreshPromise: Promise<boolean> | null = null;

/**
 * Store tokens with gateway alignment
 * Stores tokens, tenant, staff, and role context in a single atomic blob
 */
export async function storeGatewayTokens(tokens: GatewayTokens): Promise<void> {
  try {
    await storeTokens({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
      issuedAt: tokens.issuedAt,
      tenantId: tokens.tenantId || '',
      staffId: tokens.staffId,
      role: tokens.role,
    });
  } catch (error) {
    throw new TokenError('Failed to store gateway tokens', 'UNKNOWN', undefined);
  }
}

/**
 * Get stored gateway tokens including all context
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
      staffId: tokens.staffId,
      role: tokens.role,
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
 * Get staff ID from stored tokens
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
 * Store tenant ID by updating the atomic blob
 * @deprecated Use storeGatewayTokens with full context instead.
 */
export async function storeTenantId(tenantId: string): Promise<void> {
  try {
    const tokens = await getStoredTokens();
    if (!tokens) {
      throw new TokenError('Cannot store tenant ID: no tokens exist', 'UNAUTHORIZED', 401);
    }
    await storeTokens({ ...tokens, tenantId });
  } catch (error) {
    if (error instanceof TokenError) throw error;
    throw new TokenError('Failed to store tenant ID', 'UNKNOWN', undefined);
  }
}

async function getClientPlatform(): Promise<string> {
  try {
    const { Platform } = await import('react-native');
    return Platform.OS;
  } catch {
    return 'web';
  }
}

/**
 * Build authentication headers for API requests
 * Includes Authorization header and client context
 */
export async function buildAuthHeaders(): Promise<AuthHeaders> {
  const accessToken = await getValidAccessToken();
  const tokens = await getStoredTokens();

  const headers: AuthHeaders = {
    Authorization: `Bearer ${accessToken}`,
    'X-Client-Platform': (await getClientPlatform()),
    'X-Client-Version': process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
  };

  if (tokens?.tenantId) {
    headers['X-Tenant-ID'] = tokens.tenantId;
  }
  if (tokens?.staffId) {
    headers['X-Staff-ID'] = tokens.staffId;
  }

  return headers;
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

      // Preserve existing context
      const tenantId = existingTokens?.tenantId || '';
      const staffId = existingTokens?.staffId;
      const role = existingTokens?.role;

      await storeTokens({
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token!,
        expiresAt: issuedAt + expiresIn,
        issuedAt,
        tenantId,
        staffId,
        role,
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

    // Extract claims from JWT payload
    const tenantId = decodeJwtTenantId(session.access_token) || '';
    const staffId = decodeJwtStaffId(session.access_token) || undefined;
    const role = decodeJwtRole(session.access_token) || undefined;

    await storeTokens({
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: issuedAt + expiresIn,
      issuedAt,
      tenantId,
      staffId,
      role,
    });
  }
}

/**
 * Clear all auth tokens and context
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
  staffId: string | null;
  role: string | null;
}> {
  const tokens = await getStoredTokens();

  if (!tokens) {
    return {
      hasTokens: false,
      isExpired: true,
      expiresInSeconds: null,
      tenantId: null,
      staffId: null,
      role: null,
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
    staffId: tokens.staffId || null,
    role: tokens.role || null,
  };
}

// Re-export types and decode helpers for convenience
export { StoredTokens, TokenStorageError };
export { decodeJwtRole, decodeJwtStaffId, decodeJwtTenantId };
