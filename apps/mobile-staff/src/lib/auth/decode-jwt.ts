/**
 * JWT Payload Decoding (no signature verification)
 *
 * Extracts claims from JWT payload for client-side UI gating.
 * These are convenience helpers — all security enforcement happens server-side.
 *
 * Claims are read from `app_metadata` / top-level custom claims only (see
 * `@khanect/shared/auth`). `user_metadata` is user-editable and is never used:
 * otherwise any staff member could grant themselves `super_admin` UI or
 * another tenant's context via `supabase.auth.updateUser()`.
 */

import { readTrustedJwtClaim } from '@khanect/shared/auth';

/**
 * Extract the staff role claim (lower-cased).
 */
export function decodeJwtRole(token: string): string | null {
  return readTrustedJwtClaim(token, 'role')?.toLowerCase() ?? null;
}

/**
 * Extract the staff_id claim.
 */
export function decodeJwtStaffId(token: string): string | null {
  return readTrustedJwtClaim(token, 'staff_id');
}

/**
 * Extract the tenant_id claim.
 */
export function decodeJwtTenantId(token: string): string | null {
  return readTrustedJwtClaim(token, 'tenant_id');
}
