import { describe, expect, it, vi } from "vite-plus/test";
import {
  RECOVERY_MESSAGES,
  endRecoverySession,
  normalizeEmail,
  requestRecoveryCode,
  setNewPassword,
  verifyRecoveryCode,
  type RecoveryAuthClient,
} from "./password-recovery";

/** An AuthApiError-shaped error: the server answered with an HTTP status. */
function apiError(status: number, code?: string) {
  return { name: "AuthApiError", status, code, message: `raw server detail ${status}` };
}

function makeClient(overrides: Partial<Record<keyof RecoveryAuthClient["auth"], unknown>> = {}) {
  const auth = {
    resetPasswordForEmail: vi.fn().mockResolvedValue({ data: {}, error: null }),
    verifyOtp: vi.fn().mockResolvedValue({ data: {}, error: null }),
    updateUser: vi.fn().mockResolvedValue({ data: {}, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  };
  return { client: { auth } as unknown as RecoveryAuthClient, auth };
}

describe("normalizeEmail", () => {
  it("trims and lower-cases", () => {
    expect(normalizeEmail("  Dr.Rao@Hospital.COM ")).toBe("dr.rao@hospital.com");
  });
});

describe("requestRecoveryCode", () => {
  it("sends the normalized email and succeeds", async () => {
    const { client, auth } = makeClient();
    await expect(requestRecoveryCode(client, " A@B.com ")).resolves.toEqual({ ok: true });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("a@b.com");
  });

  it.each([
    ["unknown user", apiError(400, "user_not_found")],
    ["per-user rate limit", apiError(429, "over_email_send_rate_limit")],
    ["mailer failure", apiError(500, "unexpected_failure")],
  ])(
    "answers the same for a server error (%s), so accounts cannot be enumerated",
    async (_label, error) => {
      const { client } = makeClient({
        resetPasswordForEmail: vi.fn().mockResolvedValue({ data: null, error }),
      });
      await expect(requestRecoveryCode(client, "a@b.com")).resolves.toEqual({ ok: true });
    },
  );

  it("reports an unreachable auth server", async () => {
    const error = { name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" };
    const { client } = makeClient({
      resetPasswordForEmail: vi.fn().mockResolvedValue({ data: null, error }),
    });
    await expect(requestRecoveryCode(client, "a@b.com")).resolves.toEqual({
      ok: false,
      message: RECOVERY_MESSAGES.unreachable,
    });
  });

  it("reports a thrown error as unreachable without leaking it", async () => {
    const { client } = makeClient({
      resetPasswordForEmail: vi.fn().mockRejectedValue(new Error("secret stack")),
    });
    const result = await requestRecoveryCode(client, "a@b.com");
    expect(result).toEqual({ ok: false, message: RECOVERY_MESSAGES.unreachable });
  });
});

describe("verifyRecoveryCode", () => {
  it("verifies a recovery OTP for the normalized email", async () => {
    const { client, auth } = makeClient();
    await expect(verifyRecoveryCode(client, "A@B.com", "123456")).resolves.toEqual({ ok: true });
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      email: "a@b.com",
      token: "123456",
      type: "recovery",
    });
  });

  it.each([apiError(403, "otp_expired"), apiError(400, "validation_failed")])(
    "shows one safe message for a wrong or expired code",
    async (error) => {
      const { client } = makeClient({ verifyOtp: vi.fn().mockResolvedValue({ data: {}, error }) });
      const result = await verifyRecoveryCode(client, "a@b.com", "000000");
      expect(result).toEqual({ ok: false, message: RECOVERY_MESSAGES.invalidCode });
      expect(JSON.stringify(result)).not.toContain("raw server detail");
    },
  );

  it("reports an unreachable server", async () => {
    const { client } = makeClient({
      verifyOtp: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    });
    await expect(verifyRecoveryCode(client, "a@b.com", "123456")).resolves.toEqual({
      ok: false,
      message: RECOVERY_MESSAGES.unreachable,
    });
  });
});

describe("setNewPassword", () => {
  it("updates the password, then signs out everywhere", async () => {
    const { client, auth } = makeClient();
    await expect(setNewPassword(client, "n3w-Password")).resolves.toEqual({ ok: true });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "n3w-Password" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "global" });
  });

  it.each([
    ["weak_password", RECOVERY_MESSAGES.weakPassword],
    ["same_password", RECOVERY_MESSAGES.samePassword],
    ["session_not_found", RECOVERY_MESSAGES.updateFailed],
  ])("maps %s to a safe message and keeps the session", async (code, message) => {
    const { client, auth } = makeClient({
      updateUser: vi.fn().mockResolvedValue({ data: {}, error: apiError(422, code) }),
    });
    await expect(setNewPassword(client, "password")).resolves.toEqual({ ok: false, message });
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("reports an unreachable server", async () => {
    const { client } = makeClient({
      updateUser: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    });
    await expect(setNewPassword(client, "password")).resolves.toEqual({
      ok: false,
      message: RECOVERY_MESSAGES.unreachable,
    });
  });

  it("still succeeds when the sign-out call fails (the local session is cleared regardless)", async () => {
    const { client } = makeClient({ signOut: vi.fn().mockRejectedValue(new Error("network")) });
    await expect(setNewPassword(client, "password")).resolves.toEqual({ ok: true });
  });
});

describe("endRecoverySession", () => {
  it("signs out this browser by default", async () => {
    const { client, auth } = makeClient();
    await endRecoverySession(client);
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("never throws", async () => {
    const { client } = makeClient({ signOut: vi.fn().mockRejectedValue(new Error("network")) });
    await expect(endRecoverySession(client)).resolves.toBeUndefined();
  });
});
