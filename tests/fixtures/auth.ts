/**
 * Auth Test Fixtures
 * 
 * Provides mock data, factories, and utilities for auth integration tests.
 * 
 * @module tests/fixtures/auth
 */

import type { Session, User } from '@supabase/supabase-js';
import type { AuthState, AuthFetchResult } from '@/lib/auth';

// ============================================================================
// Mock Data Factories
// ============================================================================

/**
 * Create a mock Supabase user
 */
export function createMockUser(overrides: Partial<User> = {}): User {
  const now = new Date().toISOString();
  return {
    id: '550e8400-e29b-41d4-a716-446655440001',
    email: 'test@example.com',
    app_metadata: {
      provider: 'email',
      providers: ['email'],
    },
    user_metadata: {
      full_name: 'Test User',
      tenant_id: '550e8400-e29b-41d4-a716-446655440000',
    },
    aud: 'authenticated',
    confirmation_sent_at: now,
    confirmed_at: now,
    created_at: now,
    email_confirmed_at: now,
    last_sign_in_at: now,
    phone: '',
    role: 'authenticated',
    updated_at: now,
    ...overrides,
  } as User;
}

/**
 * Create a mock Supabase session
 */
export function createMockSession(overrides: Partial<Session> = {}): Session {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 3600; // 1 hour
  
  return {
    access_token: generateMockJWT('access', now + expiresIn),
    refresh_token: `refresh-token-${generateRandomString(32)}`,
    expires_at: now + expiresIn,
    expires_in: expiresIn,
    token_type: 'bearer',
    user: createMockUser(),
    ...overrides,
  };
}

/**
 * Create an expired mock session
 */
export function createExpiredSession(overrides: Partial<Session> = {}): Session {
  const now = Math.floor(Date.now() / 1000);
  return createMockSession({
    expires_at: now - 3600, // 1 hour ago
    expires_in: -3600,
    ...overrides,
  });
}

/**
 * Create an expiring soon session (within 5 minutes)
 */
export function createExpiringSoonSession(overrides: Partial<Session> = {}): Session {
  const now = Math.floor(Date.now() / 1000);
  return createMockSession({
    expires_at: now + 240, // 4 minutes from now
    expires_in: 240,
    ...overrides,
  });
}

/**
 * Create mock tenant data
 */
export function createMockTenant(overrides: Record<string, unknown> = {}) {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Test Hospital',
    slug: 'test-hospital',
    domain: 'test-hospital.khanect.com',
    settings: {
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      date_format: 'DD/MM/YYYY',
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Create mock profile data
 */
export function createMockProfile(overrides: Record<string, unknown> = {}) {
  return {
    id: '550e8400-e29b-41d4-a716-446655440001',
    user_id: '550e8400-e29b-41d4-a716-446655440001',
    tenant_id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'test@example.com',
    full_name: 'Test User',
    role: 'admin',
    department: 'IT',
    phone: '+91-9876543210',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

// ============================================================================
// Mock Response Factories
// ============================================================================

/**
 * Create a successful auth fetch result
 */
export function createSuccessResult<T>(data: T): AuthFetchResult<T> {
  return {
    data,
    error: null,
    status: 200,
    ok: true,
    headers: new Headers({
      'content-type': 'application/json',
    }),
  };
}

/**
 * Create an error auth fetch result
 */
export function createErrorResult(
  message: string,
  status: number = 500
): AuthFetchResult<null> {
  return {
    data: null,
    error: new Error(message),
    status,
    ok: false,
    headers: new Headers(),
  };
}

/**
 * Create an unauthorized error result
 */
export function createUnauthorizedResult(
  message: string = 'Unauthorized'
): AuthFetchResult<null> {
  return createErrorResult(message, 401);
}

/**
 * Create a forbidden error result
 */
export function createForbiddenResult(
  message: string = 'Forbidden'
): AuthFetchResult<null> {
  return createErrorResult(message, 403);
}

// ============================================================================
// JWT Helpers
// ============================================================================

/**
 * Generate a mock JWT token (for testing only - not cryptographically secure)
 */
function generateMockJWT(type: 'access' | 'refresh', exp: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    sub: '550e8400-e29b-41d4-a716-446655440001',
    email: 'test@example.com',
    type,
    exp,
    iat: Math.floor(Date.now() / 1000),
    tenant_id: '550e8400-e29b-41d4-a716-446655440000',
    role: 'admin',
  }));
  const signature = generateRandomString(32);
  return `${header}.${payload}.${signature}`;
}

/**
 * Generate a random string
 */
function generateRandomString(length: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// ============================================================================
// Mock Supabase Client Factory
// ============================================================================

export interface MockSupabaseClientConfig {
  session?: Session | null;
  refreshError?: Error | null;
  signInError?: Error | null;
  signOutError?: Error | null;
  getUserError?: Error | null;
}

/**
 * Create a mock Supabase client for testing
 */
export function createMockSupabaseClient(config: MockSupabaseClientConfig = {}) {
  const {
    session = createMockSession(),
    refreshError = null,
    signInError = null,
    signOutError = null,
    getUserError = null,
  } = config;

  let currentSession = session;

  return {
    auth: {
      getSession: vi.fn().mockResolvedValue({
        data: { session: currentSession },
        error: null,
      }),
      getUser: vi.fn().mockResolvedValue({
        data: { 
          user: getUserError ? null : currentSession?.user ?? null 
        },
        error: getUserError,
      }),
      signInWithPassword: vi.fn().mockImplementation(async ({ email, password }: { email: string; password: string }) => {
        if (signInError) {
          return { data: { user: null, session: null }, error: signInError };
        }
        if (password === 'wrong-password') {
          return { 
            data: { user: null, session: null }, 
            error: { message: 'Invalid login credentials', status: 400 }
          };
        }
        currentSession = createMockSession({ user: { ...createMockUser(), email } });
        return { 
          data: { 
            user: currentSession.user, 
            session: currentSession 
          }, 
          error: null 
        };
      }),
      signUp: vi.fn().mockImplementation(async ({ email, password }: { email: string; password: string }) => {
        if (signInError) {
          return { data: { user: null, session: null }, error: signInError };
        }
        currentSession = createMockSession({ 
          user: { ...createMockUser(), email, email_confirmed_at: null } 
        });
        return { 
          data: { 
            user: currentSession.user, 
            session: null // Email confirmation required
          }, 
          error: null 
        };
      }),
      signOut: vi.fn().mockImplementation(async () => {
        if (signOutError) {
          return { error: signOutError };
        }
        currentSession = null;
        return { error: null };
      }),
      refreshSession: vi.fn().mockImplementation(async () => {
        if (refreshError) {
          return { data: { session: null }, error: refreshError };
        }
        if (!currentSession) {
          return { data: { session: null }, error: { message: 'No session to refresh' } };
        }
        // Create a new session with refreshed tokens
        currentSession = createMockSession({
          user: currentSession.user,
          refresh_token: `refreshed-${generateRandomString(32)}`,
        });
        return { data: { session: currentSession }, error: null };
      }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    from: vi.fn((table: string) => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: table === 'profiles' ? createMockProfile() : null,
        error: null,
      }),
    })),
    // Helper to update session in tests
    _setSession: (newSession: Session | null) => {
      currentSession = newSession;
    },
    _getSession: () => currentSession,
  };
}

// ============================================================================
// Test Scenarios
// ============================================================================

export const authTestScenarios = {
  validCredentials: {
    email: 'test@example.com',
    password: 'ValidPass123!',
  },
  invalidCredentials: {
    email: 'test@example.com',
    password: 'wrong-password',
  },
  invalidEmail: {
    email: 'invalid-email',
    password: 'ValidPass123!',
  },
  weakPassword: {
    email: 'test@example.com',
    password: '123',
  },
  nonExistentUser: {
    email: 'nonexistent@example.com',
    password: 'ValidPass123!',
  },
};

// ============================================================================
// Timing Utilities
// ============================================================================

/**
 * Wait for a specified duration
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Run an operation with a timeout
 */
export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number,
  errorMessage: string = 'Operation timed out'
): Promise<T> {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(errorMessage)), timeoutMs);
  });
  return Promise.race([operation, timeout]);
}

// ============================================================================
// Assertion Helpers
// ============================================================================

/**
 * Check if a result is successful
 */
export function isSuccessResult<T>(result: AuthFetchResult<T>): boolean {
  return result.ok && result.error === null && result.data !== null;
}

/**
 * Check if a result is an error
 */
export function isErrorResult(result: AuthFetchResult<unknown>): boolean {
  return !result.ok && result.error !== null;
}

/**
 * Check if a token is a valid JWT format
 */
export function isValidJWTFormat(token: string): boolean {
  const parts = token.split('.');
  return parts.length === 3 && parts.every(part => part.length > 0);
}
