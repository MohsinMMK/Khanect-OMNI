/**
 * Stub auth helper for server-side data fetchers.
 *
 * Re-exports getTenantSession from session.ts until a dedicated auth
 * module is implemented for the Encore API client.
 */

export { getTenantSession } from "./session";
