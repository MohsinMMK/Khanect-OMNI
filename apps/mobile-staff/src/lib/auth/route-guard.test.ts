import { describe, expect, it } from "vite-plus/test";
import { resolveStaffAuthRedirect } from "./route-guard";

describe("resolveStaffAuthRedirect", () => {
  it("keeps the app shell mounted while auth state is loading", () => {
    expect(
      resolveStaffAuthRedirect({
        isAuthenticated: false,
        isLoading: true,
        pathname: "/",
      }),
    ).toBeNull();
  });

  it("redirects unauthenticated users away from protected routes", () => {
    expect(
      resolveStaffAuthRedirect({
        isAuthenticated: false,
        isLoading: false,
        pathname: "/",
      }),
    ).toBe("/login");
  });

  it("allows unauthenticated users to stay on the login route", () => {
    expect(
      resolveStaffAuthRedirect({
        isAuthenticated: false,
        isLoading: false,
        pathname: "/login",
      }),
    ).toBeNull();
  });

  it("redirects authenticated users away from the login route", () => {
    expect(
      resolveStaffAuthRedirect({
        isAuthenticated: true,
        isLoading: false,
        pathname: "/login",
      }),
    ).toBe("/");
  });

  it("keeps authenticated users on protected routes", () => {
    expect(
      resolveStaffAuthRedirect({
        isAuthenticated: true,
        isLoading: false,
        pathname: "/",
      }),
    ).toBeNull();
  });
});
