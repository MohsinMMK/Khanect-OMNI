/**
 * Test Token Fixtures - Phase 11 Implementation
 * Mock JWT tokens for testing auth flows
 */

import * as jwt from "jsonwebtoken";

// Test JWT secret (must match config)
const TEST_JWT_SECRET = "test-jwt-secret-for-phase-11-testing-only";

// Test issuer and audience
const TEST_ISSUER = "https://supabase.blr1.khanect.internal";
const TEST_AUDIENCE = "khanect-api";

/**
 * Create a valid test token
 */
export function createValidToken(
  overrides: Partial<jwt.JwtPayload> = {}
): string {
  const payload = {
    sub: "user-123",
    email: "test@khanect.health",
    role: "provider",
    tenant_id: "tenant-456",
    tenant_slug: "acme-hospital",
    iss: TEST_ISSUER,
    aud: TEST_AUDIENCE,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    jti: `jti-${Date.now()}`,
    ...overrides,
  };

  return jwt.sign(payload, TEST_JWT_SECRET, { algorithm: "HS256" });
}

/**
 * Create an expired test token
 */
export function createExpiredToken(): string {
  const payload = {
    sub: "user-123",
    email: "test@khanect.health",
    role: "provider",
    iss: TEST_ISSUER,
    aud: TEST_AUDIENCE,
    iat: Math.floor(Date.now() / 1000) - 7200,
    exp: Math.floor(Date.now() / 1000) - 3600, // Expired 1 hour ago
    jti: `jti-expired-${Date.now()}`,
  };

  return jwt.sign(payload, TEST_JWT_SECRET, { algorithm: "HS256" });
}

/**
 * Create a token with invalid signature
 */
export function createInvalidSignatureToken(): string {
  const payload = {
    sub: "user-123",
    email: "test@khanect.health",
    role: "provider",
    iss: TEST_ISSUER,
    aud: TEST_AUDIENCE,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  // Sign with wrong secret
  return jwt.sign(payload, "wrong-secret", { algorithm: "HS256" });
}

/**
 * Create a token with wrong issuer
 */
export function createWrongIssuerToken(): string {
  return createValidToken({
    iss: "https://wrong-issuer.example.com",
  });
}

/**
 * Create a token with wrong audience
 */
export function createWrongAudienceToken(): string {
  return createValidToken({
    aud: "wrong-audience",
  });
}

/**
 * Create a token with missing required claims
 */
export function createMissingClaimsToken(): string {
  const payload = {
    email: "test@khanect.health",
    role: "provider",
    iss: TEST_ISSUER,
    aud: TEST_AUDIENCE,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  // No 'sub' claim
  return jwt.sign(payload, TEST_JWT_SECRET, { algorithm: "HS256" });
}

/**
 * Create a malformed token
 */
export function createMalformedToken(): string {
  return "not.a.valid.jwt.token";
}

/**
 * Create a token with only header (no payload)
 */
export function createIncompleteToken(): string {
  return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";
}

// Export test environment config
export const testAuthConfig = {
  jwtSecret: TEST_JWT_SECRET,
  issuer: TEST_ISSUER,
  audience: [TEST_AUDIENCE],
  clockSkewSeconds: 300,
  replayProtection: false,
  validation: {
    issuer: true,
    audience: true,
    expiration: true,
    notBefore: true,
  },
};

// Pre-generated test tokens for convenience
export const VALID_TOKEN = createValidToken();
export const EXPIRED_TOKEN = createExpiredToken();
export const INVALID_SIGNATURE_TOKEN = createInvalidSignatureToken();
export const WRONG_ISSUER_TOKEN = createWrongIssuerToken();
export const WRONG_AUDIENCE_TOKEN = createWrongAudienceToken();
export const MISSING_CLAIMS_TOKEN = createMissingClaimsToken();
export const MALFORMED_TOKEN = createMalformedToken();
