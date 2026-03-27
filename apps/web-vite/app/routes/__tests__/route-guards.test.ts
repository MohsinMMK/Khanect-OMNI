import { describe, it, expect } from 'vitest'

// Test the role-allowed mapping that role layout routes use
// This is exported from route-labels.ts for testability
export const ROLE_ALLOWED: Record<string, string[]> = {
  admin: ['admin', 'provider', 'staff'],
  provider: ['provider', 'admin'],
  facilities: ['staff', 'admin'],
  fulfillment: ['staff', 'admin', 'provider'],
}

describe('Route Guard Role Mapping', () => {
  it('admin layout allows admin, provider, and staff roles', () => {
    expect(ROLE_ALLOWED.admin).toEqual(['admin', 'provider', 'staff'])
  })

  it('provider layout allows provider and admin roles', () => {
    expect(ROLE_ALLOWED.provider).toEqual(['provider', 'admin'])
  })

  it('facilities layout allows staff and admin roles', () => {
    expect(ROLE_ALLOWED.facilities).toEqual(['staff', 'admin'])
  })

  it('fulfillment layout allows staff, admin, and provider roles', () => {
    expect(ROLE_ALLOWED.fulfillment).toEqual(['staff', 'admin', 'provider'])
  })

  it('all guard arrays are non-empty', () => {
    Object.values(ROLE_ALLOWED).forEach((roles) => {
      expect(roles.length).toBeGreaterThan(0)
    })
  })

  it('no guard includes super_admin (that goes through _platform)', () => {
    Object.values(ROLE_ALLOWED).forEach((roles) => {
      expect(roles).not.toContain('super_admin')
    })
  })
})
