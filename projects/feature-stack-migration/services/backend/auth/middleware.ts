/**
 * Auth Middleware - Phase 11 Implementation
 * Encore.ts backend auth middleware with JWT verification
 */

import { Middleware } from "encore.dev/api";
import { verifyJWT, extractTokenFromHeader } from "./verify";
import { normalizeClaims, RequestContext } from "./claims";
import { AuthError, TokenExpiredError, TokenMalformedError } from "./errors";
import { validateAudience, validateIssuer } from "./security";
import { authConfig } from "./config";
import { APIError, ErrCode } from "encore.dev/api";

/**
 * Auth middleware factory - validates JWT and injects request context
 */
export const authMiddleware: Middleware = async (req, next) => {
  const authHeader = req.headers.get("authorization");
  
  // Extract token from header
  const token = extractTokenFromHeader(authHeader);
  if (!token) {
    throw new APIError(ErrCode.Unauthenticated, "Authentication required");
  }

  try {
    // Verify JWT signature and claims
    const rawClaims = await verifyJWT(token);

    // Validate issuer
    if (!validateIssuer(rawClaims, authConfig.issuer)) {
      throw new APIError(ErrCode.Unauthenticated, "Authentication required");
    }

    // Validate audience
    if (!validateAudience(rawClaims, authConfig.audience)) {
      throw new APIError(ErrCode.Unauthenticated, "Authentication required");
    }

    // Normalize claims into typed context
    const context = normalizeClaims(rawClaims, req);

    // Inject context into request for downstream handlers
    req.context = { ...req.context, auth: context };

    return await next(req);
  } catch (error) {
    // Handle specific auth errors
    if (error instanceof TokenExpiredError) {
      throw new APIError(ErrCode.Unauthenticated, "Token expired", {
        code: "token_expired",
      });
    }
    
    if (error instanceof TokenMalformedError) {
      throw new APIError(ErrCode.Unauthenticated, "Invalid token format");
    }

    if (error instanceof AuthError) {
      throw new APIError(ErrCode.Unauthenticated, "Authentication required");
    }

    // Re-throw API errors
    if (error instanceof APIError) {
      throw error;
    }

    // Generic auth failure - don't leak internal details
    throw new APIError(ErrCode.Unauthenticated, "Authentication required");
  }
};

/**
 * Require authentication wrapper for API handlers
 */
export function requireAuth<T extends (req: any) => Promise<any>>(
  handler: T
): T {
  return (async (req: any) => {
    if (!req.context?.auth) {
      throw new APIError(ErrCode.Unauthenticated, "Authentication required");
    }
    return handler(req);
  }) as T;
}

/**
 * Require specific roles wrapper
 */
export function requireRoles<T extends (req: any) => Promise<any>>(
  allowedRoles: string[]
): (handler: T) => T {
  return (handler: T) => {
    return (async (req: any) => {
      const auth = req.context?.auth as RequestContext | undefined;
      
      if (!auth) {
        throw new APIError(ErrCode.Unauthenticated, "Authentication required");
      }

      if (!allowedRoles.includes(auth.user.role)) {
        throw new APIError(
          ErrCode.PermissionDenied,
          "Insufficient permissions"
        );
      }

      return handler(req);
    }) as T;
  };
}
