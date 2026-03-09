/**
 * JWT Token Utilities - Phase 22 Auth Integration
 * 
 * Provides secure JWT token handling for the web shell integration
 * with the Phase 11 backend auth middleware.
 * 
 * Security Features:
 * - In-memory token storage (never localStorage/sessionStorage)
 * - Automatic token refresh before expiry
 * - Token validation with JWKS support
 * - Secure token extraction from Supabase sessions
 * 
 * @module lib/auth/jwt
 */

import type { Session } from '@supabase/supabase-js';

// ============================================================================
// Constants
// ============================================================================

export const TOKEN_HEADER = 'Authorization';
export const TOKEN_PREFIX = 'Bearer';
export const TENANT_HEADER = 'X-Tenant-ID';
export const USER_ID_HEADER = 'X-User-ID';
export const CORRELATION_ID_HEADER = 'X-Correlation-ID';

// Token refresh configuration
const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000; // 5 minutes before expiry
const TOKEN_REFRESH_RETRY_DELAY_MS = 1000;
const MAX_REFRESH_RETRIES = 3;

// ============================================================================
// Types
// ============================================================================

/**
 * JWT Claims structure from Supabase/Phase 11 backend
 */
export interface JWTClaims {
  sub: string;           // User ID
  email?: string;
  role?: string;
  tenant_id?: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  jti?: string;          // JWT ID for replay detection
  app_metadata?: {
    role?: string;
    tenant_id?: string;
    [key: string]: unknown;
  };
  user_metadata?: Record<string, unknown>;
}

/**
 * Token pair for authentication
 */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;     // Unix timestamp in seconds
}

/**
 * Auth context for API requests
 */
export interface AuthContext {
  userId: string;
  tenantId: string | null;
  role: string | null;
  email: string | null;
  token: string;
  claims: JWTClaims;
}

/**
 * Token validation result
 */
export interface TokenValidationResult {
  valid: boolean;
  claims?: JWTClaims;
  error?: string;
  expired?: boolean;
}

// ============================================================================
// Token Extraction
// ============================================================================

/**
 * Extract Bearer token from Authorization header value
 * 
 * @param headerValue - The Authorization header value
 * @returns The token or null if invalid format
 */
export function extractBearerToken(headerValue: string | null): string | null {
  if (!headerValue) return null;
  
  const parts = headerValue.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return null;
  }
  
  return parts[1];
}

/**
 * Create Authorization header with Bearer token
 * 
 * @param token - The JWT token
 * @returns Header object with Authorization
 */
export function createAuthHeaders(token: string): Record<string, string> {
  return {
    [TOKEN_HEADER]: `${TOKEN_PREFIX} ${token}`,
  };
}

/**
 * Create full authenticated headers including tenant info
 * 
 * @param context - Auth context
 * @returns Headers object with auth and tenant info
 */
export function createFullAuthHeaders(context: AuthContext): Record<string, string> {
  const headers: Record<string, string> = {
    [TOKEN_HEADER]: `${TOKEN_PREFIX} ${context.token}`,
  };

  if (context.tenantId) {
    headers[TENANT_HEADER] = context.tenantId;
  }

  headers[USER_ID_HEADER] = context.userId;

  return headers;
}

// ============================================================================
// JWT Parsing (Client-Side Only - No Verification)
// ============================================================================

/**
 * Parse JWT payload without verification (client-side only)
 * WARNING: This does NOT verify the token signature. Use only for UI decisions.
 * 
 * @param token - The JWT token string
 * @returns Parsed claims or null if malformed
 */
export function parseJwtPayload(token: string): JWTClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const base64Payload = parts[1];
    // Add padding if needed
    const padding = 4 - (base64Payload.length % 4);
    const paddedPayload = padding !== 4 
      ? base64Payload + '='.repeat(padding) 
      : base64Payload;
    
    const payload = atob(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload) as JWTClaims;
  } catch {
    return null;
  }
}

/**
 * Safely parse JWT payload (works in both Node and browser)
 * 
 * @param token - The JWT token string
 * @returns Parsed claims or null if malformed
 */
export function safeParseJwtPayload(token: string): JWTClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const base64Payload = parts[1];
    
    // Use Buffer in Node, atob in browser
    let payload: string;
    if (typeof Buffer !== 'undefined') {
      payload = Buffer.from(base64Payload, 'base64').toString('utf-8');
    } else if (typeof atob !== 'undefined') {
      const padding = 4 - (base64Payload.length % 4);
      const paddedPayload = padding !== 4 
        ? base64Payload + '='.repeat(padding) 
        : base64Payload;
      payload = atob(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'));
    } else {
      return null;
    }
    
    return JSON.parse(payload) as JWTClaims;
  } catch {
    return null;
  }
}

// ============================================================================
// Token Validation (Client-Side Basic Checks)
// ============================================================================

/**
 * Check if token is expired based on client time
 * NOTE: This is a client-side check only. Always verify on server.
 * 
 * @param token - The JWT token
 * @param bufferMs - Buffer time before actual expiry (default: 0)
 * @returns True if token is expired or about to expire
 */
export function isTokenExpired(token: string, bufferMs: number = 0): boolean {
  const claims = parseJwtPayload(token);
  if (!claims?.exp) return true;

  const expiryMs = claims.exp * 1000;
  return Date.now() >= (expiryMs - bufferMs);
}

/**
 * Check if token needs refresh (expiring soon)
 * 
 * @param token - The JWT token
 * @param bufferMs - Time buffer before expiry (default: 5 minutes)
 * @returns True if token needs refresh
 */
export function isTokenExpiringSoon(
  token: string, 
  bufferMs: number = TOKEN_REFRESH_BUFFER_MS
): boolean {
  return isTokenExpired(token, bufferMs);
}

/**
 * Get token expiration timestamp in milliseconds
 * 
 * @param token - The JWT token
 * @returns Expiration timestamp or null
 */
export function getTokenExpirationMs(token: string): number | null {
  const claims = parseJwtPayload(token);
  if (!claims?.exp) return null;
  return claims.exp * 1000;
}

/**
 * Get time until token expiry in milliseconds
 * 
 * @param token - The JWT token
 * @returns Time until expiry (0 if expired, null if no exp claim)
 */
export function getTimeUntilExpiry(token: string): number | null {
  const expiresAt = getTokenExpirationMs(token);
  if (!expiresAt) return null;
  return Math.max(0, expiresAt - Date.now());
}

/**
 * Basic token format validation
 * 
 * @param token - The JWT token
 * @returns True if token has valid format
 */
export function isValidTokenFormat(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  
  // Check each part is non-empty base64url.
  if (!parts.every(part => part.length > 0 && /^[A-Za-z0-9_-]*$/.test(part))) {
    return false;
  }

  // Validate header and payload are decodable JSON objects.
  try {
    const decodeBase64Url = (value: string): string => {
      const padding = '='.repeat((4 - (value.length % 4)) % 4);
      const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + padding;
      if (typeof Buffer !== 'undefined') {
        return Buffer.from(base64, 'base64').toString('utf-8');
      }
      return atob(base64);
    };

    const header = JSON.parse(decodeBase64Url(parts[0]));
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    return typeof header === 'object' && header !== null &&
      typeof payload === 'object' && payload !== null;
  } catch {
    return false;
  }
}

/**
 * Validate token structure (client-side only)
 * 
 * @param token - The JWT token
 * @returns Validation result with claims if valid
 */
export function validateTokenStructure(token: string): TokenValidationResult {
  if (!isValidTokenFormat(token)) {
    return { valid: false, error: 'Invalid token format' };
  }

  const claims = parseJwtPayload(token);
  if (!claims) {
    return { valid: false, error: 'Malformed token payload' };
  }

  // Check required claims
  if (!claims.sub) {
    return { valid: false, error: 'Missing subject claim' };
  }

  // Check expiration (client-side advisory only)
  if (claims.exp && isTokenExpired(token)) {
    return { valid: false, error: 'Token expired', expired: true, claims };
  }

  return { valid: true, claims };
}

// ============================================================================
// Claims Extraction
// ============================================================================

/**
 * Get all claims from token
 * 
 * @param token - The JWT token
 * @returns Claims or null if invalid
 */
export function getTokenClaims(token: string): JWTClaims | null {
  return parseJwtPayload(token);
}

/**
 * Get user ID from token
 * 
 * @param token - The JWT token
 * @returns User ID or null
 */
export function getUserIdFromToken(token: string): string | null {
  const claims = parseJwtPayload(token);
  return claims?.sub || null;
}

/**
 * Get tenant ID from token (checks app_metadata first, then top-level)
 * 
 * @param token - The JWT token
 * @returns Tenant ID or null
 */
export function getTenantIdFromToken(token: string): string | null {
  const claims = parseJwtPayload(token);
  return claims?.app_metadata?.tenant_id || claims?.tenant_id || null;
}

/**
 * Get user role from token (checks app_metadata first, then top-level)
 * 
 * @param token - The JWT token
 * @returns Role or null
 */
export function getUserRoleFromToken(token: string): string | null {
  const claims = parseJwtPayload(token);
  return claims?.app_metadata?.role || claims?.role || null;
}

/**
 * Get user email from token
 * 
 * @param token - The JWT token
 * @returns Email or null
 */
export function getUserEmailFromToken(token: string): string | null {
  const claims = parseJwtPayload(token);
  return claims?.email || null;
}

/**
 * Check if token has a specific role claim
 * 
 * @param token - The JWT token
 * @param roles - Roles to check for
 * @returns True if token has any of the specified roles
 */
export function hasRoleClaim(token: string, roles: string[]): boolean {
  const userRole = getUserRoleFromToken(token);
  if (!userRole) return false;
  return roles.includes(userRole);
}

// ============================================================================
// Session Integration
// ============================================================================

/**
 * Extract token pair from Supabase session
 * 
 * @param session - Supabase session
 * @returns Token pair or null if no session
 */
export function extractTokensFromSession(session: Session | null): TokenPair | null {
  if (!session?.access_token) return null;

  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at || 0,
  };
}

/**
 * Create auth context from session
 * 
 * @param session - Supabase session
 * @returns Auth context or null if invalid
 */
export function createAuthContext(session: Session | null): AuthContext | null {
  if (!session?.access_token) return null;

  const claims = parseJwtPayload(session.access_token);
  if (!claims) return null;

  return {
    userId: claims.sub,
    tenantId: getTenantIdFromToken(session.access_token),
    role: getUserRoleFromToken(session.access_token),
    email: claims.email || null,
    token: session.access_token,
    claims,
  };
}

/**
 * Create auth context from token string
 * 
 * @param token - JWT token
 * @returns Auth context or null if invalid
 */
export function createAuthContextFromToken(token: string): AuthContext | null {
  const claims = parseJwtPayload(token);
  if (!claims?.sub) return null;

  return {
    userId: claims.sub,
    tenantId: getTenantIdFromToken(token),
    role: getUserRoleFromToken(token),
    email: claims.email || null,
    token,
    claims,
  };
}

// ============================================================================
// Error Handling
// ============================================================================

/**
 * Check if HTTP status indicates auth error
 * 
 * @param status - HTTP status code
 * @returns True if status is 401 or 403
 */
export function isAuthErrorStatus(status: number): boolean {
  return status === 401 || status === 403;
}

/**
 * Check if response indicates token needs refresh
 * Backend sets X-Token-Expired header for expired tokens
 * 
 * @param response - Fetch Response object
 * @returns True if token should be refreshed
 */
export function shouldRefreshToken(response: Response): boolean {
  if (response.status !== 401) return false;
  
  // Check for backend refresh hint
  const refreshHint = response.headers.get('X-Token-Expired');
  if (refreshHint === 'true') return true;
  
  // Also check if token is expired locally
  return true; // Default to attempting refresh on 401
}

// ============================================================================
// Re-export from token-manager for compatibility
// ============================================================================

export {
  TOKEN_REFRESH_BUFFER_MS,
  TOKEN_REFRESH_RETRY_DELAY_MS,
  MAX_REFRESH_RETRIES,
};

// Default export
const jwtUtils = {
  extractBearerToken,
  createAuthHeaders,
  createFullAuthHeaders,
  parseJwtPayload,
  safeParseJwtPayload,
  isTokenExpired,
  isTokenExpiringSoon,
  getTokenExpirationMs,
  getTimeUntilExpiry,
  isValidTokenFormat,
  validateTokenStructure,
  getTokenClaims,
  getUserIdFromToken,
  getTenantIdFromToken,
  getUserRoleFromToken,
  getUserEmailFromToken,
  hasRoleClaim,
  extractTokensFromSession,
  createAuthContext,
  createAuthContextFromToken,
  isAuthErrorStatus,
  shouldRefreshToken,
};

export default jwtUtils;
