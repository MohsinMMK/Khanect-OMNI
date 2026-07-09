/**
 * Route-level authorization guards for beforeLoad hooks.
 *
 * These are lightweight checks for UI navigation decisions.
 * Full enforcement still happens in server functions.
 *
 * Identity (userId/tenantId) is always derived server-side from the JWT via
 * middleware — never from client-supplied input.
 */

import { createServerFn } from "@tanstack/react-start";
import { redirect } from "@tanstack/react-router";
import { checkAuthorization } from "./check";
import type { AuthorizationAction, AuthorizationResource } from "./types";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  type TenantFunctionContext,
} from "../server-fns/middleware";

interface RouteAuthorizationInput {
  action: AuthorizationAction;
  resource: AuthorizationResource;
  patientId?: string;
  appointmentId?: string;
  isPatientSelf?: boolean;
}

/**
 * Options for route-level authorization helpers.
 * userId/tenantId are intentionally omitted — they come from the authenticated
 * server context, not the client.
 */
export type RouteAuthorizationOptions = RouteAuthorizationInput;

const checkRouteAuthorizationServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((data: RouteAuthorizationInput) => data)
  .handler(async ({ data, context }) => {
    const ctx = context as unknown as TenantFunctionContext;

    let resource = data.resource;
    // Tenant-scoped resources must use the authenticated tenant; never trust
    // a client-supplied tenant id (empty or mismatched).
    if (
      resource.type === "tenant" &&
      (!resource.id || resource.id !== ctx.tenantId)
    ) {
      resource = { ...resource, id: ctx.tenantId };
    }

    return checkAuthorization({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      action: data.action,
      resource,
      patientId: data.patientId,
      appointmentId: data.appointmentId,
      isPatientSelf: data.isPatientSelf,
    });
  });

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
