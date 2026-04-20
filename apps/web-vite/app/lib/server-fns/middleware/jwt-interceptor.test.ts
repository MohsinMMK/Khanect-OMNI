import { describe, it, expect } from "vite-plus/test";
import { isSessionRevoked } from "./jwt-interceptor";

describe("isSessionRevoked", () => {
  it("returns false when session is null", () => {
    expect(isSessionRevoked(null)).toBe(false);
  });

  it("returns false when app_metadata is absent", () => {
    expect(isSessionRevoked({ user: {} })).toBe(false);
  });

  it("returns false when revoked is false", () => {
    expect(isSessionRevoked({ user: { app_metadata: { revoked: false } } })).toBe(false);
  });

  it("returns true when revoked is true", () => {
    expect(isSessionRevoked({ user: { app_metadata: { revoked: true } } })).toBe(true);
  });
});
