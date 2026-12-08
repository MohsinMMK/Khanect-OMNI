import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const secureStore = vi.hoisted(() => ({
  setItemAsync: vi.fn(),
  getItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: "WHEN_UNLOCKED_THIS_DEVICE_ONLY",
}));

vi.mock("expo-secure-store", () => secureStore);

describe("patient token-storage hardening", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("stores session bundle with explicit SecureStore options", async () => {
    const { storeTokens } = await import("./token-storage");
    const tokens = {
      accessToken: "access",
      refreshToken: "refresh",
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      issuedAt: Math.floor(Date.now() / 1000),
      tenantId: "tenant-1",
      patientId: "patient-1",
    };

    await storeTokens(tokens);

    expect(secureStore.setItemAsync).toHaveBeenCalledWith(
      "auth.session_bundle",
      JSON.stringify(tokens),
      expect.objectContaining({
        keychainAccessible: "WHEN_UNLOCKED_THIS_DEVICE_ONLY",
        requireAuthentication: false,
      }),
    );
  });

  it("clears all known legacy patient keys", async () => {
    const { clearTokens } = await import("./token-storage");

    await clearTokens();

    for (const key of [
      "auth.session_bundle",
      "auth.access_token",
      "auth.refresh_token",
      "auth.token_expiry",
      "auth.token_issued_at",
      "auth.session_data",
      "khanect.access_token",
      "khanect.refresh_token",
      "khanect.session_data",
    ]) {
      expect(secureStore.deleteItemAsync).toHaveBeenCalledWith(key);
    }
  });

  it("does not migrate incomplete legacy metadata into an empty-token bundle", async () => {
    secureStore.getItemAsync
      .mockResolvedValueOnce(null) // atomic bundle
      .mockResolvedValueOnce(null) // auth access
      .mockResolvedValueOnce(null) // auth refresh
      .mockResolvedValueOnce(String(Math.floor(Date.now() / 1000) + 3600))
      .mockResolvedValueOnce(String(Math.floor(Date.now() / 1000)));

    const { getStoredTokens } = await import("./token-storage");

    await expect(getStoredTokens()).resolves.toBeNull();
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith("auth.token_expiry");
  });

  it("migrates khanect legacy session expiry and patient metadata", async () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    secureStore.getItemAsync
      .mockResolvedValueOnce(null) // atomic bundle
      .mockResolvedValueOnce(null) // auth access
      .mockResolvedValueOnce(null) // auth refresh
      .mockResolvedValueOnce(null) // auth expiry
      .mockResolvedValueOnce(null) // auth issued at
      .mockResolvedValueOnce("legacy-access") // khanect access
      .mockResolvedValueOnce("legacy-refresh") // khanect refresh
      .mockResolvedValueOnce(
        JSON.stringify({
          expires_at: expiresAt,
          user: {
            id: "patient-1",
            app_metadata: { tenant_id: "tenant-1" },
          },
        }),
      );

    const { getStoredTokens } = await import("./token-storage");

    await expect(getStoredTokens()).resolves.toMatchObject({
      accessToken: "legacy-access",
      refreshToken: "legacy-refresh",
      expiresAt,
      tenantId: "tenant-1",
      patientId: "patient-1",
    });
  });
});
