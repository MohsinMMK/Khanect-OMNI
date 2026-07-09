/**
 * Authorization middleware for TanStack Start server functions.
 *
 * Composes with tenantFunctionMiddleware to provide ReBAC checks.
 *
 * Usage:
 * ```
 * createServerFn({ method: 'GET' })
 *   .middleware([tenantFunctionMiddleware, authorizationMiddleware])
 *   .handler(async ({ context }) => {
 *     // context.authorizationDecision contains the check result
 *   })
 * ```
 */

import { createMiddleware } from "@tanstack/react-start";
import { redirect } from "@tanstack/react-router";
import { checkAuthorization } from "../../auth/check";
import type { AuthorizationAction, AuthorizationResource } from "../../auth/types";
import type { TenantFunctionContext } from "./tenant-context";

// Extended context type
export interface AuthorizationMiddlewareContext {
  authorizationDecision: {
    allowed: boolean;
    source: "openfga" | "fallback" | "cache" | "circuit_breaker";
    reason?: string;
  };
}

interface AuthorizationMiddlewareOptions {
  action: AuthorizationAction;
  /**
   * Function to determine the resource from tenant context.
   * For resource-specific checks (like patient.read with patient ID),
   * use the handler to do additional checks after middleware passes.
   */
  getResource: (ctx: TenantFunctionContext) => AuthorizationResource;
  patientId?: string;
  appointmentId?: string;
  isPatientSelf?: boolean;
  isAssignedProvider?: boolean;
  /**
   * If true, throws redirect to /unauthorized instead of returning decision.
   * Use for strict enforcement where unauthorized users shouldn't proceed.
   * Note: enforce-mode denials always fail closed regardless of this flag.
   */
  strict?: boolean;
}

/**
 * Create authorization middleware with specific action and resource.
 *
 * This is a factory function - call it to create middleware for a specific
 * authorization scenario:
 *
 * ```
 * // For tenant-level checks (list patients)
 * .middleware([
 *   tenantFunctionMiddleware,
 *   createAuthorizationMiddleware({
 *     action: 'patient.read',
 *     getResource: () => ({ type: 'tenant', id: '' })
 *   })
 * ])
 *
 * // For resource-specific checks, validate in handler after middleware
 * .handler(async ({ context, data }) => {
 *   // data contains the validated input
 *   // Do resource-specific authorization here
 * })
 * ```
 *
 * Mode selection uses getEffectiveMode() + canary tenants inside checkAuthorization
 * (no Referer-based route mode — that was spoofable and could force enforce incorrectly).
 */
export function createAuthorizationMiddleware(options: AuthorizationMiddlewareOptions) {
  return createMiddleware({ type: "function" }).server(async ({ next, context }) => {
    const tenantCtx = context as unknown as TenantFunctionContext;

    const resource = options.getResource(tenantCtx);

    // Do not pass mode — let checkAuthorization apply getEffectiveMode + canary tenants
    const decision = await checkAuthorization({
      userId: tenantCtx.userId,
      tenantId: tenantCtx.tenantId,
      action: options.action,
      resource,
      patientId: options.patientId,
      appointmentId: options.appointmentId,
      isPatientSelf: options.isPatientSelf,
      isAssignedProvider: options.isAssignedProvider,
    });

    // Fail closed in enforce mode regardless of options.strict
    if (decision.mode === "enforce" && !decision.allowed) {
      throw redirect({
        to: "/unauthorized",
        search: { reason: "authorization_denied" },
      } as unknown as Parameters<typeof redirect>[0]);
    }

    // Explicit strict: also deny when not allowed (e.g. intentional strict under shadow)
    if (options.strict && !decision.allowed) {
      throw redirect({
        to: "/unauthorized",
        search: { reason: "authorization_denied" },
      } as unknown as Parameters<typeof redirect>[0]);
    }

    return next({
      context: {
        authorizationDecision: {
          allowed: decision.allowed,
          source: decision.source,
          reason: decision.reason,
        },
      } as AuthorizationMiddlewareContext,
    });
  });
}

/**
 * Flexible authorization middleware that checks authorization but doesn't enforce.
 *
 * Use this when you need to check authorization but handle the denial
 * differently (e.g., return partial data, show upgrade UI, etc.)
 */
export const authorizationCheckMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  // This is a placeholder - in practice you'd need to know what to check
  // Most use cases should use createAuthorizationMiddleware()
  return next({
    context: {
      authorizationDecision: { allowed: true, source: "fallback" as const },
    } as AuthorizationMiddlewareContext,
  });
});
