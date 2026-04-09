/**
 * Server function middleware exports for web-vite.
 *
 * Usage:
 *   import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from "./middleware";
 *
 *   createServerFn({ method: "GET" })
 *     .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
 *     .handler(...);
 */

export { jwtInterceptorMiddleware } from "./jwt-interceptor";
export {
  tenantFunctionMiddleware,
  type TenantFunctionContext,
} from "./tenant-context";
export {
  createAuthorizationMiddleware,
  authorizationCheckMiddleware,
  type AuthorizationMiddlewareContext,
} from "./authorization";
export { auditMutationMiddleware, type AuditLogEntry, type AuditEventType } from "./audit";
