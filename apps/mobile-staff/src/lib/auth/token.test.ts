import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const clearTokensBaseMock = vi.hoisted(() => vi.fn());

vi.mock("../supabase", () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      refreshSession: vi.fn(),
    },
  },
}));

vi.mock("react-native", () => ({
  Platform: { OS: "ios" },
}));

vi.mock("./token-storage", () => ({
  TokenStorageError: class TokenStorageError extends Error {},
  clearTokens: clearTokensBaseMock,
  getAccessToken: vi.fn(),
  getStoredTokens: vi.fn(),
  hasValidTokens: vi.fn(),
  shouldRefreshToken: vi.fn(),
  storeTokens: vi.fn(),
}));

describe("token clearTokens", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it("delegates to token-storage clearTokens", async () => {
    clearTokensBaseMock.mockResolvedValue(undefined);

    const { clearTokens } = await import("./token");

    await expect(clearTokens()).resolves.toBeUndefined();
    expect(clearTokensBaseMock).toHaveBeenCalledTimes(1);
  });
});
