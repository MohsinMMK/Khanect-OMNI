/**
 * JWT Payload Decoding (no signature verification)
 *
 * Extracts claims from JWT payload for client-side UI gating.
 * These are convenience helpers — all security enforcement happens server-side.
 */

function base64UrlDecode(str: string): string {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4;
  const padded = padding ? normalized + '='.repeat(4 - padding) : normalized;
  return atob(padded);
}

/**
 * Decode JWT payload and extract role claim.
 * Searches user_metadata, then app_metadata, then top-level claim.
 */
export function decodeJwtRole(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    const role =
      payload?.user_metadata?.role ||
      payload?.app_metadata?.role ||
      payload?.role ||
      null;
    return typeof role === 'string' ? role.toLowerCase() : null;
  } catch {
    return null;
  }
}

/**
 * Decode JWT payload and extract staff_id claim.
 * Searches user_metadata, then app_metadata, then falls back to sub (user_id).
 */
export function decodeJwtStaffId(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    const staffId =
      payload?.user_metadata?.staff_id ||
      payload?.app_metadata?.staff_id ||
      payload?.staff_id ||
      null;
    return typeof staffId === 'string' ? staffId : null;
  } catch {
    return null;
  }
}

/**
 * Decode JWT payload and extract tenant_id claim.
 * Searches user_metadata, then app_metadata, then top-level claim.
 */
export function decodeJwtTenantId(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    const tenantId =
      payload?.user_metadata?.tenant_id ||
      payload?.app_metadata?.tenant_id ||
      payload?.tenant_id ||
      null;
    return typeof tenantId === 'string' ? tenantId : null;
  } catch {
    return null;
  }
}
