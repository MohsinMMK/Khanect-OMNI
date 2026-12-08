import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const secureStore = vi.hoisted(() => new Map<string, string>());
const refreshSessionMock = vi.hoisted(() => vi.fn());

vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(async (key: string, value: string) => {
    secureStore.set(key, value);
  }),
  getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
  deleteItemAsync: vi.fn(async (key: string) => {
    secureStore.delete(key);
  }),
}));

vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));

vi.mock("../supabase", () => ({
  supabase: { auth: { refreshSession: refreshSessionMock } },
}));

import {
  buildAuthHeaders,
  getGatewayTokens,
  getValidAccessToken,
  refreshAccessToken,
  refreshAccessTokenWithOutcome,
  storedTokensFromSession,
  syncTokensFromSession,
  TokenError,
} from "./token";

function makeJwt(payload: Record<string, unknown>): string {
  return `eyJhbGciOiJub25lIn0.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.sig`;
}

const CLAIMS_TOKEN = makeJwt({
  sub: "user-1",
  role: "authenticated",
  app_metadata: { tenant_id: "tenant-1", staff_id: "staff-1", role: "Provider" },
  user_metadata: { tenant_id: "attacker-tenant", staff_id: "someone-else", role: "super_admin" },
});

async function storeSessionExpiringIn(seconds: number, accessToken = CLAIMS_TOKEN) {
  await syncTokensFromSession({
    access_token: accessToken,
    refresh_token: "old-ref",
    expires_at: Math.floor(Date.now() / 1000) + seconds,
  });
}

describe("staff token management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    secureStore.clear();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  describe("storedTokensFromSession", () => {
    it("derives tenant, staff and role from trusted claims only", () => {
      expect(
        storedTokensFromSession(
          { access_token: CLAIMS_TOKEN, refresh_token: "r", expires_at: 99 },
          10,
        ),
      ).toEqual({
        accessToken: CLAIMS_TOKEN,
        refreshToken: "r",
        expiresAt: 99,
        issuedAt: 10,
        tenantId: "tenant-1",
        staffId: "staff-1",
        role: "provider",
      });
    });

    it("ignores user_metadata claims entirely", () => {
      const token = makeJwt({
        user_metadata: { tenant_id: "x", staff_id: "y", role: "super_admin" },
      });
      const tokens = storedTokensFromSession(
        { access_token: token, refresh_token: "r", expires_in: 60 },
        10,
      );
      expect(tokens).toMatchObject({
        expiresAt: 70,
        tenantId: undefined,
        staffId: undefined,
        role: undefined,
      });
    });
  });

  describe("buildAuthHeaders", () => {
    it("sends tenant and staff headers from the synced session", async () => {
      await storeSessionExpiringIn(3600);
      await expect(buildAuthHeaders()).resolves.toMatchObject({
        Authorization: `Bearer ${CLAIMS_TOKEN}`,
        "X-Tenant-ID": "tenant-1",
        "X-Staff-ID": "staff-1",
      });
    });
  });

  describe("refreshAccessTokenWithOutcome", () => {
    it("stores the refreshed session", async () => {
      await storeSessionExpiringIn(60);
      const next = makeJwt({ app_metadata: { tenant_id: "tenant-1", staff_id: "staff-1" }, v: 2 });
      refreshSessionMock.mockResolvedValue({
        data: { session: { access_token: next, refresh_token: "new-ref", expires_in: 3600 } },
        error: null,
      });

      await expect(refreshAccessTokenWithOutcome()).resolves.toBe("refreshed");
      expect(await getGatewayTokens()).toMatchObject({
        accessToken: next,
        refreshToken: "new-ref",
        tenantId: "tenant-1",
      });
    });

    it.each([
      ["invalid_grant", { name: "AuthApiError", status: 400, code: "invalid_grant" }],
      [
        "refresh_token_not_found",
        { name: "AuthApiError", status: 400, code: "refresh_token_not_found" },
      ],
      ["401", { name: "AuthApiError", status: 401 }],
    ])("clears the saved session on genuine auth failure (%s)", async (_label, error) => {
      await storeSessionExpiringIn(60);
      refreshSessionMock.mockResolvedValue({ data: { session: null }, error });

      await expect(refreshAccessTokenWithOutcome()).resolves.toBe("session_invalid");
      expect(await getGatewayTokens()).toBeNull();
    });

    it.each([
      ["retryable fetch error", { name: "AuthRetryableFetchError", status: 0 }],
      ["502", { name: "AuthRetryableFetchError", status: 502 }],
      ["429", { name: "AuthApiError", status: 429 }],
    ])("keeps the saved session on transient failure (%s)", async (_label, error) => {
      await storeSessionExpiringIn(60);
      refreshSessionMock.mockResolvedValue({ data: { session: null }, error });

      await expect(refreshAccessTokenWithOutcome()).resolves.toBe("transient_failure");
      await expect(refreshAccessToken()).resolves.toBe(false);
      expect((await getGatewayTokens())?.refreshToken).toBe("old-ref");
    });

    it("keeps the saved session when the request throws (offline)", async () => {
      await storeSessionExpiringIn(60);
      refreshSessionMock.mockRejectedValue(new TypeError("Network request failed"));

      await expect(refreshAccessTokenWithOutcome()).resolves.toBe("transient_failure");
      expect(await getGatewayTokens()).not.toBeNull();
    });
  });

  describe("getValidAccessToken", () => {
    it("returns the current token without refreshing when far from expiry", async () => {
      await storeSessionExpiringIn(3600);
      await expect(getValidAccessToken()).resolves.toBe(CLAIMS_TOKEN);
      expect(refreshSessionMock).not.toHaveBeenCalled();
    });

    it("keeps working on the current token when a near-expiry refresh fails transiently", async () => {
      await storeSessionExpiringIn(60);
      refreshSessionMock.mockResolvedValue({
        data: { session: null },
        error: { name: "AuthRetryableFetchError", status: 0 },
      });

      await expect(getValidAccessToken()).resolves.toBe(CLAIMS_TOKEN);
    });

    it("throws NETWORK_ERROR without clearing the session once the token has expired", async () => {
      await storeSessionExpiringIn(-5);
      refreshSessionMock.mockRejectedValue(new TypeError("Network request failed"));

      const error = await getValidAccessToken().catch((e: unknown) => e);
      expect(error).toBeInstanceOf(TokenError);
      expect((error as TokenError).code).toBe("NETWORK_ERROR");
      expect(await getGatewayTokens()).not.toBeNull();
    });

    it("throws TOKEN_EXPIRED after a genuine auth failure", async () => {
      await storeSessionExpiringIn(60);
      refreshSessionMock.mockResolvedValue({
        data: { session: null },
        error: { name: "AuthApiError", status: 400, code: "invalid_grant" },
      });

      await expect(getValidAccessToken()).rejects.toMatchObject({
        code: "TOKEN_EXPIRED",
        statusCode: 401,
      });
    });

    it("throws UNAUTHORIZED when signed out", async () => {
      await expect(getValidAccessToken()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    });
  });
});
