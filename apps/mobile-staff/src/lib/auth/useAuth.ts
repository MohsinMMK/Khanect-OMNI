/**
 * useAuth Hook
 *
 * React hook for managing authentication state, token refresh,
 * and background/foreground session validation.
 * Updated for Phase 11 (Auth Integration And JWT Gateway).
 * Updated for Phase 04 (DPDP consent + offline banner).
 */

import { useEffect, useCallback, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import {
  TokenError,
  initializeFromSession,
  refreshAccessToken,
  clearTokens,
  hasValidTokens,
  getTokenStatus,
  isAuthError,
} from './token';
import { useAuthStore } from '../../stores/authStore';

// Token refresh interval (4 minutes)
const TOKEN_REFRESH_INTERVAL = 4 * 60 * 1000;

// Interface for hook return value
interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  session: Session | null;
  error: Error | null;
  isOffline: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  validateSession: () => Promise<boolean>;
}

/**
 * Hook for managing authentication state and token lifecycle
 */
export function useAuth(): UseAuthReturn {
  const store = useAuthStore();
  const user = store.user;
  const session = store.session;
  const isLoading = store.isLoading;
  const isAuthenticated = store.isAuthenticated;
  const storeSignOut = store.signOut;

  const [error, setError] = useState<Error | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  // Refs for managing intervals and state
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const isMountedRef = useRef(true);

  /**
   * Initialize auth state from Supabase
   */
  useEffect(() => {
    isMountedRef.current = true;

    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session: initialSession } } = await supabase.auth.getSession();

        if (isMountedRef.current) {
          if (initialSession) {
            // Initialize tokens in secure storage for gateway
            await initializeFromSession();
            useAuthStore.setState({
              session: initialSession,
              user: initialSession.user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            useAuthStore.setState({ isLoading: false });
          }
        }

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, currentSession) => {
            if (!isMountedRef.current) return;

            switch (event) {
              case 'SIGNED_IN':
              case 'TOKEN_REFRESHED':
                if (currentSession) {
                  await initializeFromSession();
                  useAuthStore.setState({
                    session: currentSession,
                    user: currentSession.user,
                    isAuthenticated: true,
                    isLoading: false,
                  });
                }
                break;

              case 'SIGNED_OUT':
                await clearTokens();
                useAuthStore.setState({
                  session: null,
                  user: null,
                  isAuthenticated: false,
                  isLoading: false,
                });
                break;

              case 'USER_UPDATED':
                if (currentSession) {
                  useAuthStore.setState({
                    session: currentSession,
                    user: currentSession.user,
                  });
                }
                break;
            }
          }
        );

        return () => {
          subscription.unsubscribe();
        };
      } catch (err) {
        if (isMountedRef.current) {
          setError(err instanceof Error ? err : new Error('Auth initialization failed'));
          useAuthStore.setState({ isLoading: false });
        }
      }
    };

    initializeAuth();

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  /**
   * Set up periodic token refresh
   */
  useEffect(() => {
    if (!isAuthenticated) {
      // Clear any existing interval
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      return;
    }

    // Set up periodic refresh
    refreshIntervalRef.current = setInterval(async () => {
      try {
        const netInfo = await NetInfo.fetch();
        if (!netInfo.isConnected) {
          return; // Skip refresh when offline
        }
        await refreshAccessToken();
      } catch (err) {
        console.error('Periodic token refresh failed:', err);
      }
    }, TOKEN_REFRESH_INTERVAL);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
  }, [isAuthenticated]);

  /**
   * Handle app foreground/background transitions
   */
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      // App coming to foreground
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // Check network status first
        const netInfo = await NetInfo.fetch();
        const offline = !netInfo.isConnected;
        setIsOffline(offline);

        if (offline) {
          // Offline: skip refresh attempt entirely
          return;
        }

        // Validate session on foreground
        const hasValid = await hasValidTokens();

        if (!hasValid && isAuthenticated) {
          // Try to refresh token
          try {
            const refreshed = await refreshAccessToken();
            if (!refreshed) {
              // Session expired while in background
              setError(new TokenError('Session expired. Please sign in again.', 'TOKEN_EXPIRED', 401));
              await storeSignOut();
            }
          } catch (err) {
            // Network-like error: show offline state, do NOT hard sign-out
            const isNetworkError = err instanceof Error &&
              (/network|fetch|timeout|offline/i.test(err.message) ||
               (err instanceof TokenError && err.code === 'NETWORK_ERROR'));

            if (isNetworkError) {
              setIsOffline(true);
              setError(null);
            } else {
              setError(err instanceof Error ? err : new Error('Session refresh failed'));
              await storeSignOut();
            }
          }
        }
      }

      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, storeSignOut]);

  /**
   * Manual session refresh
   */
  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      setError(null);

      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected) {
        setIsOffline(true);
        return false;
      }
      setIsOffline(false);

      const success = await refreshAccessToken();
      return success;
    } catch (err) {
      const isNetworkError = err instanceof Error &&
        (/network|fetch|timeout|offline/i.test(err.message) ||
         (err instanceof TokenError && err.code === 'NETWORK_ERROR'));

      if (isNetworkError) {
        setIsOffline(true);
        setError(null);
      } else {
        setError(err instanceof Error ? err : new Error('Session refresh failed'));
      }
      return false;
    }
  }, []);

  /**
   * Validate current session
   */
  const validateSession = useCallback(async (): Promise<boolean> => {
    try {
      setError(null);
      const status = await getTokenStatus();
      if (status.isExpired && status.hasTokens) {
        const netInfo = await NetInfo.fetch();
        if (!netInfo.isConnected) {
          setIsOffline(true);
          return false;
        }
        return await refreshAccessToken();
      }
      return status.hasTokens && !status.isExpired;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Session validation failed'));
      return false;
    }
  }, []);

  /**
   * Sign out
   */
  const signOut = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      await clearTokens();
      await supabase.auth.signOut();
      await storeSignOut();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Sign out failed'));
      throw err;
    }
  }, [storeSignOut]);

  return {
    isAuthenticated,
    isLoading,
    user,
    session,
    error,
    isOffline,
    signOut,
    refreshSession,
    validateSession,
  };
}

/**
 * Hook for accessing authentication state without full auth management
 */
export function useAuthState(): Pick<UseAuthReturn, 'isAuthenticated' | 'isLoading' | 'user'> {
  const { isAuthenticated, isLoading, user } = useAuthStore();
  return { isAuthenticated, isLoading, user };
}

/**
 * Hook for requiring authentication
 */
export function useRequireAuth(): {
  isAuthenticated: boolean;
  isLoading: boolean;
  requireAuth: () => Promise<boolean>;
} {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { validateSession } = useAuth();

  const requireAuth = useCallback(async (): Promise<boolean> => {
    if (isAuthenticated) {
      // Validate session is still valid
      return await validateSession();
    }
    return false;
  }, [isAuthenticated, validateSession]);

  return { isAuthenticated, isLoading, requireAuth };
}

// Re-export token error and utilities
export { TokenError, isAuthError } from './token';
