/**
 * Route-level authorization guards for beforeLoad hooks.
 *
 * These are lightweight checks for UI navigation decisions.
 * Full enforcement still happens in server functions.
 */

import { createServerFn } from "@tanstack/react-start";
import { redirect } from "@tanstack/react-router";
import { checkAuthorization } from "./check";
import type { AuthorizationAction, AuthorizationResource } from "./types";

interface RouteAuthorizationOptions {
  userId: string;
  tenantId: string;
  action: AuthorizationAction;
  resource: AuthorizationResource;
  patientId?: string;
  appointmentId?: string;
  isPatientSelf?: boolean;
}

const checkRouteAuthorizationServerFn = createServerFn({ method: "POST" })
  .inputValidator((data: RouteAuthorizationOptions) => data)
  .handler(async ({ data }) => checkAuthorization(data));

/**
 * Check authorization in route beforeLoad.
 *
 * Throws redirect to /unauthorized if not authorized.
 * Use for UI-level access control (hiding routes, navigation guards).
 */
export async function requireAuthorization(options: RouteAuthorizationOptions): Promise<void> {
  const decision = await checkRouteAuthorizationServerFn({ data: options });

  if (!decision.allowed) {
    throw redirect({
      to: "/unauthorized",
      search: {
        reason: "authorization_denied",
        action: options.action,
      },
    } as unknown as Parameters<typeof redirect>[0]);
  }
}

/**
 * Check authorization without throwing.
 *
 * Returns boolean for conditional UI rendering.
 */
export async function checkRouteAuthorization(options: RouteAuthorizationOptions): Promise<boolean> {
  const decision = await checkRouteAuthorizationServerFn({ data: options });
  return decision.allowed;
}
