/**
 * Request Context Types - Phase 11 Implementation
 * Typed request context for user and tenant information
 */

/** User roles in the system */
export enum UserRole {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  PROVIDER = "provider",
  STAFF = "staff",
  PATIENT = "patient",
}

/** User information in request context */
export interface UserContext {
  /** User ID (from sub claim) */
  id: string;
  /** User email */
  email: string;
  /** User role */
  role: UserRole;
  /** Display name (if available) */
  name?: string;
  /** Avatar URL (if available) */
  avatar?: string;
}

/** Tenant information in request context */
export interface TenantContext {
  /** Tenant ID */
  id: string;
  /** Tenant slug (for URL routing) */
  slug: string;
  /** Tenant display name */
  name?: string;
}

/** Session information in request context */
export interface SessionContext {
  /** JWT ID for replay detection */
  tokenId?: string;
  /** Token issued at */
  issuedAt: Date;
  /** Token expires at */
  expiresAt: Date;
}

/** Request metadata */
export interface RequestMetadata {
  /** Client IP address */
  ipAddress: string;
  /** User agent string */
  userAgent: string;
  /** Correlation ID for tracing */
  correlationId: string;
}

/** Complete request context */
export interface RequestContext {
  /** Authenticated user */
  user: UserContext;
  /** Current tenant */
  tenant: TenantContext;
  /** Session details */
  session: SessionContext;
  /** Request metadata */
  metadata: RequestMetadata;
}

/** Role hierarchy for permission inheritance */
export const ROLE_HIERARCHY: Record<UserRole, UserRole[]> = {
  [UserRole.SUPER_ADMIN]: [
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.PROVIDER,
    UserRole.STAFF,
    UserRole.PATIENT,
  ],
  [UserRole.ADMIN]: [
    UserRole.ADMIN,
    UserRole.PROVIDER,
    UserRole.STAFF,
    UserRole.PATIENT,
  ],
  [UserRole.PROVIDER]: [UserRole.PROVIDER, UserRole.STAFF, UserRole.PATIENT],
  [UserRole.STAFF]: [UserRole.STAFF, UserRole.PATIENT],
  [UserRole.PATIENT]: [UserRole.PATIENT],
};

/**
 * Check if a user role has permission to access a resource
 * required by the target role
 */
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  const allowedRoles = ROLE_HIERARCHY[userRole];
  return allowedRoles.includes(requiredRole);
}

/**
 * Check if a user role has any of the required roles
 */
export function hasAnyRole(userRole: UserRole, requiredRoles: UserRole[]): boolean {
  return requiredRoles.some((role) => hasRole(userRole, role));
}

/**
 * Parse role string to UserRole enum
 */
export function parseRole(role: string): UserRole {
  const normalizedRole = role.toLowerCase().trim();
  
  switch (normalizedRole) {
    case "super_admin":
    case "superadmin":
      return UserRole.SUPER_ADMIN;
    case "admin":
      return UserRole.ADMIN;
    case "provider":
    case "doctor":
    case "nurse":
      return UserRole.PROVIDER;
    case "staff":
      return UserRole.STAFF;
    case "patient":
      return UserRole.PATIENT;
    default:
      return UserRole.PATIENT;
  }
}
