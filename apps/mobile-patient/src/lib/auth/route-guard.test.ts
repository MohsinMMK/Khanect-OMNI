import { describe, expect, it } from "vite-plus/test";

import { resolvePatientAuthRedirect } from "./route-guard";

describe("resolvePatientAuthRedirect", () => {
  it.each(["/login", "/signup", "/forgot-password", "/reset-password"])(
    "allows an unauthenticated user to open %s",
    (pathname) => {
      expect(resolvePatientAuthRedirect(pathname, false)).toBeNull();
    },
  );

  it("redirects an unauthenticated user away from a protected route", () => {
    expect(resolvePatientAuthRedirect("/appointments", false)).toBe("/login");
  });

  it.each(["/login", "/signup", "/forgot-password"])(
    "redirects an authenticated user away from guest-only route %s",
    (pathname) => {
      expect(resolvePatientAuthRedirect(pathname, true)).toBe("/");
    },
  );

  it("keeps an authenticated recovery session on the reset route", () => {
    expect(resolvePatientAuthRedirect("/reset-password", true)).toBeNull();
  });
});
