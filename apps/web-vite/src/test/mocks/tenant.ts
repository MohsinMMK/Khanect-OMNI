import type { Tenant, TenantSession } from '@khanect/data-layer'

/**
 * Mock tenant data and helpers for testing.
 * 
 * Provides factories for creating mock tenants and tenant sessions
 * to test multi-tenant functionality.
 * 
 * @example
 * // Single tenant context
 * const tenant = createMockTenant({ name: 'City Hospital' })
 * 
 * // Multi-tenant scenario
 * const tenants = [createMockTenant(), createMockTenant()]
 */

// UUID generator for tests
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export interface MockTenantOverrides {
  id?: string
  name?: string
  slug?: string
  domain?: string | null
  settings?: Record<string, unknown>
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

/**
 * Create a mock tenant for testing.
 */
export function createMockTenant(overrides: MockTenantOverrides = {}): Tenant {
  const now = new Date().toISOString()
  const name = overrides.name ?? 'Test Hospital'
  const slug = overrides.slug ?? name.toLowerCase().replace(/\s+/g, '-')
  
  return {
    id: overrides.id ?? generateUUID(),
    name,
    slug,
    domain: overrides.domain ?? `${slug}.khanect.local`,
    settings: overrides.settings ?? {
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      language: 'en-IN',
    },
    isActive: overrides.isActive ?? true,
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  }
}

export interface MockTenantSessionOverrides {
  tenant?: Tenant
  userId?: string
  role?: string
  permissions?: string[]
}

/**
 * Create a mock tenant session for testing.
 * This matches the TenantSession type used in the app.
 */
export function createMockTenantSession(
  overrides: MockTenantSessionOverrides = {}
): TenantSession {
  const tenant = overrides.tenant ?? createMockTenant()
  
  return {
    tenantId: tenant.id,
    userId: overrides.userId ?? generateUUID(),
    role: overrides.role ?? 'admin',
    permissions: overrides.permissions ?? ['*'],
    hospitalId: tenant.id, // In this context, tenant = hospital
  }
}

/**
 * Pre-built mock tenants for common scenarios.
 */
export const mockTenants = {
  primary: createMockTenant({ 
    name: 'City General Hospital',
    slug: 'city-general'
  }),
  secondary: createMockTenant({ 
    name: 'Metro Medical Center',
    slug: 'metro-medical'
  }),
  inactive: createMockTenant({ 
    name: 'Inactive Hospital',
    slug: 'inactive-hospital',
    isActive: false
  }),
}

/**
 * Pre-built tenant sessions for common scenarios.
 */
export const mockTenantSessions = {
  admin: createMockTenantSession({ 
    tenant: mockTenants.primary,
    role: 'admin',
    permissions: ['*']
  }),
  provider: createMockTenantSession({ 
    tenant: mockTenants.primary,
    role: 'provider',
    permissions: ['patient.read', 'patient.edit_clinical', 'appointment.book']
  }),
  nurse: createMockTenantSession({ 
    tenant: mockTenants.primary,
    role: 'nurse',
    permissions: ['patient.read', 'vitals.record', 'medication.administer']
  }),
}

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
}

/**
 * Create mock tenant list response.
 */
export function createMockTenantList(count: number = 3): Tenant[] {
  return Array.from({ length: count }, (_, i) => 
    createMockTenant({ 
      name: `Hospital ${i + 1}`,
      slug: `hospital-${i + 1}`
    })
  )
}
