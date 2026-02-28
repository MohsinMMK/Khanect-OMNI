/**
 * Auth Module - Barrel Export (Phase 22)
 * 
 * Centralized authentication utilities for the Khanect Omni Health platform.
 * Provides token management, authenticated fetch, session context, and API client.
 * 
 * Phase 22 Integration Features:
 * - JWT token utilities with Phase 11 backend compatibility
 * - Auth-aware API client with automatic token refresh
 * - Reactive auth state store with React Context
 * - Enhanced middleware with role-based access control
 * 
 * @module lib/auth
 */

// ============================================================================
// Token Manager (Existing - Core token lifecycle management)
// ============================================================================

export {
  TokenManager,
  getClientTokenManager,
  clearClientTokenManager,
  InMemoryTokenStorage,
  type TokenEvent,
  type TokenEventType,
  type TokenEventListener,
  type TokenState,
  type TokenStorage,
} from './token-manager';

// ============================================================================
// JWT Utilities (Phase 22 - Enhanced JWT handling)
// ============================================================================

export {
  // Constants
  TOKEN_HEADER,
  TOKEN_PREFIX,
  TENANT_HEADER,
  USER_ID_HEADER,
  CORRELATION_ID_HEADER,
  TOKEN_REFRESH_BUFFER_MS,
  TOKEN_REFRESH_RETRY_DELAY_MS,
  MAX_REFRESH_RETRIES,
  
  // Token extraction
  extractBearerToken,
  createAuthHeaders,
  createFullAuthHeaders,
  
  // JWT parsing
  parseJwtPayload,
  safeParseJwtPayload,
  
  // Validation
  isTokenExpired,
  isTokenExpiringSoon,
  getTokenExpirationMs,
  getTimeUntilExpiry,
  isValidTokenFormat,
  validateTokenStructure,
  
  // Claims extraction
  getTokenClaims,
  getUserIdFromToken,
  getTenantIdFromToken,
  getUserRoleFromToken,
  getUserEmailFromToken,
  hasRoleClaim,
  
  // Session integration
  extractTokensFromSession,
  createAuthContext,
  createAuthContextFromToken,
  
  // Error handling
  isAuthErrorStatus,
  shouldRefreshToken,
  
  // Types
  type JWTClaims,
  type TokenPair,
  type AuthContext,
  type TokenValidationResult,
} from './jwt';

// ============================================================================
// API Client (Phase 22 - Auth-aware HTTP client)
// 
// NOTE: These exports are namespaced to avoid conflicts with lib/api/client
// Use these for Phase 22 auth integration with backend
// ============================================================================

export {
  createApiClient as createAuthApiClient,
  createApiClientFromSupabase as createAuthApiClientFromSupabase,
  createServerApiClient as createServerAuthApiClient,
  ApiClientError,
  AuthRequiredError,
  TokenRefreshError,
  NetworkError,
  TimeoutError,
  type ApiClient as AuthApiClient,
  type ApiClientConfig as AuthApiClientConfig,
  type ApiRequestOptions as AuthApiRequestOptions,
  type ApiResponse as AuthApiResponse,
  type ApiError as AuthApiErrorType,
} from './client';

// ============================================================================
// Auth Store (Phase 22 - Reactive state management)
// ============================================================================

export {
  useAuthStore,
  useIsAuthenticated,
  useCurrentUser,
  useCurrentSession,
  useAuthContext,
  useTenantId,
  useUserRole,
  useAuthLoading,
  useAuthInitialized,
  AuthStoreProvider,
  useAuthStoreContext,
  subscribeToAuthEvents,
  hasRole,
  getAuthHeaders,
  type AuthStoreState,
  type AuthError,
  type AuthEvent,
  type AuthEventType,
} from './store';

// ============================================================================
// Authenticated Fetch (Existing - Low-level fetch wrapper)
// ============================================================================

export {
  createAuthenticatedFetch,
  serverAuthFetch,
  AuthFetchError,
  type AuthFetchOptions,
  type AuthFetchResult,
} from './auth-fetch';

// ============================================================================
// Session Provider (Existing - React context provider)
// ============================================================================

export {
  SessionProvider,
  useAuth,
  useSession,
  useUser,
  useAuthFetch,
  withAuth,
  type SessionProviderProps,
  type AuthMethods,
  type AuthContextValue,
} from './session-provider';

// ============================================================================
// Legacy Token Utilities (Existing - Backward compatibility)
// ============================================================================

export {
  supabase,
  getAccessToken,
  getAuthHeader,
  getAuthenticatedHeaders,
  refreshAccessToken,
  isAuthenticated,
  getSession,
  getTenantIdFromToken as getTenantIdFromTokenLegacy,
  getUserRoleFromToken as getUserRoleFromTokenLegacy,
  type AuthTokens,
} from './token';

// ============================================================================
// Tenant Access (Existing - Server-side tenant validation)
// ============================================================================

export {
  requireTenantAccess,
  type TenantAccessContext,
  type TenantAccessError,
} from './require-tenant-access';

// ============================================================================
// Legacy Hook (Existing - useAuth hook)
// ============================================================================

export {
  useAuth as useAuthLegacy,
  useRequireAuth,
  useRequireRole,
  type AuthState as UseAuthState,
  type AuthActions,
} from './useAuth';

// ============================================================================
// Default Export - Primary API Client Factory
// ============================================================================

import { createApiClient } from './client';
export { createApiClient };
export default createApiClient;
