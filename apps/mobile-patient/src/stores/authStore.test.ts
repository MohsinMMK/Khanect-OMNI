import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

type AuthListener = (event: string, session: unknown) => unknown;

const secureStore = vi.hoisted(() => new Map<string, string>());
const authListeners = vi.hoisted(() => [] as AuthListener[]);
const getSessionMock = vi.hoisted(() => vi.fn());
const signInWithPasswordMock = vi.hoisted(() => vi.fn());
const signOutMock = vi.hoisted(() => vi.fn());
const queryClientClearMock = vi.hoisted(() => vi.fn());
const unregisterDevicePushTokenMock = vi.hoisted(() => vi.fn());

vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));

vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(async (key: string, value: string) => {
    secureStore.set(key, value);
  }),
  getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
  deleteItemAsync: vi.fn(async (key: string) => {
    secureStore.delete(key);
  }),
}));

/**
 * Mirrors supabase-js: listeners registered via onAuthStateChange are awaited
 * before signInWithPassword resolves.
 */
async function notifyListeners(event: string, session: unknown): Promise<void> {
  await Promise.all(authListeners.map((listener) => listener(event, session)));
}

vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: getSessionMock,
      onAuthStateChange: vi.fn((listener: AuthListener) => {
        authListeners.push(listener);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      signInWithPassword: signInWithPasswordMock,
      signOut: signOutMock,
    },
  },
}));

vi.mock("../lib/query-client", () => ({
  queryClient: { clear: queryClientClearMock },
}));

vi.mock("../lib/push", () => ({
  unregisterDevicePushToken: unregisterDevicePushTokenMock,
}));

const PATIENT_ID = "7d1f2a3b-4c5d-4e6f-8a9b-0c1d2e3f4a5b";

function makeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  return `${header}.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.sig`;
}

const ACCESS_TOKEN = makeJwt({
  sub: "user-1",
  app_metadata: { tenant_id: "tenant-1", patient_id: PATIENT_ID },
  user_metadata: { tenant_id: "attacker-tenant", patient_id: "someone-else" },
});

function createSession(accessToken = ACCESS_TOKEN) {
  return {
    access_token: accessToken,
    refresh_token: "refresh-token",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    expires_in: 3600,
    user: {
      id: "user-1",
      app_metadata: { patient_id: PATIENT_ID },
      user_metadata: { patient_id: "someone-else" },
    },
  };
}

async function loadModules() {
  const store = await import("./authStore");
  const token = await import("../lib/auth/token");
  return { useAuthStore: store.useAuthStore, token };
}

describe("patient useAuthStore", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    secureStore.clear();
    authListeners.length = 0;
    getSessionMock.mockResolvedValue({ data: { session: null } });
    signOutMock.mockResolvedValue({ error: null });
    signInWithPasswordMock.mockImplementation(async () => {
      const session = createSession();
      await notifyListeners("SIGNED_IN", session);
      return { data: { session, user: session.user }, error: null };
    });
  });

  it("makes the access token available to API clients right after sign-in", async () => {
    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().initializeAuth();

    // Before sign-in there is no token for the tRPC / REST / voice clients.
    await expect(token.getValidAccessToken()).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    // Same call the login screen makes.
    const { supabase } = await import("../lib/supabase");
    await supabase.auth.signInWithPassword({ email: "patient@example.com", password: "pw" });

    await expect(token.getValidAccessToken()).resolves.toBe(ACCESS_TOKEN);
    await expect(token.buildAuthHeaders()).resolves.toMatchObject({
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    });
    await expect(token.getTenantId()).resolves.toBe("tenant-1");
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().patientId).toBe(PATIENT_ID);
  });

  it("hydrates the token bundle from a persisted session on startup", async () => {
    getSessionMock.mockResolvedValue({ data: { session: createSession() } });

    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().initializeAuth();

    await expect(token.getValidAccessToken()).resolves.toBe(ACCESS_TOKEN);
    expect(useAuthStore.getState().isLoading).toBe(false);
    expect(useAuthStore.getState().patientId).toBe(PATIENT_ID);
  });

  it("updates the bundle on TOKEN_REFRESHED and clears it on SIGNED_OUT", async () => {
    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().initializeAuth();

    const refreshedToken = makeJwt({
      app_metadata: { tenant_id: "tenant-1", patient_id: PATIENT_ID },
      v: 2,
    });
    await notifyListeners("TOKEN_REFRESHED", createSession(refreshedToken));
    await expect(token.getValidAccessToken()).resolves.toBe(refreshedToken);

    await notifyListeners("SIGNED_OUT", null);
    await expect(token.getGatewayTokens()).resolves.toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().patientId).toBeNull();
  });

  it("never takes the patient id from user_metadata", async () => {
    const sessionWithoutTrustedClaims = {
      ...createSession(makeJwt({ user_metadata: { patient_id: "someone-else" } })),
      user: { id: "user-1", app_metadata: {}, user_metadata: { patient_id: "someone-else" } },
    };
    getSessionMock.mockResolvedValue({ data: { session: sessionWithoutTrustedClaims } });

    const { useAuthStore } = await loadModules();
    await useAuthStore.getState().initializeAuth();

    expect(useAuthStore.getState().patientId).toBeNull();
  });

  it("registers the auth listener only once", async () => {
    const { useAuthStore } = await loadModules();
    await useAuthStore.getState().initializeAuth();
    await useAuthStore.getState().initializeAuth();
    expect(authListeners).toHaveLength(1);
  });

  it("clears tokens, the query cache and auth state on sign-out", async () => {
    const { useAuthStore, token } = await loadModules();
    await token.syncTokensFromSession(createSession());
    useAuthStore.setState({
      session: createSession() as never,
      user: { id: "user-1" } as never,
      isAuthenticated: true,
      patientId: PATIENT_ID,
      biometricEnabled: true,
      biometricConsentGiven: true,
    });

    await useAuthStore.getState().signOut();

    expect(unregisterDevicePushTokenMock).toHaveBeenCalledWith(ACCESS_TOKEN);
    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(queryClientClearMock).toHaveBeenCalledTimes(1);
    await expect(token.getGatewayTokens()).resolves.toBeNull();
    expect(useAuthStore.getState()).toMatchObject({
      session: null,
      user: null,
      isAuthenticated: false,
      patientId: null,
      biometricEnabled: false,
      biometricConsentGiven: false,
    });
  });

  it("falls back to a local sign-out when the server sign-out fails", async () => {
    signOutMock
      .mockResolvedValueOnce({ error: { name: "AuthRetryableFetchError", status: 0 } })
      .mockResolvedValueOnce({ error: null });

    const { useAuthStore } = await loadModules();
    await useAuthStore.getState().signOut();

    expect(signOutMock).toHaveBeenNthCalledWith(2, { scope: "local" });
    expect(queryClientClearMock).toHaveBeenCalledTimes(1);
  });
});
