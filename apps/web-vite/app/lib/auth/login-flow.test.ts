import { describe, expect, it, vi } from "vite-plus/test";
import type { Session } from "@supabase/supabase-js";
import { getAuthenticatedHomePath, waitForBrowserAuthSession } from "./login-flow";
import { createMockAuthSession } from "@/test/mocks/auth";

function createSupabaseClientMock(
  responses: Array<{ session: Session | null; error: Error | null }>,
) {
  const getSession = vi.fn();

  responses.forEach(({ session, error }) => {
    getSession.mockResolvedValueOnce({
      data: { session },
      error,
    });
  });

  return {
    auth: {
      getSession,
    },
  };
}

describe("login-flow", () => {
  it("routes super admins to /platform", () => {
    const session = createMockAuthSession({ isSuperAdmin: true });

    expect(getAuthenticatedHomePath(session.profile)).toBe("/platform");
  });

  it("routes tenant users to /dashboard", () => {
    const session = createMockAuthSession({ isSuperAdmin: false });

    expect(getAuthenticatedHomePath(session.profile)).toBe("/dashboard");
  });

  it("returns null when no authenticated session exists", () => {
    expect(getAuthenticatedHomePath(null)).toBeNull();
  });

  it("returns the session as soon as auth storage reports one", async () => {
    const authSession = {
      access_token: "token",
      refresh_token: "refresh",
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      token_type: "bearer",
      user: {
        id: "9eeccd3a-6575-4109-879a-9dc9ecd785b2",
        app_metadata: {},
        user_metadata: {},
        aud: "authenticated",
        created_at: "2026-04-02T00:00:00.000Z",
      },
    } as Session;

    const client = createSupabaseClientMock([
      { session: null, error: null },
      { session: authSession, error: null },
    ]);

    await expect(waitForBrowserAuthSession(client, { attempts: 2, delayMs: 0 })).resolves.toBe(
      authSession,
    );
    expect(client.auth.getSession).toHaveBeenCalledTimes(2);
  });

  it("throws the last auth error when polling never finds a session", async () => {
    const authError = new Error("session lookup failed");
    const client = createSupabaseClientMock([
      { session: null, error: authError },
      { session: null, error: authError },
    ]);

    await expect(waitForBrowserAuthSession(client, { attempts: 2, delayMs: 0 })).rejects.toThrow(
      "session lookup failed",
    );
  });
});
