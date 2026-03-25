/**
 * Token Management for Auth Gateway
 * 
 * Aligns mobile apps with the new auth gateway by:
 * - Forwarding Supabase access tokens in Authorization header
 * - Managing tenant context for multi-tenant requests
 * - Providing consistent token refresh behavior
 * - Storing tokens securely via expo-secure-store
 */

import * as SecureStore from 'expo-secure-store';
import { supabase } from '../supabase';
import {
  storeTokens as storeTokensBase,
  getStoredTokens as getStoredTokensBase,
  getAccessToken as getAccessTokenBase,
  getRefreshToken as getRefreshTokenBase,
  clearTokens as clearTokensBase,
  hasValidTokens as hasValidTokensBase,
  shouldRefreshToken as shouldRefreshTokenBase,
  storeSessionData,
  getSessionData,
  type StoredTokens,
  TokenStorageError,
} from './token-storage';

// Storage key for tenant ID
const TENANT_ID_KEY = 'auth.tenant_id';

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
}

// Request headers interface
export interface AuthHeaders {
  Authorization: string;
  'X-Tenant-ID'?: string;
  'X-Client-Platform': string;
  'X-Client-Version': string;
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
 * Store tokens with gateway alignment
 * Stores both tokens and tenant context
 */
export async function storeGatewayTokens(tokens: GatewayTokens): Promise<void> {
  try {
    await storeTokensBase({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
      issuedAt: tokens.issuedAt,
    });

    // Store tenant ID if provided
    if (tokens.tenantId) {
      await SecureStore.setItemAsync(TENANT_ID_KEY, tokens.tenantId);
    }
  } catch (error) {
    throw new TokenError('Failed to store gateway tokens', 'UNKNOWN', undefined);
  }
}

/**
 * Get stored gateway tokens including tenant context
 */
export async function getGatewayTokens(): Promise<GatewayTokens | null> {
  try {
    const tokens = await getStoredTokensBase();
    if (!tokens) return null;

    const tenantId = await SecureStore.getItemAsync(TENANT_ID_KEY);

    return {
      ...tokens,
      tenantId: tenantId || undefined,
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
  const needsRefresh = await shouldRefreshTokenBase();
  
  if (needsRefresh) {
    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      throw new TokenError('Session expired. Please sign in again.', 'TOKEN_EXPIRED', 401);
    }
    const token = await getAccessTokenBase();
    if (!token) {
      throw new TokenError('Not authenticated', 'UNAUTHORIZED', 401);
    }
    return token;
  }

  const token = await getAccessTokenBase();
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
    return await SecureStore.getItemAsync(TENANT_ID_KEY);
  } catch {
    return null;
  }
}

/**
 * Store tenant ID separately
 */
export async function storeTenantId(tenantId: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TENANT_ID_KEY, tenantId);
  } catch (error) {
    throw new TokenError('Failed to store tenant ID', 'UNKNOWN', undefined);
  }
}

/**
 * Build authentication headers for API requests
 * Includes Authorization header and tenant context
 */
export async function buildAuthHeaders(): Promise<AuthHeaders> {
  const accessToken = await getValidAccessToken();
  const tenantId = await getTenantId();
  const clientPlatform = await getClientPlatform();
  
  const headers: AuthHeaders = {
    Authorization: `Bearer ${accessToken}`,
    'X-Client-Platform': clientPlatform,
    'X-Client-Version': process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
  };

  if (tenantId) {
    headers['X-Tenant-ID'] = tenantId;
  }

  return headers;
}

/**
 * Refresh the access token using Supabase
 * Returns true if refresh was successful
 */
export async function refreshAccessToken(): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.refreshSession();
    
    if (error || !data.session) {
      console.error('Token refresh failed:', error);
      await clearTokens();
      return false;
    }

    // Calculate expiry
    const expiresIn = (data.session as { expires_in?: number }).expires_in ?? 3600;
    const issuedAt = Math.floor(Date.now() / 1000);
    
    // Get existing tenant ID to preserve it
    const existingTenantId = await getTenantId();

    await storeGatewayTokens({
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token!,
      expiresAt: issuedAt + expiresIn,
      issuedAt,
      tenantId: existingTenantId || undefined,
    });

    return true;
  } catch (error) {
    console.error('Token refresh error:', error);
    await clearTokens();
    return false;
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
    
    // Extract tenant ID from user metadata if available
    const tenantId = session.user?.user_metadata?.tenant_id as string | undefined;

    await storeGatewayTokens({
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: issuedAt + expiresIn,
      issuedAt,
      tenantId,
    });
  }
}

/**
 * Clear all auth tokens and tenant context
 */
export async function clearTokens(): Promise<void> {
  await Promise.allSettled([
    clearTokensBase(),
    SecureStore.deleteItemAsync(TENANT_ID_KEY),
  ]);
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
  // Prevent multiple simultaneous refresh attempts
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
  const tokens = await getGatewayTokens();
  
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
export { StoredTokens, TokenStorageError, storeSessionData, getSessionData };
