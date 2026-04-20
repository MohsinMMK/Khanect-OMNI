/**
 * Stub session helper for server-side data fetchers.
 *
 * TODO: Replace with real session resolution once the auth layer is fully
 * wired into the Encore API client. This stub unblocks the build for
 * Phase 08-10 network/referral/analytics/lab data wrappers.
 */

export interface TenantSessionStub {
  token?: string;
  tenantId?: string;
}

export function getTenantSession(): TenantSessionStub | null {
  // Stub: returns empty session. Real implementation should read
  // from TanStack Start app session or request cookies.
  return null;
}
