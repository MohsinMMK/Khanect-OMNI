'use client';

import type { Session, User } from '@supabase/supabase-js';
import type { AuthContext } from './jwt';
import { useAuthStoreContext } from './store';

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
