// React hook for authentication
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, getAccessToken, getTenantIdFromToken, getUserRoleFromToken } from './token';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null;
  session: Session | null;
  tenantId: string | null;
  role: string | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AuthActions {
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Hook for managing authentication state
 */
export function useAuth(): AuthState & AuthActions {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    tenantId: null,
    role: null,
    accessToken: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          const tenantId = await getTenantIdFromToken();
          const role = await getUserRoleFromToken();
          
          setState({
            user: session.user,
            session,
            tenantId,
            role,
            accessToken: session.access_token,
            isLoading: false,
            isAuthenticated: true,
          });
        } else {
          setState(prev => ({ ...prev, isLoading: false, isAuthenticated: false }));
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setState(prev => ({ ...prev, isLoading: false, isAuthenticated: false }));
      }
    };

    initAuth();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          const tenantId = await getTenantIdFromToken();
          const role = await getUserRoleFromToken();
          
          setState({
            user: session.user,
            session,
            tenantId,
            role,
            accessToken: session.access_token,
            isLoading: false,
            isAuthenticated: true,
          });
        } else if (event === 'SIGNED_OUT') {
          setState({
            user: null,
            session: null,
            tenantId: null,
            role: null,
            accessToken: null,
            isLoading: false,
            isAuthenticated: false,
          });
        } else if (event === 'TOKEN_REFRESHED' && session) {
          setState(prev => ({
            ...prev,
            session,
            accessToken: session.access_token,
          }));
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sign in
  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error };
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    router.push('/login');
  }, [router]);

  // Manual refresh
  const refresh = useCallback(async () => {
    const token = await getAccessToken();
    if (token) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const tenantId = await getTenantIdFromToken();
        const role = await getUserRoleFromToken();
        
        setState(prev => ({
          ...prev,
          user: session.user,
          session,
          tenantId,
          role,
          accessToken: session.access_token,
        }));
      }
    }
  }, []);

  return {
    ...state,
    signIn,
    signOut,
    refresh,
  };
}

/**
 * Hook that requires authentication
 * Redirects to login if not authenticated
 */
export function useRequireAuth(redirectTo: string = '/login'): AuthState {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      router.push(redirectTo);
    }
  }, [auth.isLoading, auth.isAuthenticated, router, redirectTo]);

  return auth;
}

/**
 * Hook for role-based access
 */
export function useRequireRole(allowedRoles: string[], redirectTo: string = '/unauthorized'): AuthState {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isLoading && auth.isAuthenticated) {
      if (!auth.role || !allowedRoles.includes(auth.role)) {
        router.push(redirectTo);
      }
    }
  }, [auth.isLoading, auth.isAuthenticated, auth.role, router, redirectTo, allowedRoles]);

  return auth;
}
