import { describe, expect, it, vi } from "vite-plus/test";

import {
  establishPasswordRecoverySession,
  parsePasswordRecoveryUrl,
  type RecoverySessionClient,
} from "./password-recovery";

describe("parsePasswordRecoveryUrl", () => {
  it("extracts recovery credentials from a URL fragment", () => {
    expect(
      parsePasswordRecoveryUrl(
        "khanect://reset-password#access_token=access&refresh_token=refresh&type=recovery",
      ),
    ).toEqual({
      access_token: "access",
      refresh_token: "refresh",
    });
  });

  it("extracts recovery credentials from query parameters", () => {
    expect(
      parsePasswordRecoveryUrl(
        "khanect://reset-password?access_token=access&refresh_token=refresh&type=recovery",
      ),
    ).toEqual({
      access_token: "access",
      refresh_token: "refresh",
    });
  });

  it.each([
    "not-a-url",
    "khanect://reset-password#access_token=access&type=recovery",
    "khanect://reset-password#access_token=access&refresh_token=refresh&type=signup",
    "khanect://reset-password#error=access_denied&type=recovery",
  ])("rejects an invalid or non-recovery URL: %s", (url) => {
    expect(parsePasswordRecoveryUrl(url)).toBeNull();
  });
});

describe("establishPasswordRecoverySession", () => {
  it("sets the Supabase session with tokens from a valid recovery URL", async () => {
    const setSession = vi.fn().mockResolvedValue({ error: null });
    const client: RecoverySessionClient = { setSession };

    await expect(
      establishPasswordRecoverySession(
        "khanect://reset-password#access_token=access&refresh_token=refresh&type=recovery",
        client,
      ),
    ).resolves.toEqual({ ok: true });

    expect(setSession).toHaveBeenCalledWith({
      access_token: "access",
      refresh_token: "refresh",
    });
  });

  it("does not call Supabase for a malformed recovery URL", async () => {
    const setSession = vi.fn();
    const client: RecoverySessionClient = { setSession };

    const result = await establishPasswordRecoverySession(
      "khanect://reset-password#type=recovery",
      client,
    );

    expect(result.ok).toBe(false);
    expect(setSession).not.toHaveBeenCalled();
  });

  it("returns a safe message when Supabase rejects the session", async () => {
    const client: RecoverySessionClient = {
      setSession: vi.fn().mockResolvedValue({
        error: { message: "sensitive provider detail" },
      }),
    };

    await expect(
      establishPasswordRecoverySession(
        "khanect://reset-password#access_token=access&refresh_token=refresh&type=recovery",
        client,
      ),
    ).resolves.toEqual({
      ok: false,
      message: "This password reset link is invalid or expired. Request a new link and try again.",
    });
  });
});
