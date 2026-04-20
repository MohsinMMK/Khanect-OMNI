import type { TenantSession, TenantRecord } from "@khanect/data-layer";
import {
  createMockTenantSession,
  createMockTenantRecord,
  createMockTenantProfile,
} from "./data-layer";

/**
 * Mock tenant data and helpers for testing.
 *
 * Provides factories for creating mock tenants and tenant sessions
 * to test multi-tenant functionality.
 *
 * @example
 * // Single tenant context
 * const tenant = createMockTenantRecord({ name: 'City Hospital' })
 *
 * // Multi-tenant scenario
 * const tenants = [createMockTenantRecord(), createMockTenantRecord()]
 */

export interface MockTenantSessionOverrides {
  tenantId?: string;
  userId?: string;
  tenantName?: string;
  tenantSlug?: string;
  role?: string;
  fullName?: string;
  isSuperAdmin?: boolean;
}

/**
 * Create a mock tenant session for testing.
 */
export function createMockTenantSessionFull(
  overrides: MockTenantSessionOverrides = {},
): TenantSession {
  return createMockTenantSession({
    tenantId: overrides.tenantId,
    userId: overrides.userId,
    tenant: createMockTenantRecord({
      name: overrides.tenantName,
      slug: overrides.tenantSlug,
    }),
    profile: createMockTenantProfile({
      role: overrides.role ?? "admin",
      fullName: overrides.fullName,
      isSuperAdmin: overrides.isSuperAdmin ?? false,
    }),
  });
}

/**
 * Pre-built mock tenants for common scenarios.
 */
export const mockTenants = {
  primary: createMockTenantRecord({
    name: "City General Hospital",
    slug: "city-general",
  }),
  secondary: createMockTenantRecord({
    name: "Metro Medical Center",
    slug: "metro-medical",
  }),
};

/**
 * Pre-built tenant sessions for common scenarios.
 */
export const mockTenantSessions = {
  admin: createMockTenantSessionFull({
    tenantName: "City General Hospital",
    role: "admin",
  }),
  provider: createMockTenantSessionFull({
    tenantName: "City General Hospital",
    role: "provider",
    fullName: "Dr. Smith",
  }),
  nurse: createMockTenantSessionFull({
    tenantName: "City General Hospital",
    role: "nurse",
    fullName: "Nurse Johnson",
  }),
  platformAdmin: createMockTenantSessionFull({
    tenantName: "Platform",
    role: "admin",
    isSuperAdmin: true,
  }),
};

/**
 * Multi-tenant test scenarios.
 */
export const multiTenantScenarios = {
  /**
   * Single tenant context (most common)
   */
  singleTenant: () => ({
    current: mockTenants.primary,
    all: [mockTenants.primary],
  }),

  /**
   * Multi-tenant with switch capability
   */
  multiTenant: () => ({
    current: mockTenants.primary,
    all: [mockTenants.primary, mockTenants.secondary],
  }),

  /**
   * Tenant switching scenario
   */
  switching: () => ({
    from: mockTenants.primary,
    to: mockTenants.secondary,
  }),
};

/**
 * Create mock tenant list response.
 */
export function createMockTenantList(count: number = 3): TenantRecord[] {
  return Array.from({ length: count }, (_, i) =>
    createMockTenantRecord({
      name: `Hospital ${i + 1}`,
      slug: `hospital-${i + 1}`,
    }),
  );
}
