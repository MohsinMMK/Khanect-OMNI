// Token management for web authentication
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { withBrowserAuthRecovery } from '@/lib/supabase/browser-auth-recovery';

type BrowserSupabaseClient = SupabaseClient;

let cachedSupabaseClient: BrowserSupabaseClient | null = null;

function getSupabaseClient(): BrowserSupabaseClient {
  if (cachedSupabaseClient) {
    return cachedSupabaseClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required to initialize web auth token utilities.'
    );
  }

  const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  cachedSupabaseClient = withBrowserAuthRecovery(supabaseClient);

  return cachedSupabaseClient;
}

// Lazily resolve Supabase to avoid import-time crashes in non-browser test environments.
export const supabase = new Proxy({} as BrowserSupabaseClient, {
  get(_target, prop) {
    const client = getSupabaseClient();
    const value = Reflect.get(client as object, prop);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

// Token response interface
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

/**
 * Get the current access token
 * Automatically refreshes if expired
 */
export async function getAccessToken(): Promise<string | null> {
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }

  if (!session) {
    return null;
  }

  // Check if token needs refresh
  const expiresAt = session.expires_at;
  const now = Math.floor(Date.now() / 1000);
  
  // Refresh if expiring in less than 5 minutes
  if (expiresAt && expiresAt - now < 300) {
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    
    if (refreshError) {
      console.error('Error refreshing session:', refreshError);
      return null;
    }

    return refreshed.session?.access_token || null;
  }

  return session.access_token;
}

/**
 * Get auth header for API requests
 */
export async function getAuthHeader(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  
  if (!token) {
    return {};
  }

  return {
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Get all headers for authenticated API requests
 */
export async function getAuthenticatedHeaders(
  additionalHeaders: Record<string, string> = {}
): Promise<Record<string, string>> {
  const authHeaders = await getAuthHeader();
  
  return {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...additionalHeaders,
  };
}

/**
 * Refresh the access token manually
 */
export async function refreshAccessToken(): Promise<string | null> {
  const { data, error } = await supabase.auth.refreshSession();
  
  if (error) {
    console.error('Error refreshing token:', error);
    return null;
  }

  return data.session?.access_token || null;
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}

/**
 * Get current session
 */
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }

  return session;
}

/**
 * Parse JWT payload without verification
 */
export function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64Payload = token.split('.')[1];
    const payload = Buffer.from(base64Payload, 'base64').toString('utf-8');
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

/**
 * Get tenant ID from token
 */
export async function getTenantIdFromToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;
  
  const payload = parseJwtPayload(token);
  // Check app_metadata first, then top-level
  const appMetadata = payload?.app_metadata as Record<string, string> | undefined;
  return appMetadata?.tenant_id || (payload?.tenant_id as string) || null;
}

/**
 * Get user role from token
 */
export async function getUserRoleFromToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;
  
  const payload = parseJwtPayload(token);
  // Check app_metadata first, then top-level
  const appMetadata = payload?.app_metadata as Record<string, string> | undefined;
  return appMetadata?.role || (payload?.role as string) || null;
}
