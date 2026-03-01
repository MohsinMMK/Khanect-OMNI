/**
 * Session Provider - React Context for Authentication
 * 
 * Provides session state and authentication methods to the React component tree.
 * Integrates with Supabase Auth and TokenManager for seamless token handling.
 * 
 * @module lib/auth/session-provider
 */

'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import type { Session, User, SupabaseClient } from '@supabase/supabase-js';
import { TokenManager, getClientTokenManager, type TokenEvent } from './token-manager';
import { createAuthenticatedFetch } from './auth-fetch';

// Auth context state interface
export interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Auth context methods interface
export interface AuthMethods {
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  getAccessToken: () => string | null;
}

// Combined auth context value
export type AuthContextValue = AuthState & AuthMethods & {
  tokenManager: TokenManager;
  authFetch: ReturnType<typeof createAuthenticatedFetch>;
};

// Create the context
const AuthContext = createContext<AuthContextValue | null>(null);

// Auth provider props
export interface SessionProviderProps {
  children: React.ReactNode;
  supabase: SupabaseClient;
  initialSession?: Session | null;
}

/**
 * Session Provider Component
 * 
 * Wraps the application and provides authentication state and methods.
 * 
 * @example
 * ```tsx
 * <SessionProvider supabase={supabase} initialSession={session}>
 *   <App />
 * </SessionProvider>
 * ```
 */
export function SessionProvider({
  children,
  supabase,
  initialSession = null,
}: SessionProviderProps) {
  // State
  const [session, setSession] = useState<Session | null>(initialSession);
  const [user, setUser] = useState<User | null>(initialSession?.user ?? null);
  const [isLoading, setIsLoading] = useState(!initialSession);

  // Refs for stable references
  const supabaseRef = useRef(supabase);
  const tokenManagerRef = useRef<TokenManager>(getClientTokenManager(initialSession));
  const authFetchRef = useRef(createAuthenticatedFetch(supabase, tokenManagerRef.current));

  // Update refs when supabase client changes
  useEffect(() => {
    supabaseRef.current = supabase;
    authFetchRef.current = createAuthenticatedFetch(supabase, tokenManagerRef.current);
  }, [supabase]);

  // Handle token events
  useEffect(() => {
    const unsubscribe = tokenManagerRef.current.subscribe((event: TokenEvent) => {
      switch (event.type) {
        case 'token_refreshed':
          if (event.session) {
            setSession(event.session);
            setUser(event.session.user);
          }
          break;
        case 'session_cleared':
        case 'refresh_failed':
          setSession(null);
          setUser(null);
          break;
      }
    });

    return unsubscribe;
  }, []);

  // Subscribe to Supabase auth state changes
  useEffect(() => {
    // Get initial session if not provided
    if (!initialSession) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        tokenManagerRef.current.setSession(session);
        setIsLoading(false);
      });
    }

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        tokenManagerRef.current.setSession(session);
        setIsLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, initialSession]);

  // Sign out method
  const signOut = useCallback(async () => {
    setIsLoading(true);
    try {
      await supabaseRef.current.auth.signOut();
      tokenManagerRef.current.clearSession();
      setSession(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refresh session method
  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: { session }, error } = await supabaseRef.current.auth.refreshSession();
      
      if (error) {
        throw error;
      }

      if (session) {
        tokenManagerRef.current.setSession(session);
        setSession(session);
        setUser(session.user);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get access token method
  const getAccessToken = useCallback(() => {
    return tokenManagerRef.current.getAccessToken();
  }, []);

  // Memoized context value
  const contextValue: AuthContextValue = {
    session,
    user,
    isLoading,
    isAuthenticated: !!session,
    signOut,
    refreshSession,
    getAccessToken,
    tokenManager: tokenManagerRef.current,
    authFetch: authFetchRef.current,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access the auth context
 * 
 * @throws Error if used outside of SessionProvider
 * @returns Auth context value
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within a SessionProvider');
  }
  
  return context;
}

/**
 * Hook to access just the session
 * 
 * @returns Current session or null
 */
export function useSession(): Session | null {
  return useAuth().session;
}

/**
 * Hook to access just the user
 * 
 * @returns Current user or null
 */
export function useUser(): User | null {
  return useAuth().user;
}

/**
 * Hook to check if user is authenticated
 * 
 * @returns Boolean indicating authentication status
 */
export function useIsAuthenticated(): boolean {
  return useAuth().isAuthenticated;
}

/**
 * Hook to access the authenticated fetch function
 * 
 * @returns Auth fetch methods
 */
export function useAuthFetch() {
  return useAuth().authFetch;
}

/**
 * Higher-Order Component for protecting routes
 * 
 * @param Component - Component to wrap
 * @returns Wrapped component with auth check
 */
export function withAuth<P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> {
  return function WithAuthWrapper(props: P) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      );
    }

    if (!isAuthenticated) {
      // In a real app, redirect to login or show unauthorized
      return (
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-muted-foreground">Please sign in to access this page.</p>
        </div>
      );
    }

    return <Component {...props} />;
  };
}

export default SessionProvider;
