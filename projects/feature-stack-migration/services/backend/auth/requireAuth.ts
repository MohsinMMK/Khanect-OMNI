/**
 * Require Auth Decorators - Phase 11 Implementation
 * Helper functions for requiring authentication on API endpoints
 */

import { api, APIError, ErrCode } from "encore.dev/api";
import { authMiddleware, requireAuth, requireRoles } from "./middleware";
import { UserRole } from "./context";

/**
 * Options for auth-protected API endpoints
 */
export interface AuthAPIOptions {
  /** HTTP method */
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** API path */
  path: string;
  /** Required roles (if any) */
  roles?: UserRole[];
  /** Additional expose options */
  expose?: boolean;
}

/**
 * Create an auth-protected API endpoint
 * 
 * Usage:
 * ```typescript
 * export const getPatient = authAPI(
 *   { method: "GET", path: "/api/v1/patients/:id", roles: [UserRole.PROVIDER] },
 *   async (req: { id: string }, ctx: AuthContext): Promise<Patient> => {
 *     // Handler implementation
 *   }
 * );
 * ```
 */
export function authAPI<TParams, TResponse>(
  options: AuthAPIOptions,
  handler: (params: TParams, auth: any) => Promise<TResponse>
) {
  return api(
    {
      method: options.method,
      path: options.path,
      expose: options.expose ?? true,
      middlewares: [authMiddleware],
    },
    async (req: TParams & { context?: { auth?: any } }): Promise<TResponse> => {
      const auth = req.context?.auth;

      if (!auth) {
        throw new APIError(ErrCode.Unauthenticated, "Authentication required");
      }

      // Check role requirements
      if (options.roles && options.roles.length > 0) {
        const userRole = auth.user.role as UserRole;
        const hasRole = options.roles.includes(userRole);
        
        if (!hasRole) {
          throw new APIError(
            ErrCode.PermissionDenied,
            "Insufficient permissions"
          );
        }
      }

      // Call handler with auth context
      return handler(req, auth);
    }
  );
}

/**
 * Public API endpoint (no auth required)
 */
export function publicAPI<TParams, TResponse>(
  method: AuthAPIOptions["method"],
  path: string,
  handler: (params: TParams) => Promise<TResponse>
) {
  return api(
    { method, path, expose: true },
    handler
  );
}

// Re-export for convenience
export { requireAuth, requireRoles, UserRole };
