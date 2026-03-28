import type { User, UserRole } from '@khanect/data-layer'

/**
 * Mock authentication data and helpers for testing.
 * 
 * Provides factories for creating mock users, sessions, and auth states
 * to test components under different authentication scenarios.
 * 
 * @example
 * // Test with authenticated user
 * const user = createMockUser({ role: 'admin' })
 * 
 * // Test with specific permissions
 * const provider = createMockUser({ role: 'provider', permissions: [...] })
 */

// UUID generator for tests
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export interface MockUserOverrides {
  id?: string
  email?: string
  name?: string
  role?: UserRole
  tenantId?: string
  hospitalId?: string
  isActive?: boolean
  emailVerified?: boolean
  createdAt?: string
  updatedAt?: string
}

/**
 * Create a mock user for testing.
 */
export function createMockUser(overrides: MockUserOverrides = {}): User {
  const now = new Date().toISOString()
  return {
    id: overrides.id ?? generateUUID(),
    email: overrides.email ?? 'test@example.com',
    name: overrides.name ?? 'Test User',
    role: overrides.role ?? 'admin',
    tenantId: overrides.tenantId ?? generateUUID(),
    hospitalId: overrides.hospitalId ?? generateUUID(),
    isActive: overrides.isActive ?? true,
    emailVerified: overrides.emailVerified ?? true,
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  }
}

export interface MockSessionOverrides {
  user?: User
  accessToken?: string
  refreshToken?: string
  expiresAt?: number
}

/**
 * Mock session for authentication context.
 */
export interface MockSession {
  user: User
  accessToken: string
  refreshToken: string
  expiresAt: number
}

/**
 * Create a mock authenticated session.
 */
export function createMockSession(overrides: MockSessionOverrides = {}): MockSession {
  const user = overrides.user ?? createMockUser()
  
  return {
    user,
    accessToken: overrides.accessToken ?? `mock-access-token-${user.id}`,
    refreshToken: overrides.refreshToken ?? `mock-refresh-token-${user.id}`,
    expiresAt: overrides.expiresAt ?? Date.now() + 3600000, // 1 hour from now
  }
}

/**
 * Pre-built mock users for common roles.
 */
export const mockUsers = {
  admin: createMockUser({ 
    role: 'admin', 
    name: 'Admin User',
    email: 'admin@hospital.com'
  }),
  provider: createMockUser({ 
    role: 'provider', 
    name: 'Dr. Smith',
    email: 'dr.smith@hospital.com'
  }),
  nurse: createMockUser({ 
    role: 'nurse', 
    name: 'Nurse Johnson',
    email: 'nurse.johnson@hospital.com'
  }),
  staff: createMockUser({ 
    role: 'staff', 
    name: 'Staff Member',
    email: 'staff@hospital.com'
  }),
  facilities: createMockUser({ 
    role: 'facilities', 
    name: 'Facilities Manager',
    email: 'facilities@hospital.com'
  }),
  fulfillment: createMockUser({ 
    role: 'fulfillment', 
    name: 'Fulfillment Staff',
    email: 'fulfillment@hospital.com'
  }),
  patient: createMockUser({ 
    role: 'patient', 
    name: 'Patient User',
    email: 'patient@example.com'
  }),
}

/**
 * Pre-built mock sessions for each role.
 */
export const mockSessions = {
  admin: createMockSession({ user: mockUsers.admin }),
  provider: createMockSession({ user: mockUsers.provider }),
  nurse: createMockSession({ user: mockUsers.nurse }),
  staff: createMockSession({ user: mockUsers.staff }),
  facilities: createMockSession({ user: mockUsers.facilities }),
  fulfillment: createMockSession({ user: mockUsers.fulfillment }),
  patient: createMockSession({ user: mockUsers.patient }),
}

/**
 * Auth state helpers for testing.
 */
export const authStates = {
  /**
   * Authenticated as admin
   */
  authenticatedAdmin: () => mockSessions.admin,
  
  /**
   * Authenticated as provider
   */
  authenticatedProvider: () => mockSessions.provider,
  
  /**
   * Authenticated as nurse
   */
  authenticatedNurse: () => mockSessions.nurse,
  
  /**
   * Authenticated as staff
   */
  authenticatedStaff: () => mockSessions.staff,
  
  /**
   * Unauthenticated (null session)
   */
  unauthenticated: () => null,
}

/**
 * Create a mock Supabase session response.
 */
export function createMockSupabaseSession(user: User = createMockUser()) {
  return {
    session: {
      access_token: `mock-access-token-${user.id}`,
      refresh_token: `mock-refresh-token-${user.id}`,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: {
        id: user.id,
        email: user.email,
        user_metadata: {
          name: user.name,
          role: user.role,
          tenant_id: user.tenantId,
          hospital_id: user.hospitalId,
        },
      },
    },
  }
}
