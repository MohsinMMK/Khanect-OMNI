/**
 * JWT Claims Normalization - Phase 11 Implementation
 * Parse and normalize JWT claims into typed request context
 */

import { RawJWTClaims } from "./verify";
import {
  RequestContext,
  UserContext,
  TenantContext,
  SessionContext,
  RequestMetadata,
  UserRole,
  parseRole,
} from "./context";
import { MissingClaimsError, InvalidRoleError } from "./errors";
import { generateCorrelationId } from "./utils";

/**
 * Required claims that must be present in the JWT
 */
const REQUIRED_CLAIMS = ["sub"];

/**
 * Validate that required claims are present
 */
function validateRequiredClaims(claims: RawJWTClaims): void {
  const missing = REQUIRED_CLAIMS.filter((claim) => !(claim in claims));
  
  if (missing.length > 0) {
    throw new MissingClaimsError(missing);
  }
}

/**
 * Extract user context from JWT claims
 */
function extractUserContext(claims: RawJWTClaims): UserContext {
  const role = claims.role ? parseRole(claims.role) : UserRole.PATIENT;

  return {
    id: claims.sub,
    email: claims.email || "",
    role,
    name: claims.name,
    avatar: claims.avatar,
  };
}

/**
 * Extract tenant context from JWT claims
 */
function extractTenantContext(claims: RawJWTClaims): TenantContext {
  // Default tenant for single-tenant scenarios or when not specified
  if (!claims.tenant_id) {
    return {
      id: "default",
      slug: "default",
      name: "Default Tenant",
    };
  }

  return {
    id: claims.tenant_id,
    slug: claims.tenant_slug || claims.tenant_id,
    name: claims.tenant_name,
  };
}

/**
 * Extract session context from JWT claims
 */
function extractSessionContext(claims: RawJWTClaims): SessionContext {
  const now = Math.floor(Date.now() / 1000);
  
  return {
    tokenId: claims.jti,
    issuedAt: new Date((claims.iat || now) * 1000),
    expiresAt: new Date((claims.exp || now + 3600) * 1000),
  };
}

/**
 * Extract request metadata from incoming request
 */
function extractRequestMetadata(req: any): RequestMetadata {
  const headers = req.headers;
  
  // Extract correlation ID from header or generate new
  const correlationId =
    headers.get("x-correlation-id") ||
    headers.get("x-request-id") ||
    generateCorrelationId();

  return {
    ipAddress: req.remoteAddr || "unknown",
    userAgent: headers.get("user-agent") || "unknown",
    correlationId,
  };
}

/**
 * Normalize raw JWT claims into typed RequestContext
 */
export function normalizeClaims(
  claims: RawJWTClaims,
  req: any
): RequestContext {
  // Validate required claims
  validateRequiredClaims(claims);

  // Extract context components
  const user = extractUserContext(claims);
  const tenant = extractTenantContext(claims);
  const session = extractSessionContext(claims);
  const metadata = extractRequestMetadata(req);

  return {
    user,
    tenant,
    session,
    metadata,
  };
}

/**
 * Re-export types for convenience
 */
export { RequestContext, UserContext, TenantContext, SessionContext, UserRole };
