// @ts-ignore
(globalThis as any).__DEV__ = true;

process.env.EXPO_PUBLIC_SUPABASE_URL = "http://localhost:54321";
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";

import { describe, it, expect, vi, beforeEach, Mock } from "vite-plus/test";
import {
  storeGatewayTokens,
  getGatewayTokens,
  getValidAccessToken,
  refreshAccessToken,
  decodeJwtTenantId,
  buildAuthHeaders,
  getTokenStatus,
  clearTokens,
  hasValidTokens,
  handleUnauthorizedError,
  syncTokensFromSession,
  refreshAccessTokenWithOutcome,
  storedTokensFromSession,
  decodeJwtPatientId,
  getTenantId,
  isAuthError,
  TokenError,
} from "../token";
import { clearTokens as clearTokensStorage } from "../token-storage";

// --- Mocks ---

vi.mock("react-native", () => ({
  Platform: {
    OS: "ios",
    select: vi.fn(),
  },
}));

vi.mock("react-native-web", () => ({
  Platform: {
    OS: "ios",
    select: vi.fn(),
  },
}));

vi.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: vi.fn((key: string, value: string) => {
      store.set(key, value);
      return Promise.resolve();
    }),
    getItemAsync: vi.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    deleteItemAsync: vi.fn((key: string) => {
      store.delete(key);
      return Promise.resolve();
    }),
  };
});

const mockRefreshSessionFn = vi.hoisted(() => vi.fn());
const mockGetSessionFn = vi.hoisted(() => vi.fn());

vi.mock("../../supabase", () => ({
  supabase: {
    auth: {
      refreshSession: mockRefreshSessionFn,
      getSession: mockGetSessionFn,
    },
  },
}));

// --- Helpers ---

const mockRefreshSession = () => mockRefreshSessionFn;

function makeJwt(payload: object): string {
  const header = "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0";
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${payloadB64}.`;
}

const TERMINAL_REFRESH_ERROR = {
  name: "AuthApiError",
  status: 400,
  code: "refresh_token_not_found",
  message: "Invalid Refresh Token: Refresh Token Not Found",
};
const NETWORK_REFRESH_ERROR = {
  name: "AuthRetryableFetchError",
  status: 0,
  message: "Failed to fetch",
};

async function storeTokensExpiringIn(seconds: number, accessToken = "old-acc") {
  const now = Math.floor(Date.now() / 1000);
  await storeGatewayTokens({
    accessToken,
    refreshToken: "old-ref",
    expiresAt: now + seconds,
    issuedAt: now,
    tenantId: "t1",
  });
}

// --- Setup ---

beforeEach(async () => {
  vi.clearAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  await clearTokensStorage();
  process.env.EXPO_PUBLIC_APP_VERSION = "2.0.0";
});

// --- Tests ---

describe("storeGatewayTokens + getGatewayTokens", () => {
  it("stores and retrieves tokens with tenantId", async () => {
    const tokens = {
      accessToken: "acc-1",
      refreshToken: "ref-1",
      expiresAt: 2000,
      issuedAt: 1000,
      tenantId: "tenant-123",
    };
    await storeGatewayTokens(tokens);
    const retrieved = await getGatewayTokens();
    expect(retrieved).toEqual(tokens);
  });

  it("round-trips without tenantId as undefined", async () => {
    const tokens = {
      accessToken: "acc-2",
      refreshToken: "ref-2",
      expiresAt: 2000,
      issuedAt: 1000,
    };
    await storeGatewayTokens(tokens as any);
    const retrieved = await getGatewayTokens();
    expect(retrieved).toEqual({
      accessToken: "acc-2",
      refreshToken: "ref-2",
      expiresAt: 2000,
      issuedAt: 1000,
      tenantId: undefined,
    });
  });
});

describe("decodeJwtTenantId", () => {
  it("extracts tenant_id from top-level claim", () => {
    const token = makeJwt({ sub: "u1", tenant_id: "tenant-abc" });
    expect(decodeJwtTenantId(token)).toBe("tenant-abc");
  });

  it("extracts tenant_id from app_metadata", () => {
    const token = makeJwt({ sub: "u1", app_metadata: { tenant_id: "tenant-def" } });
    expect(decodeJwtTenantId(token)).toBe("tenant-def");
  });

  it("returns null when tenant_id is absent", () => {
    const token = makeJwt({ sub: "u1" });
    expect(decodeJwtTenantId(token)).toBeNull();
  });

  it("returns null for non-3-part token", () => {
    expect(decodeJwtTenantId("invalid")).toBeNull();
    expect(decodeJwtTenantId("a.b")).toBeNull();
  });

  it("returns null for invalid base64 payload", () => {
    expect(decodeJwtTenantId("eyJhbGciOiJub25lIn0.!!!.sig")).toBeNull();
  });

  it("never reads tenant_id from user-editable user_metadata", () => {
    const token = makeJwt({ user_metadata: { tenant_id: "attacker-tenant" } });
    expect(decodeJwtTenantId(token)).toBeNull();
  });
});

describe("decodeJwtPatientId", () => {
  it("extracts patient_id from app_metadata or the top-level claim", () => {
    expect(decodeJwtPatientId(makeJwt({ app_metadata: { patient_id: "p-app" } }))).toBe("p-app");
    expect(decodeJwtPatientId(makeJwt({ patient_id: "p-top" }))).toBe("p-top");
  });

  it("never reads patient_id from user-editable user_metadata", () => {
    expect(
      decodeJwtPatientId(makeJwt({ user_metadata: { patient_id: "someone-else" } })),
    ).toBeNull();
  });
});

describe("getValidAccessToken", () => {
  it("returns existing token when valid", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "valid-token",
      refreshToken: "ref",
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: "t1",
    });
    const token = await getValidAccessToken();
    expect(token).toBe("valid-token");
    expect(mockRefreshSession()).not.toHaveBeenCalled();
  });

  it("refreshes and returns new token when about to expire", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "old-token",
      refreshToken: "old-ref",
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: "t1",
    });
    mockRefreshSession().mockResolvedValue({
      data: {
        session: {
          access_token: "new-token",
          refresh_token: "new-ref",
          expires_in: 3600,
        },
      },
      error: null,
    });
    const token = await getValidAccessToken();
    expect(token).toBe("new-token");
    expect(mockRefreshSession()).toHaveBeenCalledTimes(1);
  });

  it("throws TOKEN_EXPIRED when the auth server rejects the refresh token", async () => {
    await storeTokensExpiringIn(300);
    mockRefreshSession().mockResolvedValue({
      data: { session: null },
      error: TERMINAL_REFRESH_ERROR,
    });
    const err = await getValidAccessToken().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TokenError);
    expect((err as TokenError).message).toBe("Session expired. Please sign in again.");
    expect((err as TokenError).code).toBe("TOKEN_EXPIRED");
    expect((err as TokenError).statusCode).toBe(401);
    expect(await getGatewayTokens()).toBeNull();
  });

  it("keeps using the current token when refresh fails transiently before expiry", async () => {
    await storeTokensExpiringIn(300, "still-valid");
    mockRefreshSession().mockResolvedValue({
      data: { session: null },
      error: NETWORK_REFRESH_ERROR,
    });
    await expect(getValidAccessToken()).resolves.toBe("still-valid");
    expect((await getGatewayTokens())?.accessToken).toBe("still-valid");
  });

  it("throws NETWORK_ERROR (and keeps the session) when refresh fails transiently after expiry", async () => {
    await storeTokensExpiringIn(-10, "expired");
    mockRefreshSession().mockRejectedValue(new TypeError("Network request failed"));
    const err = await getValidAccessToken().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TokenError);
    expect((err as TokenError).code).toBe("NETWORK_ERROR");
    expect(isAuthError(err)).toBe(false);
    expect((await getGatewayTokens())?.refreshToken).toBe("old-ref");
  });

  it("throws UNAUTHORIZED when no tokens exist", async () => {
    const err = await getValidAccessToken().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TokenError);
    expect((err as TokenError).code).toBe("UNAUTHORIZED");
    expect((err as TokenError).statusCode).toBe(401);
  });
});

describe("refreshAccessToken", () => {
  it("stores new tokens with tenant context from the refreshed JWT claims", async () => {
    await storeTokensExpiringIn(300);
    const newAccess = makeJwt({
      app_metadata: { tenant_id: "tenant-new", patient_id: "patient-1" },
    });
    mockRefreshSession().mockResolvedValue({
      data: {
        session: {
          access_token: newAccess,
          refresh_token: "new-ref",
          expires_in: 3600,
        },
      },
      error: null,
    });
    const result = await refreshAccessToken();
    expect(result).toBe(true);
    expect(mockRefreshSession()).toHaveBeenCalledTimes(1);
    const stored = await getGatewayTokens();
    expect(stored?.accessToken).toBe(newAccess);
    expect(stored?.refreshToken).toBe("new-ref");
    expect(stored?.tenantId).toBe("tenant-new");
  });

  it("singleton gate: 10 parallel calls result in 1 refresh", async () => {
    await storeTokensExpiringIn(300);
    let callCount = 0;
    mockRefreshSession().mockImplementation(() => {
      callCount++;
      return Promise.resolve({
        data: {
          session: {
            access_token: "parallel-acc",
            refresh_token: "parallel-ref",
            expires_in: 3600,
          },
        },
        error: null,
      });
    });
    const results = await Promise.all(Array.from({ length: 10 }, () => refreshAccessToken()));
    expect(callCount).toBe(1);
    expect(results).toEqual(Array(10).fill(true));
    const stored = await getGatewayTokens();
    expect(stored?.accessToken).toBe("parallel-acc");
  });

  it.each([
    ["refresh_token_not_found", TERMINAL_REFRESH_ERROR],
    [
      "refresh_token_already_used",
      { name: "AuthApiError", status: 400, code: "refresh_token_already_used" },
    ],
    ["invalid_grant", { name: "AuthApiError", status: 400, code: "invalid_grant" }],
    ["401 without code", { name: "AuthApiError", status: 401 }],
  ])("clears the saved session on a genuine auth failure (%s)", async (_label, error) => {
    await storeTokensExpiringIn(300);
    mockRefreshSession().mockResolvedValue({ data: { session: null }, error });
    await expect(refreshAccessTokenWithOutcome()).resolves.toBe("session_invalid");
    expect(await getGatewayTokens()).toBeNull();
  });

  it.each([
    ["retryable fetch error", NETWORK_REFRESH_ERROR],
    ["503", { name: "AuthRetryableFetchError", status: 503 }],
    ["500 api error", { name: "AuthApiError", status: 500 }],
    ["429 rate limit", { name: "AuthApiError", status: 429, code: "over_request_rate_limit" }],
    ["unclassified error", { message: "network error" }],
  ])("keeps the saved session on a transient failure (%s)", async (_label, error) => {
    await storeTokensExpiringIn(300);
    mockRefreshSession().mockResolvedValue({ data: { session: null }, error });
    await expect(refreshAccessTokenWithOutcome()).resolves.toBe("transient_failure");
    await expect(refreshAccessToken()).resolves.toBe(false);
    expect((await getGatewayTokens())?.accessToken).toBe("old-acc");
  });

  it("keeps the saved session when refreshSession throws (offline)", async () => {
    await storeTokensExpiringIn(300);
    mockRefreshSession().mockRejectedValue(new TypeError("Network request failed"));
    await expect(refreshAccessTokenWithOutcome()).resolves.toBe("transient_failure");
    expect((await getGatewayTokens())?.accessToken).toBe("old-acc");
  });

  it("clears the saved session when refresh succeeds without a usable session", async () => {
    await storeTokensExpiringIn(300);
    mockRefreshSession().mockResolvedValue({ data: { session: null }, error: null });
    await expect(refreshAccessTokenWithOutcome()).resolves.toBe("session_invalid");
    expect(await getGatewayTokens()).toBeNull();
  });
});

describe("buildAuthHeaders", () => {
  it("returns Authorization header and client context, no X-Tenant-ID", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "hdr-token",
      refreshToken: "ref",
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: "t1",
    });
    const headers = await buildAuthHeaders();
    expect(headers).toEqual({
      Authorization: "Bearer hdr-token",
      "X-Client-Platform": "ios",
      "X-Client-Version": "2.0.0",
    });
    expect(headers).not.toHaveProperty("X-Tenant-ID");
  });
});

describe("getTokenStatus", () => {
  it("returns no-token state when empty", async () => {
    const status = await getTokenStatus();
    expect(status).toEqual({
      hasTokens: false,
      isExpired: true,
      expiresInSeconds: null,
      tenantId: null,
    });
  });

  it("returns valid state for future expiry", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: "tenant-x",
    });
    const status = await getTokenStatus();
    expect(status.hasTokens).toBe(true);
    expect(status.isExpired).toBe(false);
    expect(status.expiresInSeconds).toBeGreaterThanOrEqual(3598);
    expect(status.expiresInSeconds).toBeLessThanOrEqual(3600);
    expect(status.tenantId).toBe("tenant-x");
  });

  it("returns expired state for past expiry", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: now - 100,
      issuedAt: now - 200,
      tenantId: "tenant-y",
    });
    const status = await getTokenStatus();
    expect(status.hasTokens).toBe(true);
    expect(status.isExpired).toBe(true);
    expect(status.expiresInSeconds).toBeLessThan(0);
    expect(status.tenantId).toBe("tenant-y");
  });
});

describe("clearTokens", () => {
  it("removes all stored tokens", async () => {
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: 2000,
      issuedAt: 1000,
      tenantId: "t1",
    });
    await clearTokens();
    expect(await getGatewayTokens()).toBeNull();
  });
});

describe("hasValidTokens", () => {
  it("returns true for tokens with comfortable expiry", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: "t1",
    });
    expect(await hasValidTokens()).toBe(true);
  });

  it("returns false for tokens expiring within 60s", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: now + 30,
      issuedAt: now,
      tenantId: "t1",
    });
    expect(await hasValidTokens()).toBe(false);
  });

  it("returns false when no tokens", async () => {
    expect(await hasValidTokens()).toBe(false);
  });
});

describe("handleUnauthorizedError", () => {
  it("delegates to refreshAccessToken", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: now + 300,
      issuedAt: now,
      tenantId: "t1",
    });
    mockRefreshSession().mockResolvedValue({
      data: {
        session: {
          access_token: "refreshed",
          refresh_token: "refreshed-ref",
          expires_in: 3600,
        },
      },
      error: null,
    });
    const result = await handleUnauthorizedError();
    expect(result).toBe(true);
    expect(mockRefreshSession()).toHaveBeenCalledTimes(1);
  });
});

describe("getTenantId", () => {
  it("returns stored tenantId", async () => {
    const now = Math.floor(Date.now() / 1000);
    await storeGatewayTokens({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: now + 3600,
      issuedAt: now,
      tenantId: "tenant-zz",
    });
    expect(await getTenantId()).toBe("tenant-zz");
  });

  it("returns null when no tokens", async () => {
    expect(await getTenantId()).toBeNull();
  });
});

describe("syncTokensFromSession", () => {
  it("mirrors a supabase session including trusted tenant and patient claims", async () => {
    const accessToken = makeJwt({
      app_metadata: { tenant_id: "sess-tenant", patient_id: "sess-patient" },
      user_metadata: { tenant_id: "attacker-tenant", patient_id: "attacker-patient" },
    });
    await syncTokensFromSession({
      access_token: accessToken,
      refresh_token: "sess-ref",
      expires_at: 4_242_424_242,
      expires_in: 7200,
    });
    const stored = await getGatewayTokens();
    expect(stored?.accessToken).toBe(accessToken);
    expect(stored?.refreshToken).toBe("sess-ref");
    expect(stored?.tenantId).toBe("sess-tenant");
    expect(stored?.expiresAt).toBe(4_242_424_242);
    await expect(getValidAccessToken()).resolves.toBe(accessToken);
  });

  it("derives expiry from expires_in when expires_at is absent", () => {
    const tokens = storedTokensFromSession(
      { access_token: "a", refresh_token: "r", expires_in: 7200 },
      1_000,
    );
    expect(tokens).toEqual({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: 8_200,
      issuedAt: 1_000,
      tenantId: "",
      patientId: "",
    });
  });

  it("never stores tenant or patient ids that only exist in user_metadata", () => {
    const tokens = storedTokensFromSession({
      access_token: makeJwt({ user_metadata: { tenant_id: "x", patient_id: "y" } }),
      refresh_token: "r",
    });
    expect(tokens.tenantId).toBe("");
    expect(tokens.patientId).toBe("");
  });

  it("clears the bundle when the session is missing (signed out)", async () => {
    await storeTokensExpiringIn(3600);
    await syncTokensFromSession(null);
    expect(await getGatewayTokens()).toBeNull();
  });

  it("clears the bundle when the session has no refresh token", async () => {
    await storeTokensExpiringIn(3600);
    await syncTokensFromSession({ access_token: "a", refresh_token: "" });
    expect(await getGatewayTokens()).toBeNull();
  });
});

describe("isAuthError", () => {
  it("returns true for TOKEN_EXPIRED", () => {
    expect(isAuthError(new TokenError("x", "TOKEN_EXPIRED"))).toBe(true);
  });
  it("returns true for UNAUTHORIZED", () => {
    expect(isAuthError(new TokenError("x", "UNAUTHORIZED"))).toBe(true);
  });
  it("returns true for REFRESH_FAILED", () => {
    expect(isAuthError(new TokenError("x", "REFRESH_FAILED"))).toBe(true);
  });
  it("returns false for other TokenError codes", () => {
    expect(isAuthError(new TokenError("x", "NETWORK_ERROR"))).toBe(false);
  });
  it("returns false for non-TokenError", () => {
    expect(isAuthError(new Error("random"))).toBe(false);
  });
});
