/**
 * Security Validation Tests - Phase 11 Implementation
 * Unit tests for audience, issuer, and replay protection
 */

import { describe, test, expect, beforeEach, vi } from "vitest";
import {
  validateAudience,
  validateIssuer,
  validateTimestamps,
} from "./security";
import {
  TokenInvalidIssuerError,
  TokenInvalidAudienceError,
} from "./errors";
import { testAuthConfig } from "../test/fixtures/tokens";
import { RawJWTClaims } from "./verify";

// Mock auth config
vi.mock("./config", () => ({
  authConfig: {
    ...testAuthConfig,
    validation: {
      issuer: true,
      audience: true,
      expiration: true,
      notBefore: true,
    },
  },
}));

describe("Issuer Validation", () => {
  const expectedIssuer = "https://supabase.blr1.khanect.internal";

  test("accepts valid issuer", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      iss: expectedIssuer,
    };

    const result = validateIssuer(claims, expectedIssuer);
    expect(result).toBe(true);
  });

  test("rejects wrong issuer", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      iss: "https://wrong-issuer.example.com",
    };

    expect(() => validateIssuer(claims, expectedIssuer)).toThrow(
      TokenInvalidIssuerError
    );
  });

  test("rejects missing issuer", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
    };

    const result = validateIssuer(claims, expectedIssuer);
    expect(result).toBe(false);
  });
});

describe("Audience Validation", () => {
  const expectedAudiences = ["khanect-api", "authenticated"];

  test("accepts valid single audience", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      aud: "khanect-api",
    };

    const result = validateAudience(claims, expectedAudiences);
    expect(result).toBe(true);
  });

  test("accepts valid audience from array", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      aud: ["authenticated", "other-audience"],
    };

    const result = validateAudience(claims, expectedAudiences);
    expect(result).toBe(true);
  });

  test("rejects wrong audience", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      aud: "wrong-audience",
    };

    expect(() => validateAudience(claims, expectedAudiences)).toThrow(
      TokenInvalidAudienceError
    );
  });

  test("rejects missing audience", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
    };

    const result = validateAudience(claims, expectedAudiences);
    expect(result).toBe(false);
  });
});

describe("Timestamp Validation", () => {
  const now = Math.floor(Date.now() / 1000);

  test("accepts valid timestamps", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      iat: now - 60,
      exp: now + 3600,
    };

    const result = validateTimestamps(claims);
    expect(result).toBe(true);
  });

  test("accepts future nbf within clock skew", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      nbf: now + 60, // 1 minute in future
      exp: now + 3600,
    };

    const result = validateTimestamps(claims);
    expect(result).toBe(true);
  });

  test("rejects expired token", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      exp: now - 400, // Expired 6+ minutes ago (beyond clock skew)
    };

    const result = validateTimestamps(claims);
    expect(result).toBe(false);
  });

  test("accepts expired token within clock skew", () => {
    const claims: RawJWTClaims = {
      sub: "user-123",
      exp: now - 60, // Expired 1 minute ago (within 5 min clock skew)
    };

    const result = validateTimestamps(claims);
    expect(result).toBe(true);
  });
});
