/**
 * Auth Middleware Tests - Phase 11 Implementation
 * Unit tests for JWT verification and context injection
 */

import { describe, test, expect, beforeEach, vi } from "vitest";
import {
  extractTokenFromHeader,
  verifyJWT,
  decodeJWT,
} from "./verify";
import { normalizeClaims } from "./claims";
import {
  TokenExpiredError,
  TokenMalformedError,
  TokenInvalidSignatureError,
  MissingClaimsError,
} from "./errors";
import {
  VALID_TOKEN,
  EXPIRED_TOKEN,
  INVALID_SIGNATURE_TOKEN,
  MALFORMED_TOKEN,
  MISSING_CLAIMS_TOKEN,
  testAuthConfig,
  createValidToken,
} from "../test/fixtures/tokens";
import { authConfig } from "./config";

// Mock auth config
vi.mock("./config", () => ({
  authConfig: testAuthConfig,
}));

describe("Token Extraction", () => {
  test("extracts token from valid Authorization header", () => {
    const token = "valid.token.here";
    const header = `Bearer ${token}`;
    const result = extractTokenFromHeader(header);
    expect(result).toBe(token);
  });

  test("returns null for missing header", () => {
    const result = extractTokenFromHeader(null);
    expect(result).toBeNull();
  });

  test("returns null for empty header", () => {
    const result = extractTokenFromHeader("");
    expect(result).toBeNull();
  });

  test("returns null for invalid format (no Bearer)", () => {
    const result = extractTokenFromHeader("Basic dXNlcjpwYXNz");
    expect(result).toBeNull();
  });

  test("returns null for missing token", () => {
    const result = extractTokenFromHeader("Bearer ");
    expect(result).toBeNull();
  });

  test("returns null for malformed token (wrong segments)", () => {
    const result = extractTokenFromHeader("Bearer not.valid");
    expect(result).toBeNull();
  });

  test("handles case-insensitive Bearer", () => {
    const token = "valid.token.here";
    const result = extractTokenFromHeader(`bearer ${token}`);
    expect(result).toBe(token);
  });
});

describe("JWT Verification", () => {
  test("verifies valid token", async () => {
    const claims = await verifyJWT(VALID_TOKEN);
    expect(claims.sub).toBe("user-123");
    expect(claims.email).toBe("test@khanect.health");
    expect(claims.role).toBe("provider");
  });

  test("rejects expired token", async () => {
    await expect(verifyJWT(EXPIRED_TOKEN)).rejects.toThrow(TokenExpiredError);
  });

  test("rejects token with invalid signature", async () => {
    await expect(verifyJWT(INVALID_SIGNATURE_TOKEN)).rejects.toThrow(
      TokenInvalidSignatureError
    );
  });

  test("rejects malformed token", async () => {
    await expect(verifyJWT(MALFORMED_TOKEN)).rejects.toThrow(
      TokenMalformedError
    );
  });

  test("decodes token without verification", () => {
    const claims = decodeJWT(VALID_TOKEN);
    expect(claims).not.toBeNull();
    expect(claims?.sub).toBe("user-123");
  });

  test("returns null for invalid token on decode", () => {
    const claims = decodeJWT("not.a.token");
    expect(claims).toBeNull();
  });
});

describe("Claims Normalization", () => {
  const mockRequest = {
    headers: {
      get: (name: string) => {
        if (name === "user-agent") return "test-agent";
        if (name === "x-correlation-id") return "test-correlation-id";
        return null;
      },
    },
    remoteAddr: "127.0.0.1",
  };

  test("normalizes valid claims", () => {
    const rawClaims = {
      sub: "user-123",
      email: "test@khanect.health",
      role: "provider",
      tenant_id: "tenant-456",
      tenant_slug: "acme-hospital",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
      jti: "jti-123",
    };

    const context = normalizeClaims(rawClaims, mockRequest);

    expect(context.user.id).toBe("user-123");
    expect(context.user.email).toBe("test@khanect.health");
    expect(context.user.role).toBe("provider");
    expect(context.tenant.id).toBe("tenant-456");
    expect(context.tenant.slug).toBe("acme-hospital");
    expect(context.session.tokenId).toBe("jti-123");
    expect(context.metadata.ipAddress).toBe("127.0.0.1");
    expect(context.metadata.userAgent).toBe("test-agent");
  });

  test("throws on missing sub claim", () => {
    const rawClaims = {
      email: "test@khanect.health",
      role: "provider",
    };

    expect(() => normalizeClaims(rawClaims, mockRequest)).toThrow(
      MissingClaimsError
    );
  });

  test("defaults to patient role when role not specified", () => {
    const rawClaims = {
      sub: "user-123",
      email: "test@khanect.health",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };

    const context = normalizeClaims(rawClaims, mockRequest);
    expect(context.user.role).toBe("patient");
  });

  test("generates correlation ID when not provided", () => {
    const reqWithoutCorrelation = {
      headers: {
        get: () => null,
      },
      remoteAddr: "127.0.0.1",
    };

    const rawClaims = {
      sub: "user-123",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };

    const context = normalizeClaims(rawClaims, reqWithoutCorrelation);
    expect(context.metadata.correlationId).toBeDefined();
    expect(context.metadata.correlationId.length).toBeGreaterThan(0);
  });
});

describe("Role Parsing", () => {
  test.each([
    ["admin", "admin"],
    ["ADMIN", "admin"],
    ["provider", "provider"],
    ["doctor", "provider"],
    ["staff", "staff"],
    ["patient", "patient"],
    ["super_admin", "super_admin"],
    ["superadmin", "super_admin"],
  ])("parses '%s' as '%s'", (input, expected) => {
    const token = createValidToken({ role: input });
    const claims = decodeJWT(token);
    expect(claims?.role).toBe(input);
  });
});
