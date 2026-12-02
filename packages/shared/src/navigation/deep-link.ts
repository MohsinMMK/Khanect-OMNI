/**
 * Deep link parser for the `khanect://` URL scheme.
 *
 * Pattern: `khanect://{app}/{route}[/{id}]`
 * Where `app` is `patient` or `staff`.
 *
 * Security posture (deep links are attacker-controlled input — any app or web
 * page can open them):
 *   - only routes in the per-app allowlist (`PATIENT_ROUTES` / `STAFF_ROUTES`)
 *     resolve; unknown segments are rejected instead of being passed to the router;
 *   - `[id]` params must be UUIDs;
 *   - malformed percent-encoding is reported as a failure, never thrown.
 *
 * Uses Valibot for runtime validation of the parsed payload.
 */

import * as v from 'valibot';
import {
  getPatientRoute,
  getStaffRoute,
  isValidPatientRoute,
  isValidStaffRoute,
  type PatientRouteName,
  type StaffRouteName,
} from './routes.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** The deep link scheme used across both mobile apps. */
export const DEEP_LINK_SCHEME = 'khanect://';

/** Path every app falls back to when a link addressed to it cannot be resolved. */
export const DEEP_LINK_FALLBACK_PATH = '/';

// ---------------------------------------------------------------------------
// Valibot Schemas
// ---------------------------------------------------------------------------

export const AppIdentifierSchema = v.picklist(['patient', 'staff']);
export type AppIdentifier = v.InferOutput<typeof AppIdentifierSchema>;

/** Dynamic `[id]` route params must be UUIDs (all entity ids are UUIDs server-side). */
export const DeepLinkIdSchema = v.pipe(v.string(), v.uuid());

export const DeepLinkPayloadSchema = v.object({
  app: AppIdentifierSchema,
  route: v.string(),
  params: v.record(v.string(), v.string()),
});

export type DeepLinkPayload = v.InferOutput<typeof DeepLinkPayloadSchema>;

// ---------------------------------------------------------------------------
// Result type
// ---------------------------------------------------------------------------

/**
 * - `invalid_url`   — not a `khanect://{app}` URL at all
 * - `unknown_app`   — `khanect://` URL whose first segment is not an app (e.g. auth callbacks)
 * - `unknown_route` — addressed to an app, but the route is not in its allowlist
 * - `invalid_param` — allowlisted route, but the id is malformed (bad encoding / not a UUID)
 */
export type DeepLinkErrorCode = 'invalid_url' | 'unknown_app' | 'unknown_route' | 'invalid_param';

export type DeepLinkResult =
  | { success: true; data: DeepLinkPayload }
  | {
      success: false;
      error: string;
      code: DeepLinkErrorCode;
      /** The app the link was addressed to, when that much could be parsed. */
      app?: AppIdentifier;
    };

// ---------------------------------------------------------------------------
// Per-app allowlists
// ---------------------------------------------------------------------------

const ROUTE_ALLOWLIST: Record<AppIdentifier, (route: string) => boolean> = {
  patient: isValidPatientRoute,
  staff: isValidStaffRoute,
};

const ID_ROUTE_SUFFIX = '/[id]';

// ---------------------------------------------------------------------------
// Parser
// ---------------------------------------------------------------------------

/**
 * Parse a `khanect://` deep link URL into a validated payload.
 *
 * @param url - The full deep link URL string
 * @returns A discriminated result: `{ success: true, data }` or `{ success: false, error, code }`
 *
 * @example
 * parseDeepLink('khanect://patient/appointments/0b6f3c1e-1d2a-4c55-9e7a-2f1b8c9d0e11')
 * // { success: true, data: { app: 'patient', route: 'appointments/[id]', params: { id: '0b6f…' } } }
 */
export function parseDeepLink(url: string): DeepLinkResult {
  if (!url || typeof url !== 'string') {
    return failure('invalid_url', 'URL is empty or not a string');
  }

  if (!url.startsWith(DEEP_LINK_SCHEME)) {
    return failure('invalid_url', `URL does not start with ${DEEP_LINK_SCHEME}`);
  }

  // Strip scheme, query string and fragment
  const withoutScheme = url.slice(DEEP_LINK_SCHEME.length);
  const [pathPart = ''] = withoutScheme.split(/[?#]/);

  // Split path into segments, filtering empty strings from trailing slashes
  const segments = pathPart.split('/').filter((s) => s.length > 0);
  const [appRaw, ...routeSegments] = segments;

  if (!appRaw) {
    return failure('invalid_url', 'Missing app identifier in URL');
  }

  const appResult = v.safeParse(AppIdentifierSchema, appRaw);
  if (!appResult.success) {
    return failure('unknown_app', `Unknown app identifier: "${appRaw}". Expected "patient" or "staff".`);
  }
  const app = appResult.output;
  const isAllowed = ROUTE_ALLOWLIST[app];

  // No route segments after app — means home/index
  if (routeSegments.length === 0) {
    return buildSuccess(app, 'index', {});
  }

  if (routeSegments.length === 1) {
    const route = routeSegments[0]!;
    if (route.includes('[') || !isAllowed(route)) {
      return failure('unknown_route', `Unknown ${app} route: "${route}"`, app);
    }
    return buildSuccess(app, route, {});
  }

  if (routeSegments.length === 2) {
    const route = `${routeSegments[0]!}${ID_ROUTE_SUFFIX}`;
    if (!isAllowed(route)) {
      return failure('unknown_route', `Unknown ${app} route: "${route}"`, app);
    }

    const id = safeDecodeURIComponent(routeSegments[1]!);
    if (id === null) {
      return failure('invalid_param', 'Route id is not valid percent-encoding', app);
    }
    if (!v.safeParse(DeepLinkIdSchema, id).success) {
      return failure('invalid_param', 'Route id must be a UUID', app);
    }

    return buildSuccess(app, route, { id });
  }

  return failure('unknown_route', `Too many path segments for ${app} deep link`, app);
}

/**
 * Resolve a deep link into a navigable path for one app.
 *
 * @returns
 * - the validated path when the link targets an allowlisted route of `app`;
 * - `DEEP_LINK_FALLBACK_PATH` (home) when the link is addressed to `app` but is
 *   malformed, unknown, or carries an invalid id;
 * - `null` when the link is not for this app (other scheme, other app, or
 *   non-app `khanect://` URLs such as auth callbacks) — callers should ignore it.
 */
export function resolveDeepLinkPath(url: string, app: AppIdentifier): string | null {
  const result = parseDeepLink(url);

  if (!result.success) {
    return result.app === app ? DEEP_LINK_FALLBACK_PATH : null;
  }

  if (result.data.app !== app) {
    return null;
  }

  try {
    return app === 'patient'
      ? getPatientRoute(result.data.route as PatientRouteName, result.data.params)
      : getStaffRoute(result.data.route as StaffRouteName, result.data.params);
  } catch {
    return DEEP_LINK_FALLBACK_PATH;
  }
}

// ---------------------------------------------------------------------------
// Internal
// ---------------------------------------------------------------------------

function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function failure(code: DeepLinkErrorCode, error: string, app?: AppIdentifier): DeepLinkResult {
  return app === undefined ? { success: false, error, code } : { success: false, error, code, app };
}

function buildSuccess(
  app: AppIdentifier,
  route: string,
  params: Record<string, string>
): DeepLinkResult {
  const payload: DeepLinkPayload = { app, route, params };

  // Final Valibot validation of the assembled payload
  const result = v.safeParse(DeepLinkPayloadSchema, payload);
  if (!result.success) {
    return failure('invalid_url', 'Deep link payload validation failed', app);
  }

  return { success: true, data: result.output };
}
