import { vi } from 'vite-plus/test';

// Global test utilities and mocks

/**
 * Mock Supabase client for tests
 */
export const mockSupabaseClient = {
  auth: {
    getSession: vi.fn(),
    getUser: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
  },
  from: vi.fn(() => ({
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn(),
  })),
};

/**
 * Create a mock tenant for testing
 */
export function createMockTenant(overrides = {}) {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'Test Hospital',
    slug: 'test-hospital',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

/**
 * Create a mock user for testing
 */
export function createMockUser(overrides = {}) {
  return {
    id: '550e8400-e29b-41d4-a716-446655440001',
    email: 'test@example.com',
    tenant_id: '550e8400-e29b-41d4-a716-446655440000',
    role: 'staff',
    created_at: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

/**
 * Create a mock patient for testing
 */
export function createMockPatient(overrides = {}) {
  return {
    id: '550e8400-e29b-41d4-a716-446655440002',
    tenant_id: '550e8400-e29b-41d4-a716-446655440000',
    user_id: '550e8400-e29b-41d4-a716-446655440001',
    first_name: 'John',
    last_name: 'Doe',
    date_of_birth: '1990-01-01',
    phone: '+91-9876543210',
    email: 'john.doe@example.com',
    blood_group: 'O+',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

/**
 * Create a mock Supabase session for testing
 */
export function createMockSession(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: 'mock-jwt-token',
    refresh_token: 'mock-refresh-token',
    expires_at: now + 3600,
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440001',
      email: 'test@example.com',
      app_metadata: {},
      user_metadata: {
        tenant_id: '550e8400-e29b-41d4-a716-446655440000',
      },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    },
    ...overrides,
  };
}

/**
 * Mock fetch for API tests
 */
export function mockFetch(response: Response | object) {
  const mockResponse = response instanceof Response 
    ? response 
    : new Response(JSON.stringify(response), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
  
  global.fetch = vi.fn().mockResolvedValue(mockResponse);
  return global.fetch;
}

/**
 * Create a mock error response
 */
export function mockErrorFetch(status: number, message: string) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: false,
    status,
    json: () => Promise.resolve({ message }),
    headers: new Headers({ 'content-type': 'application/json' }),
  });
  return global.fetch;
}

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

// Clean up after each test
export function setupTestCleanup() {
  afterEach(() => {
    vi.clearAllMocks();
  });
}

// Global beforeEach setup
beforeEach(() => {
  // Reset all mocks before each test
  vi.clearAllMocks();
});

// Global afterEach cleanup
afterEach(() => {
  // Clean up any timers or intervals
  vi.clearAllTimers();
});
