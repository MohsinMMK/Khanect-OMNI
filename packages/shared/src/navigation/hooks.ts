/**
 * Typed navigation hook signatures for mobile apps.
 *
 * These are type definitions and helper factories only.
 * Actual hook implementations live in each app because they depend on
 * Expo Router runtime (useRouter, usePathname, etc.) which is app-specific.
 *
 * Apps import these types and the route constants to build their own hooks.
 */

import type { PatientRouteName, StaffRouteName, RouteParams } from './routes.js';
import type { DeepLinkPayload } from './deep-link.js';

// ---------------------------------------------------------------------------
// Typed Router
// ---------------------------------------------------------------------------

/**
 * A typed router interface that wraps Expo Router's `useRouter()`.
 * Each app implements this by combining `useRouter` with route constants.
 */
export interface TypedRouter<TRoute extends string = string> {
  /** Navigate to a route (push onto stack) */
  push(route: TRoute, params?: RouteParams): void;
  /** Replace the current screen */
  replace(route: TRoute, params?: RouteParams): void;
  /** Go back one screen */
  back(): void;
  /** Whether the router can go back */
  canGoBack(): boolean;
}

/**
 * Factory: creates a typed router wrapper.
 *
 * @param router - The raw Expo Router instance from `useRouter()`
 * @param getRoute - A function that converts a route name + params into a path string
 * @returns A `TypedRouter` instance
 *
 * @example
 * // In patient app:
 * const router = useRouter();
 * const typedRouter = createTypedRouter(router, getPatientRoute);
 * typedRouter.push('appointments/[id]', { id: 'abc' });
 */
export function createTypedRouter<TRoute extends string>(
  router: {
    push(href: string): void;
    replace(href: string): void;
    back(): void;
    canGoBack(): boolean;
  },
  getRoute: (route: TRoute, params?: RouteParams) => string
): TypedRouter<TRoute> {
  return {
    push(route: TRoute, params?: RouteParams) {
      router.push(getRoute(route, params));
    },
    replace(route: TRoute, params?: RouteParams) {
      router.replace(getRoute(route, params));
    },
    back() {
      router.back();
    },
    canGoBack() {
      return router.canGoBack();
    },
  };
}

// ---------------------------------------------------------------------------
// Deep Link Hook Types
// ---------------------------------------------------------------------------

/**
 * Return value for the `useDeepLink` hook.
 * Apps implement the actual hook by wiring Expo Linking listeners.
 */
export interface DeepLinkHookResult {
  /** The most recently received deep link payload, or null */
  lastDeepLink: DeepLinkPayload | null;
  /** Whether a deep link is currently being processed */
  isProcessing: boolean;
}

// ---------------------------------------------------------------------------
// Re-exports for convenience
// ---------------------------------------------------------------------------

export type { PatientRouteName, StaffRouteName, RouteParams } from './routes.js';
export type { DeepLinkPayload } from './deep-link.js';
