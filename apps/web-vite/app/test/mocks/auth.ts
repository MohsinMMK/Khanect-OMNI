import type { TenantSession } from "@khanect/data-layer";
import { createMockTenantSession, createMockTenantProfile } from "./data-layer";

/**
 * Mock authentication data and helpers for testing.
 *
 * Provides factories for creating mock sessions and auth states
 * to test components under different authentication scenarios.
 *
 * @example
 * // Test with authenticated admin
 * const session = createMockAuthSession({ role: 'admin' })
 *
 * // Test with specific role
 * const provider = createMockAuthSession({ role: 'provider' })
 */

export type UserRole =
  | "admin"
  | "provider"
  | "nurse"
  | "staff"
  | "facilities"
  | "fulfillment"
  | "patient";

export interface MockAuthSessionOverrides {
  tenantId?: string;
  userId?: string;
  role?: UserRole;
  fullName?: string;
  isSuperAdmin?: boolean;
}

/**
 * Create a mock authenticated session.
 */
export function createMockAuthSession(overrides: MockAuthSessionOverrides = {}): TenantSession {
  return createMockTenantSession({
    tenantId: overrides.tenantId,
    userId: overrides.userId,
    profile: createMockTenantProfile({
      role: overrides.role ?? "admin",
      fullName: overrides.fullName,
      isSuperAdmin: overrides.isSuperAdmin ?? false,
    }),
  });
}

/**
 * Pre-built mock sessions for common roles.
 */
export const mockSessions = {
  admin: createMockAuthSession({ role: "admin", fullName: "Admin User" }),
  provider: createMockAuthSession({ role: "provider", fullName: "Dr. Smith" }),
  nurse: createMockAuthSession({ role: "nurse", fullName: "Nurse Johnson" }),
  staff: createMockAuthSession({ role: "staff", fullName: "Staff Member" }),
  facilities: createMockAuthSession({ role: "facilities", fullName: "Facilities Manager" }),
  fulfillment: createMockAuthSession({ role: "fulfillment", fullName: "Fulfillment Staff" }),
  patient: createMockAuthSession({ role: "patient", fullName: "Patient User" }),
  superAdmin: createMockAuthSession({ role: "admin", fullName: "Super Admin", isSuperAdmin: true }),
};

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
};

/**
 * Create a mock Supabase session response.
 */
export function createMockSupabaseSession(session: TenantSession = mockSessions.admin) {
  return {
    session: {
      access_token: `mock-access-token-${session.userId}`,
      refresh_token: `mock-refresh-token-${session.userId}`,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: {
        id: session.userId,
        email: `${session.profile.role}@hospital.com`,
        user_metadata: {
          name: session.profile.fullName,
          role: session.profile.role,
          tenant_id: session.tenantId,
        },
      },
    },
  };
}
