/**
 * Session helper — client-safe re-export.
 *
 * The real implementation lives in session.server.ts (server-only).
 * This file exports the type for convenience and a client-safe no-op.
 */

import type { TenantSession } from "./session.server";
export type { TenantSession };

/**
 * Client-safe stub — returns null immediately.
 * The server implementation is in session.server.ts.
 */
export async function getTenantSession(): Promise<TenantSession | null> {
  return null;
}
