import { vi } from 'vitest';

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

// Clean up after each test
export function setupTestCleanup() {
  afterEach(() => {
    vi.clearAllMocks();
  });
}
