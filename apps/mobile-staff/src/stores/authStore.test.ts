import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

type AuthListener = (event: string, session: unknown) => unknown;

const secureStore = vi.hoisted(() => new Map<string, string>());
const authListeners = vi.hoisted(() => [] as AuthListener[]);
const getSessionMock = vi.hoisted(() => vi.fn());
const refreshSessionMock = vi.hoisted(() => vi.fn());
const signInWithPasswordMock = vi.hoisted(() => vi.fn());
const signOutMock = vi.hoisted(() => vi.fn());
const queryClientClearMock = vi.hoisted(() => vi.fn());

vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(async (key: string, value: string) => {
    secureStore.set(key, value);
  }),
  getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
  deleteItemAsync: vi.fn(async (key: string) => {
    secureStore.delete(key);
  }),
}));

vi.mock("../lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: getSessionMock,
      onAuthStateChange: vi.fn((listener: AuthListener) => {
        authListeners.push(listener);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
      refreshSession: refreshSessionMock,
      signInWithPassword: signInWithPasswordMock,
      signOut: signOutMock,
    },
  },
}));

vi.mock("../lib/query-client", () => ({
  queryClient: { clear: queryClientClearMock },
}));

function makeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  return `${header}.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.sig`;
}

const ACCESS_TOKEN = makeJwt({
  sub: "user-1",
  role: "authenticated",
  app_metadata: { tenant_id: "tenant-1", staff_id: "staff-1", role: "provider" },
  // Must be ignored: user_metadata is user-editable.
  user_metadata: { tenant_id: "attacker-tenant", staff_id: "someone-else", role: "super_admin" },
});

function createSession(accessToken = ACCESS_TOKEN) {
  return {
    access_token: accessToken,
    refresh_token: "refresh-token",
    expires_at: 4_242_424_242,
    expires_in: 3600,
    user: {
      id: "user-1",
      user_metadata: { tenant_id: "attacker-tenant" },
      app_metadata: { tenant_id: "tenant-1" },
    },
  };
}

async function loadModules() {
  const store = await import("./authStore");
  const token = await import("../lib/auth/token");
  return { useAuthStore: store.useAuthStore, token };
}

describe("useAuthStore", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    secureStore.clear();
    authListeners.length = 0;
    getSessionMock.mockResolvedValue({ data: { session: null } });
    signOutMock.mockResolvedValue({ error: null });
  });

  it("stores gateway tokens from trusted claims after sign-in succeeds", async () => {
    const session = createSession();
    signInWithPasswordMock.mockResolvedValue({
      data: { session, user: session.user },
      error: null,
    });

    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().signIn("nurse@example.com", "pw");

    await expect(token.getGatewayTokens()).resolves.toEqual({
      accessToken: ACCESS_TOKEN,
      refreshToken: "refresh-token",
      expiresAt: 4_242_424_242,
      issuedAt: expect.any(Number),
      tenantId: "tenant-1",
      staffId: "staff-1",
      role: "provider",
    });
    await expect(token.getValidAccessToken()).resolves.toBe(ACCESS_TOKEN);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().role).toBe("provider");
    expect(useAuthStore.getState().staffId).toBe("staff-1");
  });

  it("never takes tenant, staff or role from user_metadata", async () => {
    const onlyUserMetadata = makeJwt({
      sub: "user-1",
      user_metadata: {
        tenant_id: "attacker-tenant",
        staff_id: "someone-else",
        role: "super_admin",
      },
    });
    const session = createSession(onlyUserMetadata);
    signInWithPasswordMock.mockResolvedValue({
      data: { session, user: session.user },
      error: null,
    });

    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().signIn("nurse@example.com", "pw");

    const stored = await token.getGatewayTokens();
    expect(stored?.tenantId).toBeUndefined();
    expect(stored?.staffId).toBeUndefined();
    expect(stored?.role).toBeUndefined();
    expect(useAuthStore.getState().role).toBeNull();
    expect(useAuthStore.getState().staffId).toBeNull();
  });

  it("hydrates gateway tokens from an existing session during initialization", async () => {
    const session = createSession();
    getSessionMock.mockResolvedValue({ data: { session } });

    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().initializeAuth();

    expect((await token.getGatewayTokens())?.tenantId).toBe("tenant-1");
    expect(useAuthStore.getState().session).toBe(session);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().isLoading).toBe(false);
    expect(useAuthStore.getState().role).toBe("provider");
    expect(useAuthStore.getState().staffId).toBe("staff-1");
  });

  it("awaits token sync inside onAuthStateChange so the bundle exists when the event settles", async () => {
    const { useAuthStore, token } = await loadModules();
    await useAuthStore.getState().initializeAuth();
    expect(authListeners).toHaveLength(1);

    await authListeners[0]!("SIGNED_IN", createSession());
    await expect(token.getValidAccessToken()).resolves.toBe(ACCESS_TOKEN);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    await authListeners[0]!("SIGNED_OUT", null);
    await expect(token.getGatewayTokens()).resolves.toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("registers the auth listener only once", async () => {
    const { useAuthStore } = await loadModules();
    await useAuthStore.getState().initializeAuth();
    await useAuthStore.getState().initializeAuth();
    expect(authListeners).toHaveLength(1);
  });

  it("clears gateway tokens and the query cache on sign-out", async () => {
    const { useAuthStore, token } = await loadModules();
    await token.syncTokensFromSession(createSession());
    useAuthStore.setState({
      user: { id: "user-1" } as never,
      session: createSession() as never,
      isAuthenticated: true,
      isLoading: false,
      role: "provider",
      staffId: "staff-1",
      biometricEnabled: true,
    });

    await useAuthStore.getState().signOut();

    expect(signOutMock).toHaveBeenCalledTimes(1);
    await expect(token.getGatewayTokens()).resolves.toBeNull();
    expect(queryClientClearMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().session).toBeNull();
    expect(useAuthStore.getState().role).toBeNull();
    expect(useAuthStore.getState().staffId).toBeNull();
    expect(useAuthStore.getState().biometricEnabled).toBe(false);
  });

  it("still signs out locally and clears caches when the server sign-out fails (offline)", async () => {
    signOutMock
      .mockResolvedValueOnce({ error: { name: "AuthRetryableFetchError", status: 0 } })
      .mockResolvedValueOnce({ error: null });

    const { useAuthStore } = await loadModules();
    await useAuthStore.getState().signOut();

    expect(signOutMock).toHaveBeenNthCalledWith(2, { scope: "local" });
    expect(queryClientClearMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
