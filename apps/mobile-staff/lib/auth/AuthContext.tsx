// Auth context for mobile staff app
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, saveSession, clearSession, getAccessToken, getTenantIdFromToken, getUserRoleFromToken } from './token';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  tenantId: string | null;
  role: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check for existing session
        const token = await getAccessToken();
        if (token) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            setUser(session.user);
            setSession(session);
            setTenantId(await getTenantIdFromToken());
            setRole(await getUserRoleFromToken());
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          await saveSession(session);
          setUser(session.user);
          setSession(session);
          setTenantId(await getTenantIdFromToken());
          setRole(await getUserRoleFromToken());
        } else if (event === 'SIGNED_OUT') {
          await clearSession();
          setUser(null);
          setSession(null);
          setTenantId(null);
          setRole(null);
        } else if (event === 'TOKEN_REFRESHED' && session) {
          await saveSession(session);
          setSession(session);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sign in
  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (data.session) {
      await saveSession(data.session);
      setUser(data.session.user);
      setSession(data.session);
      const tid = await getTenantIdFromToken();
      const r = await getUserRoleFromToken();
      setTenantId(tid);
      setRole(r);
    }

    return { error };
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    await clearSession();
    setUser(null);
    setSession(null);
    setTenantId(null);
    setRole(null);
  }, []);

  // Manual refresh
  const refresh = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await saveSession(session);
      setUser(session.user);
      setSession(session);
      setTenantId(await getTenantIdFromToken());
      setRole(await getUserRoleFromToken());
    }
  }, []);

  const value: AuthContextType = {
    user,
    session,
    tenantId,
    role,
    isAuthenticated: !!user,
    isLoading,
    signIn,
    signOut,
    refresh,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useRequireAuth() {
  const auth = useAuth();
  
  if (!auth.isLoading && !auth.isAuthenticated) {
    // In a real app, you might navigate to login here
    console.warn('Authentication required');
  }
  
  return auth;
}

// Staff-specific role checks
export function useRequireStaffRole(allowedRoles: string[]) {
  const auth = useAuth();
  
  if (!auth.isLoading && auth.isAuthenticated) {
    if (!auth.role || !allowedRoles.includes(auth.role)) {
      console.warn(`Required role not met. User role: ${auth.role}, Required: ${allowedRoles.join(', ')}`);
    }
  }
  
  return auth;
}
