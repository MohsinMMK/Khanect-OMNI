/**
 * Auth State Store - Phase 22 Integration
 * 
 * Provides reactive authentication state management for the web shell.
 * Uses React hooks and the existing TokenManager for state management.
 * 
 * Features:
 * - Reactive auth state with subscription support
 * - Automatic session synchronization
 * - Token refresh handling
 * - Auth context caching
 * - Compatible with existing SessionProvider
 * 
 * @module lib/auth/store
 */

'use client';

import { useState, useEffect, useCallback, useRef, createContext, useContext } from 'react';
import type { Session, User, SupabaseClient } from '@supabase/supabase-js';
import {
  createAuthContext,
  getTenantIdFromToken,
  getUserRoleFromToken,
  type AuthContext,
  type JWTClaims,
} from './jwt';
import { getClientTokenManager, type TokenEvent } from './token-manager';

// ============================================================================
// Types
// ============================================================================

/**
 * Auth store state
 */
export interface AuthStoreState {
  // Session data
  session: Session | null;
  user: User | null;
  
  // Token data
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
  
  // Context
  authContext: AuthContext | null;
  tenantId: string | null;
  role: string | null;
  
  // Status
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  lastError: AuthError | null;
  
  // Token refresh status
  isRefreshing: boolean;
  lastRefreshAt: number | null;
}

/**
 * Auth error
 */
export interface AuthError {
  code: string;
  message: string;
  timestamp: number;
}

/**
 * Auth event types
 */
export type AuthEventType = 
  | 'initialized'
  | 'signed_in'
  | 'signed_out'
  | 'token_refreshed'
  | 'token_expired'
  | 'session_cleared'
  | 'error';

/**
 * Auth event
 */
export interface AuthEvent {
  type: AuthEventType;
  timestamp: number;
  session?: Session | null;
  error?: AuthError;
}

/**
 * Auth store context value
 */
export interface AuthStoreContextValue {
  state: AuthStoreState;
  actions: {
    setSession: (session: Session | null) => void;
    clearSession: () => void;
    refreshToken: () => Promise<boolean>;
    getValidToken: () => string | null;
    signOut: () => Promise<void>;
    setError: (error: AuthError | null) => void;
    clearError: () => void;
  };
}

// ============================================================================
// Event Listeners
// ============================================================================

const eventListeners = new Set<(event: AuthEvent) => void>();

/**
 * Subscribe to auth events
 */
export function subscribeToAuthEvents(listener: (event: AuthEvent) => void): () => void {
  eventListeners.add(listener);
  return () => eventListeners.delete(listener);
}

/**
 * Emit auth event
 */
function emitAuthEvent(event: AuthEvent): void {
  for (const listener of eventListeners) {
    try {
      listener(event);
    } catch (error) {
      console.error('Auth event listener error:', error);
    }
  }
}

// ============================================================================
// State Helpers
// ============================================================================

/**
 * Extract auth metadata from session
 */
function extractAuthMetadata(session: Session | null): {
  tenantId: string | null;
  role: string | null;
  authContext: AuthContext | null;
} {
  if (!session?.access_token) {
    return { tenantId: null, role: null, authContext: null };
  }

  const tenantId = getTenantIdFromToken(session.access_token);
  const role = getUserRoleFromToken(session.access_token);
  const authContext = createAuthContext(session);

  return { tenantId, role, authContext };
}

/**
 * Create the initial auth state
 */
function createInitialState(): AuthStoreState {
  return {
    session: null,
    user: null,
    accessToken: null,
    refreshToken: null,
    expiresAt: null,
    authContext: null,
    tenantId: null,
    role: null,
    isAuthenticated: false,
    isLoading: true,
    isInitialized: false,
    lastError: null,
    isRefreshing: false,
    lastRefreshAt: null,
  };
}

// ============================================================================
// React Hook - useAuthStore
// ============================================================================

/**
 * Hook for reactive auth state management
 * 
 * @param supabase - Supabase client instance
 * @param initialSession - Optional initial session for SSR
 * @returns Auth store state and actions
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { state, actions } = useAuthStore(supabase);
 *   
 *   if (state.isLoading) return <Loading />;
 *   if (!state.isAuthenticated) return <Login />;
 *   
 *   return <Dashboard user={state.user} />;
 * }
 * ```
 */
export function useAuthStore(
  supabase: SupabaseClient,
  initialSession: Session | null = null
): AuthStoreContextValue {
  const tokenManagerRef = useRef(getClientTokenManager(initialSession));
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  const [state, setState] = useState<AuthStoreState>(() => {
    if (initialSession) {
      const metadata = extractAuthMetadata(initialSession);
      return {
        session: initialSession,
        user: initialSession.user,
        accessToken: initialSession.access_token,
        refreshToken: initialSession.refresh_token,
        expiresAt: initialSession.expires_at ?? null,
        ...metadata,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        lastError: null,
        isRefreshing: false,
        lastRefreshAt: null,
      };
    }
    return createInitialState();
  });

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      if (initialSession) {
        tokenManagerRef.current.setSession(initialSession);
        if (mounted) {
          setState(prev => ({ ...prev, isInitialized: true }));
        }
        return;
      }

      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (mounted) {
          if (session) {
            const metadata = extractAuthMetadata(session);
            setState(prev => ({
              ...prev,
              session,
              user: session.user,
              accessToken: session.access_token,
              refreshToken: session.refresh_token,
              expiresAt: session.expires_at ?? null,
              ...metadata,
              isAuthenticated: true,
              isLoading: false,
              isInitialized: true,
            }));
            tokenManagerRef.current.setSession(session);
          } else {
            setState(prev => ({
              ...createInitialState(),
              isLoading: false,
              isInitialized: true,
            }));
          }

          emitAuthEvent({
            type: 'initialized',
            timestamp: Date.now(),
            session,
          });
        }
      } catch (error) {
        if (mounted) {
          setState(prev => ({
            ...createInitialState(),
            isLoading: false,
            isInitialized: true,
            lastError: {
              code: 'INIT_FAILED',
              message: error instanceof Error ? error.message : 'Initialization failed',
              timestamp: Date.now(),
            },
          }));
          emitAuthEvent({
            type: 'error',
            timestamp: Date.now(),
            error: {
              code: 'INIT_FAILED',
              message: error instanceof Error ? error.message : 'Initialization failed',
              timestamp: Date.now(),
            },
          });
        }
      }
    };

    initialize();

    // Subscribe to Supabase auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!mounted) return;

        if (event === 'SIGNED_IN' && newSession) {
          const metadata = extractAuthMetadata(newSession);
          setState(prev => ({
            ...prev,
            session: newSession,
            user: newSession.user,
            accessToken: newSession.access_token,
            refreshToken: newSession.refresh_token,
            expiresAt: newSession.expires_at ?? null,
            ...metadata,
            isAuthenticated: true,
            isLoading: false,
            lastError: null,
          }));
          tokenManagerRef.current.setSession(newSession);
          emitAuthEvent({
            type: 'signed_in',
            timestamp: Date.now(),
            session: newSession,
          });
        } else if (event === 'SIGNED_OUT') {
          setState(prev => ({
            ...createInitialState(),
            isLoading: false,
            isInitialized: true,
          }));
          tokenManagerRef.current.clearSession();
          emitAuthEvent({
            type: 'signed_out',
            timestamp: Date.now(),
          });
        } else if (event === 'TOKEN_REFRESHED' && newSession) {
          const metadata = extractAuthMetadata(newSession);
          setState(prev => ({
            ...prev,
            session: newSession,
            user: newSession.user,
            accessToken: newSession.access_token,
            refreshToken: newSession.refresh_token,
            expiresAt: newSession.expires_at ?? null,
            ...metadata,
            isRefreshing: false,
            lastRefreshAt: Date.now(),
          }));
          tokenManagerRef.current.setSession(newSession);
          emitAuthEvent({
            type: 'token_refreshed',
            timestamp: Date.now(),
            session: newSession,
          });
        }
      }
    );

    subscriptionRef.current = subscription;

    // Subscribe to token manager events
    const unsubscribeTokenManager = tokenManagerRef.current.subscribe((event: TokenEvent) => {
      if (!mounted) return;

      switch (event.type) {
        case 'token_refreshed':
          if (event.session) {
            const refreshedSession = event.session;
            const metadata = extractAuthMetadata(refreshedSession);
            setState(prev => ({
              ...prev,
              session: refreshedSession,
              user: refreshedSession.user ?? null,
              accessToken: refreshedSession.access_token ?? null,
              refreshToken: refreshedSession.refresh_token ?? null,
              expiresAt: refreshedSession.expires_at ?? null,
              ...metadata,
              isAuthenticated: true,
              isRefreshing: false,
              lastRefreshAt: Date.now(),
              lastError: null,
            }));
            emitAuthEvent({
              type: 'token_refreshed',
              timestamp: Date.now(),
              session: event.session,
            });
          }
          break;

        case 'token_expired':
          setState(prev => ({ ...prev, isRefreshing: true }));
          emitAuthEvent({
            type: 'token_expired',
            timestamp: Date.now(),
            session: event.session,
          });
          break;

        case 'refresh_failed':
          setState(prev => ({
            ...prev,
            isRefreshing: false,
            lastError: {
              code: 'TOKEN_REFRESH_FAILED',
              message: event.error?.message || 'Token refresh failed',
              timestamp: Date.now(),
            },
          }));
          emitAuthEvent({
            type: 'error',
            timestamp: Date.now(),
            error: {
              code: 'TOKEN_REFRESH_FAILED',
              message: event.error?.message || 'Token refresh failed',
              timestamp: Date.now(),
            },
          });
          break;

        case 'session_cleared':
          setState(prev => ({
            ...createInitialState(),
            isLoading: false,
            isInitialized: true,
          }));
          emitAuthEvent({
            type: 'session_cleared',
            timestamp: Date.now(),
          });
          break;
      }
    });

    return () => {
      mounted = false;
      subscriptionRef.current?.unsubscribe();
      unsubscribeTokenManager();
    };
  }, [supabase, initialSession]);

  // Actions
  const setSession = useCallback((session: Session | null) => {
    if (session) {
      const metadata = extractAuthMetadata(session);
      setState(prev => ({
        ...prev,
        session,
        user: session.user,
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresAt: session.expires_at ?? null,
        ...metadata,
        isAuthenticated: true,
        lastError: null,
      }));
      tokenManagerRef.current.setSession(session);
    } else {
      setState(prev => ({
        ...createInitialState(),
        isLoading: false,
        isInitialized: true,
      }));
      tokenManagerRef.current.clearSession();
    }
  }, []);

  const clearSession = useCallback(() => {
    setState(prev => ({
      ...createInitialState(),
      isLoading: false,
      isInitialized: true,
    }));
    tokenManagerRef.current.clearSession();
    emitAuthEvent({
      type: 'session_cleared',
      timestamp: Date.now(),
    });
  }, []);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    setState(prev => ({ ...prev, isRefreshing: true }));

    try {
      tokenManagerRef.current.beginRefresh();

      const { data: { session }, error } = await supabase.auth.refreshSession();

      if (error || !session) {
        throw error || new Error('Failed to refresh session');
      }

      tokenManagerRef.current.completeRefresh(session);

      const metadata = extractAuthMetadata(session);
      setState(prev => ({
        ...prev,
        session,
        user: session.user,
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        expiresAt: session.expires_at ?? null,
        ...metadata,
        isRefreshing: false,
        lastRefreshAt: Date.now(),
        lastError: null,
      }));

      emitAuthEvent({
        type: 'token_refreshed',
        timestamp: Date.now(),
        session,
      });

      return true;
    } catch (error) {
      const authError: AuthError = {
        code: 'TOKEN_REFRESH_FAILED',
        message: error instanceof Error ? error.message : 'Token refresh failed',
        timestamp: Date.now(),
      };

      setState(prev => ({
        ...prev,
        isRefreshing: false,
        lastError: authError,
      }));

      tokenManagerRef.current.failRefresh(
        error instanceof Error ? error : new Error(String(error)),
        true
      );

      emitAuthEvent({
        type: 'error',
        timestamp: Date.now(),
        error: authError,
      });

      return false;
    }
  }, [supabase]);

  const getValidToken = useCallback((): string | null => {
    return tokenManagerRef.current.getAccessToken();
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setState(prev => ({
        ...createInitialState(),
        isLoading: false,
        isInitialized: true,
      }));
      tokenManagerRef.current.clearSession();
      emitAuthEvent({
        type: 'signed_out',
        timestamp: Date.now(),
      });
    }
  }, [supabase]);

  const setError = useCallback((error: AuthError | null) => {
    setState(prev => ({ ...prev, lastError: error }));
    if (error) {
      emitAuthEvent({
        type: 'error',
        timestamp: Date.now(),
        error,
      });
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, lastError: null }));
  }, []);

  return {
    state,
    actions: {
      setSession,
      clearSession,
      refreshToken,
      getValidToken,
      signOut,
      setError,
      clearError,
    },
  };
}

// ============================================================================
// Context Provider Pattern
// ============================================================================

const AuthStoreContext = createContext<AuthStoreContextValue | null>(null);

/**
 * Provider for auth store context
 * 
 * @example
 * ```tsx
 * function App({ children, initialSession }) {
 *   return (
 *     <AuthStoreProvider supabase={supabase} initialSession={initialSession}>
 *       {children}
 *     </AuthStoreProvider>
 *   );
 * }
 * ```
 */
export function AuthStoreProvider({
  children,
  supabase,
  initialSession,
}: {
  children: React.ReactNode;
  supabase: SupabaseClient;
  initialSession?: Session | null;
}): React.ReactElement {
  const { state, actions } = useAuthStore(supabase, initialSession);

  return (
    AuthStoreContext.Provider({
      value: { state, actions },
      children,
    }) as React.ReactElement
  );
}

/**
 * Hook to use auth store context
 */
export function useAuthStoreContext(): AuthStoreContextValue {
  const context = useContext(AuthStoreContext);
  if (!context) {
    throw new Error('useAuthStoreContext must be used within AuthStoreProvider');
  }
  return context;
}

// ============================================================================
// Individual Selectors (for performance)
// ============================================================================

/**
 * Hook to check if user is authenticated
 * Must be used within AuthStoreProvider
 */
export function useIsAuthenticated(): boolean {
  const { state } = useAuthStoreContext();
  return state.isAuthenticated;
}

/**
 * Hook to get current user
 */
export function useCurrentUser(): User | null {
  const { state } = useAuthStoreContext();
  return state.user;
}

/**
 * Hook to get current session
 */
export function useCurrentSession(): Session | null {
  const { state } = useAuthStoreContext();
  return state.session;
}

/**
 * Hook to get auth context
 */
export function useAuthContext(): AuthContext | null {
  const { state } = useAuthStoreContext();
  return state.authContext;
}

/**
 * Hook to get tenant ID
 */
export function useTenantId(): string | null {
  const { state } = useAuthStoreContext();
  return state.tenantId;
}

/**
 * Hook to get user role
 */
export function useUserRole(): string | null {
  const { state } = useAuthStoreContext();
  return state.role;
}

/**
 * Hook to get auth loading state
 */
export function useAuthLoading(): boolean {
  const { state } = useAuthStoreContext();
  return state.isLoading;
}

/**
 * Hook to get auth initialized state
 */
export function useAuthInitialized(): boolean {
  const { state } = useAuthStoreContext();
  return state.isInitialized;
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if user has specific role
 * Must be called within component or hook
 */
export function hasRole(allowedRoles: string[], role: string | null): boolean {
  if (!role) return false;
  return allowedRoles.includes(role);
}

/**
 * Get auth headers for manual fetch requests
 */
export function getAuthHeaders(accessToken: string | null, tenantId: string | null): Record<string, string> {
  if (!accessToken) {
    return {};
  }

  return {
    'Authorization': `Bearer ${accessToken}`,
    ...(tenantId && { 'X-Tenant-ID': tenantId }),
  };
}

// ============================================================================
// Re-exports
// ============================================================================

export type { AuthContext, JWTClaims, TokenEvent };
export { createAuthContext };
