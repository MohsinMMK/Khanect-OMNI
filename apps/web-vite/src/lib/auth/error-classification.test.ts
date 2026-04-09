import { describe, expect, it } from "vitest";
import {
  isRecoverableAuthError,
  isRouterRedirect,
  isServerFnTransportError,
  isSupabaseConfigError,
} from "./error-classification";

describe("error-classification", () => {
  it("marks malformed server-fn transport failures separately from auth errors", () => {
    expect(
      isServerFnTransportError(
        new Error("Invariant failed: expected content-type header to be set"),
      ),
    ).toBe(true);
    expect(
      isRecoverableAuthError(
        new Error("Invariant failed: expected content-type header to be set"),
      ),
    ).toBe(false);
  });

  it("marks unauthorized server-function failures as recoverable auth errors", () => {
    const error = Object.assign(new Error("Unauthorized: No valid session found"), {
      statusCode: 401,
    });

    expect(isRecoverableAuthError(error)).toBe(true);
  });

  it("does not treat config failures as recoverable auth redirects", () => {
    const error = new Error("Supabase configuration missing. Set env vars.");

    expect(isSupabaseConfigError(error)).toBe(true);
    expect(isRecoverableAuthError(error)).toBe(false);
    expect(isServerFnTransportError(error)).toBe(false);
  });

  it("recognizes TanStack redirects", () => {
    expect(isRouterRedirect({ _type: "redirect" })).toBe(true);
    expect(isRouterRedirect({ to: "/login" })).toBe(true);
  });
});
