/**
 * Deep link parser for the `khanect://` URL scheme.
 *
 * Pattern: `khanect://{app}/{route}/{params}`
 * Where `app` is `patient` or `staff`.
 *
 * Uses Valibot for runtime validation of the parsed payload.
 */

import * as v from 'valibot';
import { PATIENT_ROUTES, STAFF_ROUTES } from './routes.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** The deep link scheme used across both mobile apps. */
export const DEEP_LINK_SCHEME = 'khanect://';

// ---------------------------------------------------------------------------
// Valibot Schemas
// ---------------------------------------------------------------------------

export const AppIdentifierSchema = v.picklist(['patient', 'staff']);
export type AppIdentifier = v.InferOutput<typeof AppIdentifierSchema>;

export const DeepLinkPayloadSchema = v.object({
  app: AppIdentifierSchema,
  route: v.string(),
  params: v.record(v.string(), v.string()),
});

export type DeepLinkPayload = v.InferOutput<typeof DeepLinkPayloadSchema>;

// ---------------------------------------------------------------------------
// Result type
// ---------------------------------------------------------------------------

export type DeepLinkResult =
  | { success: true; data: DeepLinkPayload }
  | { success: false; error: string };

// ---------------------------------------------------------------------------
// Route resolution maps
// ---------------------------------------------------------------------------

/**
 * Maps a path segment (the first part after the app identifier) to a route
 * name + whether the next segment is a dynamic param named `id`.
 */
interface RouteMapping {
  route: string;
  hasIdParam: boolean;
}

function buildRouteMappings(
  routes: Record<string, string>
): Map<string, RouteMapping> {
  const map = new Map<string, RouteMapping>();

  for (const route of Object.values(routes)) {
    if (route === 'index') {
      // Root is handled separately
      continue;
    }

    const segments = route.split('/');
    const base = segments[0]!;
    const hasIdParam = segments.length > 1 && segments[1] === '[id]';

    // Only store the mapping once per base segment
    if (!map.has(base)) {
      map.set(base, { route: hasIdParam ? route : base, hasIdParam });
    } else if (hasIdParam) {
      // Prefer the detail route so we can match both base and detail
      map.set(base, { route, hasIdParam: true });
    }
  }

  return map;
}

const PATIENT_ROUTE_MAP = buildRouteMappings(PATIENT_ROUTES);
const STAFF_ROUTE_MAP = buildRouteMappings(STAFF_ROUTES);

// ---------------------------------------------------------------------------
// Parser
// ---------------------------------------------------------------------------

/**
 * Parse a `khanect://` deep link URL into a validated payload.
 *
 * @param url - The full deep link URL string
 * @returns A discriminated result: `{ success: true, data }` or `{ success: false, error }`
 *
 * @example
 * parseDeepLink('khanect://patient/appointments/abc-123')
 * // { success: true, data: { app: 'patient', route: 'appointments/[id]', params: { id: 'abc-123' } } }
 */
export function parseDeepLink(url: string): DeepLinkResult {
  if (!url || typeof url !== 'string') {
    return { success: false, error: 'URL is empty or not a string' };
  }

  if (!url.startsWith(DEEP_LINK_SCHEME)) {
    return {
      success: false,
      error: `URL does not start with ${DEEP_LINK_SCHEME}`,
    };
  }

  // Strip scheme and any query string
  const withoutScheme = url.slice(DEEP_LINK_SCHEME.length);
  const [pathPart] = withoutScheme.split('?');
  if (!pathPart) {
    return { success: false, error: 'Missing app identifier in URL' };
  }

  // Split path into segments, filtering empty strings from trailing slashes
  const segments = pathPart.split('/').filter((s) => s.length > 0);

  if (segments.length === 0) {
    return { success: false, error: 'Missing app identifier in URL' };
  }

  // Validate app identifier
  const appRaw = segments[0]!;
  const appResult = v.safeParse(AppIdentifierSchema, appRaw);
  if (!appResult.success) {
    return {
      success: false,
      error: `Unknown app identifier: "${appRaw}". Expected "patient" or "staff".`,
    };
  }
  const app = appResult.output;

  // Resolve route
  const routeMap =
    app === 'patient' ? PATIENT_ROUTE_MAP : STAFF_ROUTE_MAP;

  // No route segments after app — means home/index
  if (segments.length === 1) {
    return buildSuccess(app, 'index', {});
  }

  const baseSegment = segments[1]!;
  const mapping = routeMap.get(baseSegment);

  if (!mapping) {
    // Unknown route segment, but still structurally valid — return as-is
    // so the app can handle its own fallback (toast + redirect to home)
    return buildSuccess(app, baseSegment, {});
  }

  // If there's a third segment and the route supports [id], extract it
  if (segments.length >= 3 && mapping.hasIdParam) {
    const idValue = decodeURIComponent(segments[2]!);
    return buildSuccess(app, mapping.route, { id: idValue });
  }

  // Base route without params
  return buildSuccess(app, baseSegment, {});
}

// ---------------------------------------------------------------------------
// Internal
// ---------------------------------------------------------------------------

function buildSuccess(
  app: AppIdentifier,
  route: string,
  params: Record<string, string>
): DeepLinkResult {
  const payload: DeepLinkPayload = { app, route, params };

  // Final Valibot validation of the assembled payload
  const result = v.safeParse(DeepLinkPayloadSchema, payload);
  if (!result.success) {
    return {
      success: false,
      error: 'Deep link payload validation failed',
    };
  }

  return { success: true, data: result.output };
}
