/**
 * Auth Error Types - Phase 11 Implementation
 * Specialized error types for authentication failures
 */

/**
 * Base auth error class
 */
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

/**
 * Token is missing from request
 */
export class TokenMissingError extends AuthError {
  constructor() {
    super("Authentication token required");
    this.name = "TokenMissingError";
  }
}

/**
 * Token format is invalid
 */
export class TokenMalformedError extends AuthError {
  constructor(details?: string) {
    super(`Invalid token format${details ? `: ${details}` : ""}`);
    this.name = "TokenMalformedError";
  }
}

/**
 * Token has expired
 */
export class TokenExpiredError extends AuthError {
  public expiredAt: Date;

  constructor(expiredAt: Date) {
    super("Token has expired");
    this.name = "TokenExpiredError";
    this.expiredAt = expiredAt;
  }
}

/**
 * Token signature is invalid
 */
export class TokenInvalidSignatureError extends AuthError {
  constructor() {
    super("Invalid token signature");
    this.name = "TokenInvalidSignatureError";
  }
}

/**
 * Token issuer is invalid
 */
export class TokenInvalidIssuerError extends AuthError {
  public expected: string;
  public received: string;

  constructor(expected: string, received: string) {
    super("Invalid token issuer");
    this.name = "TokenInvalidIssuerError";
    this.expected = expected;
    this.received = received;
  }
}

/**
 * Token audience is invalid
 */
export class TokenInvalidAudienceError extends AuthError {
  public expected: string[];
  public received: string | string[];

  constructor(expected: string[], received: string | string[]) {
    super("Invalid token audience");
    this.name = "TokenInvalidAudienceError";
    this.expected = expected;
    this.received = received;
  }
}

/**
 * Token has been replayed (reuse detected)
 */
export class TokenReplayError extends AuthError {
  public jti: string;

  constructor(jti: string) {
    super("Token has already been used");
    this.name = "TokenReplayError";
    this.jti = jti;
  }
}

/**
 * Required claims are missing
 */
export class MissingClaimsError extends AuthError {
  public missingClaims: string[];

  constructor(missingClaims: string[]) {
    super(`Missing required claims: ${missingClaims.join(", ")}`);
    this.name = "MissingClaimsError";
    this.missingClaims = missingClaims;
  }
}

/**
 * User role is invalid or missing
 */
export class InvalidRoleError extends AuthError {
  public role: string;

  constructor(role: string) {
    super(`Invalid role: ${role}`);
    this.name = "InvalidRoleError";
    this.role = role;
  }
}
