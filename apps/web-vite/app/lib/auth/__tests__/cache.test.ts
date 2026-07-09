import { describe, it, expect, beforeEach } from "vite-plus/test";
import {
  buildCacheKey,
  getCachedDecision,
  setCachedDecision,
  clearAuthCache,
  getAuthCacheStats,
} from "../cache";
import type { AuthorizationDecision } from "../types";

describe("auth cache", () => {
  beforeEach(() => {
    clearAuthCache();
  });

  it("builds a consistent cache key", () => {
    const key1 = buildCacheKey({
      userId: "u1",
      tenantId: "t1",
      action: "patient.read",
      resource: { type: "patient", id: "p1" },
    });
    const key2 = buildCacheKey({
      userId: "u1",
      tenantId: "t1",
      action: "patient.read",
      resource: { type: "patient", id: "p1" },
    });
    expect(key1).toBe(key2);
    expect(key1).toBe("u1:t1:patient.read:patient:p1");
  });

  it("includes patientId and appointmentId in key when provided", () => {
    const key = buildCacheKey({
      userId: "u1",
      tenantId: "t1",
      action: "patient.read",
      resource: { type: "patient", id: "p1" },
      patientId: "p1",
      appointmentId: "a1",
    });
    expect(key).toBe("u1:t1:patient.read:patient:p1:patient:p1:appointment:a1");
  });

  it("includes mode in key when provided so shadow and enforce never collide", () => {
    const shadowKey = buildCacheKey({
      userId: "u1",
      tenantId: "t1",
      action: "patient.read",
      resource: { type: "patient", id: "p1" },
      mode: "shadow",
    });
    const enforceKey = buildCacheKey({
      userId: "u1",
      tenantId: "t1",
      action: "patient.read",
      resource: { type: "patient", id: "p1" },
      mode: "enforce",
    });
    expect(shadowKey).toBe("u1:t1:patient.read:patient:p1:mode:shadow");
    expect(enforceKey).toBe("u1:t1:patient.read:patient:p1:mode:enforce");
    expect(shadowKey).not.toBe(enforceKey);
  });

  it("appends mode after patientId and appointmentId when all provided", () => {
    const key = buildCacheKey({
      userId: "u1",
      tenantId: "t1",
      action: "patient.read",
      resource: { type: "patient", id: "p1" },
      patientId: "p1",
      appointmentId: "a1",
      mode: "shadow",
    });
    expect(key).toBe(
      "u1:t1:patient.read:patient:p1:patient:p1:appointment:a1:mode:shadow",
    );
  });

  it("returns undefined for missing keys", () => {
    expect(getCachedDecision("missing")).toBeUndefined();
  });

  it("stores and retrieves decisions", () => {
    const decision: AuthorizationDecision = {
      allowed: true,
      mode: "enforce",
      source: "openfga",
    };
    setCachedDecision("key1", decision, 60_000);
    expect(getCachedDecision("key1")).toEqual(decision);
  });

  it("evicts expired entries on get", () => {
    const decision: AuthorizationDecision = {
      allowed: true,
      mode: "enforce",
      source: "openfga",
    };
    setCachedDecision("key1", decision, -1);
    expect(getCachedDecision("key1")).toBeUndefined();
  });

  it("tracks stats correctly", () => {
    const decision: AuthorizationDecision = {
      allowed: true,
      mode: "enforce",
      source: "openfga",
    };
    expect(getAuthCacheStats()).toEqual({ size: 0, hits: 0, misses: 0 });

    getCachedDecision("missing");
    expect(getAuthCacheStats()).toEqual({ size: 0, hits: 0, misses: 1 });

    setCachedDecision("key1", decision, 60_000);
    expect(getAuthCacheStats()).toEqual({ size: 1, hits: 0, misses: 1 });

    getCachedDecision("key1");
    expect(getAuthCacheStats()).toEqual({ size: 1, hits: 1, misses: 1 });
  });

  it("clears all entries and resets stats", () => {
    const decision: AuthorizationDecision = {
      allowed: true,
      mode: "enforce",
      source: "openfga",
    };
    setCachedDecision("key1", decision, 60_000);
    getCachedDecision("key1");
    clearAuthCache();
    expect(getAuthCacheStats()).toEqual({ size: 0, hits: 0, misses: 0 });
    expect(getCachedDecision("key1")).toBeUndefined();
  });

  it("evicts oldest entry when max size is exceeded", () => {
    // Max entries is 1000, so add 1001 and verify the first is evicted
    const decision: AuthorizationDecision = {
      allowed: true,
      mode: "enforce",
      source: "openfga",
    };
    for (let i = 0; i < 1000; i++) {
      setCachedDecision(`key-${i}`, decision, 60_000);
    }
    expect(getCachedDecision("key-0")).toEqual(decision);

    setCachedDecision("key-1000", decision, 60_000);
    expect(getCachedDecision("key-0")).toBeUndefined();
    expect(getCachedDecision("key-1")).toEqual(decision);
    expect(getCachedDecision("key-1000")).toEqual(decision);
    expect(getAuthCacheStats().size).toBe(1000);
  });
});
