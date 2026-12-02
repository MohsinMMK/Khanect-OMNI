/**
 * Token Management for Auth Gateway
 *
 * Aligns mobile apps with the new auth gateway by:
 * - Forwarding Supabase access tokens in Authorization header
 * - Managing tenant context for multi-tenant requests
 * - Providing consistent token refresh behavior
 * - Storing tokens securely via expo-secure-store (atomic blob)
 *
 * The Supabase client session is the source of truth. The gateway bundle in
 * secure storage is a mirror kept in sync by `syncTokensFromSession()`, which
 * the auth store calls on startup, sign-in and every `onAuthStateChange` event.
 */

import type { Session } from '@supabase/supabase-js';
import { isTerminalRefreshError, type RefreshOutcome } from '@khanect/shared/auth';
import { supabase } from '../supabase';
import {
  storeTokens,
  getStoredTokens,
  getAccessToken,
  clearTokens as clearTokensBase,
  hasValidTokens as hasValidTokensBase,
  type StoredTokens,
  TokenStorageError,
} from './token-storage';
import { decodeJwtRole, decodeJwtStaffId, decodeJwtTenantId } from './decode-jwt';

// Token refresh threshold (5 minutes before expiry)
const TOKEN_REFRESH_THRESHOLD_SECONDS = 300;

// Fallback lifetime when a session carries neither expires_at nor expires_in
const DEFAULT_SESSION_LIFETIME_SECONDS = 3600;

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

/** The subset of a Supabase session the gateway bundle is derived from. */
export type GatewaySessionSource = Pick<Session, 'access_token' | 'refresh_token'> &
  Partial<Pick<Session, 'expires_at' | 'expires_in'>>;

// Singleton refresh gate to prevent concurrent refresh races
let refreshPromise: Promise<RefreshOutcome> | null = null;

/**
 * Build the gateway bundle for a Supabase session. Tenant, staff and role
 * context come exclusively from the access token's trusted claims.
 */
export function storedTokensFromSession(
  session: GatewaySessionSource,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): StoredTokens {
  const expiresIn = session.expires_in ?? DEFAULT_SESSION_LIFETIME_SECONDS;
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at ?? nowSeconds + expiresIn,
    issuedAt: nowSeconds,
    tenantId: decodeJwtTenantId(session.access_token) ?? undefined,
    staffId: decodeJwtStaffId(session.access_token) ?? undefined,
    role: decodeJwtRole(session.access_token) ?? undefined,
  };
}

/**
 * Mirror the Supabase session into the gateway bundle.
 * A missing/incomplete session clears the bundle (signed out).
 */
export async function syncTokensFromSession(session: GatewaySessionSource | null | undefined): Promise<void> {
  if (!session?.access_token || !session.refresh_token) {
    await clearTokensBase();
    return;
  }
  await storeTokens(storedTokensFromSession(session));
}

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
 * Get valid access token for API calls.
 * Refreshes if the token is expired or about to expire. When the refresh fails
 * only transiently (offline / 5xx) and the current token has not expired yet,
 * the current token is still returned so the app keeps working.
 */
export async function getValidAccessToken(): Promise<string> {
  const tokens = await getStoredTokens();
  if (!tokens?.accessToken) {
    throw new TokenError('Not authenticated', 'UNAUTHORIZED', 401);
  }

  const now = Math.floor(Date.now() / 1000);
  if (tokens.expiresAt - now >= TOKEN_REFRESH_THRESHOLD_SECONDS) {
    return tokens.accessToken;
  }

  const outcome = await refreshAccessTokenWithOutcome();

  if (outcome === 'refreshed') {
    const token = await getAccessToken();
    if (!token) {
      throw new TokenError('Not authenticated', 'UNAUTHORIZED', 401);
    }
    return token;
  }

  if (outcome === 'transient_failure') {
    if (tokens.expiresAt > now) {
      return tokens.accessToken;
    }
    throw new TokenError('Unable to refresh session. Check your connection and try again.', 'NETWORK_ERROR');
  }

  throw new TokenError('Session expired. Please sign in again.', 'TOKEN_EXPIRED', 401);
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
 * Refresh the access token using Supabase and report what happened.
 *
 * - `refreshed`         - new session mirrored into the bundle
 * - `session_invalid`   - genuine auth failure (revoked/expired refresh token): bundle cleared
 * - `transient_failure` - network / 5xx / unknown error: saved session KEPT for a later retry
 *
 * Singleton gate prevents concurrent refresh races.
 */
export async function refreshAccessTokenWithOutcome(): Promise<RefreshOutcome> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async (): Promise<RefreshOutcome> => {
    try {
      const { data, error } = await supabase.auth.refreshSession();

      if (error) {
        return await handleRefreshFailure(error);
      }

      if (!data.session?.access_token || !data.session.refresh_token) {
        // No error but no usable session: nothing valid left to keep.
        await clearTokensBase();
        return 'session_invalid';
      }

      await syncTokensFromSession(data.session);
      return 'refreshed';
    } catch (error) {
      return await handleRefreshFailure(error);
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

/**
 * Refresh the access token. Returns true only when a new session was stored.
 */
export async function refreshAccessToken(): Promise<boolean> {
  return (await refreshAccessTokenWithOutcome()) === 'refreshed';
}

async function handleRefreshFailure(error: unknown): Promise<RefreshOutcome> {
  if (isTerminalRefreshError(error)) {
    console.warn('Token refresh rejected by auth server; clearing saved session.');
    await clearTokensBase();
    return 'session_invalid';
  }

  console.warn('Token refresh failed transiently; keeping saved session.', error);
  return 'transient_failure';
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
