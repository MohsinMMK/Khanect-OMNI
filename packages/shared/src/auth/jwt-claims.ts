/**
 * Trusted JWT claim helpers shared by the mobile apps.
 *
 * Only server-controlled claims are read:
 *   1. `app_metadata.<claim>` (written by the auth server / service role only)
 *   2. top-level custom claims injected by the access-token hook
 *
 * `user_metadata` is deliberately NEVER consulted: any signed-in user can
 * rewrite it with `supabase.auth.updateUser({ data })`, so it must not drive
 * tenant, patient, staff, or role decisions on the client.
 *
 * These helpers do not verify signatures — they exist for client-side context
 * and UI gating. All enforcement happens server-side (RLS / gateway).
 */

export type JwtPayload = Record<string, unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function base64UrlDecode(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4;
  const padded = padding ? normalized + '='.repeat(4 - padding) : normalized;
  return atob(padded);
}

/**
 * Decode a JWT payload without verifying the signature.
 * Returns `null` for anything that is not a three-part token with a JSON object payload.
 */
export function decodeJwtPayload(token: string): JwtPayload | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const payload: unknown = JSON.parse(base64UrlDecode(parts[1]));
    return isRecord(payload) ? payload : null;
  } catch {
    return null;
  }
}

/**
 * Read a string value from an `app_metadata` object (JWT claim or Supabase `User.app_metadata`).
 */
export function readAppMetadataString(appMetadata: unknown, key: string): string | null {
  if (!isRecord(appMetadata)) return null;
  return asNonEmptyString(appMetadata[key]);
}

/**
 * Read a trusted string claim from an access token.
 * Checks `app_metadata` first, then the top-level claim. Never reads `user_metadata`.
 */
export function readTrustedJwtClaim(token: string, claim: string): string | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  return readAppMetadataString(payload.app_metadata, claim) ?? asNonEmptyString(payload[claim]);
}
