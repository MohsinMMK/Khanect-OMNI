/**
 * Token Storage Tests
 *
 * Tests for secure token storage using Expo SecureStore (atomic blob).
 * Mocks the native module for testing in Node environment.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

// Mock expo-secure-store
vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(),
  getItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

import * as SecureStore from "expo-secure-store";
import {
  storeTokens,
  getStoredTokens,
  getAccessToken,
  getRefreshToken,
  clearTokens,
  hasValidTokens,
  shouldRefreshToken,
  getTokenExpiry,
  storeSessionData,
  getSessionData,
  getTenantId,
  getStaffId,
  type StoredTokens,
  TokenStorageError,
} from "../auth/token-storage";

describe("Token Storage", () => {
  const mockTokens: StoredTokens = {
    accessToken: "test-access-token",
    refreshToken: "test-refresh-token",
    expiresAt: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
    issuedAt: Math.floor(Date.now() / 1000),
    tenantId: "tenant-123",
    staffId: "staff-456",
    role: "provider",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("storeTokens", () => {
    it("should store tokens as a single atomic blob", async () => {
      await storeTokens(mockTokens);

      expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(1);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        "auth.session_bundle",
        JSON.stringify(mockTokens),
        expect.objectContaining({ requireAuthentication: false }),
      );
    });

    it("should throw TokenStorageError on failure", async () => {
      (SecureStore.setItemAsync as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
        new Error("Storage full"),
      );

      await expect(storeTokens(mockTokens)).rejects.toThrow(TokenStorageError);
    });
  });

  describe("getStoredTokens", () => {
    it("should return null when no tokens exist", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getStoredTokens();
      expect(result).toBeNull();
    });

    it("should return stored tokens from atomic blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getStoredTokens();
      expect(result).toEqual(mockTokens);
    });

    it("should migrate legacy keys if atomic blob is missing", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(null) // atomic blob missing
        .mockResolvedValueOnce("legacy-access-token")
        .mockResolvedValueOnce("legacy-refresh-token")
        .mockResolvedValueOnce(String(mockTokens.expiresAt))
        .mockResolvedValueOnce(String(mockTokens.issuedAt))
        .mockResolvedValueOnce(null); // no legacy session data

      const result = await getStoredTokens();
      expect(result).not.toBeNull();
      expect(result?.accessToken).toBe("legacy-access-token");
      expect(result?.refreshToken).toBe("legacy-refresh-token");
    });

    it("should migrate khanect staff legacy session expiry and staff metadata", async () => {
      const expiresAt = Math.floor(Date.now() / 1000) + 3600;
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>)
        .mockResolvedValueOnce(null) // atomic bundle
        .mockResolvedValueOnce(null) // auth access
        .mockResolvedValueOnce(null) // auth refresh
        .mockResolvedValueOnce(null) // auth expiry
        .mockResolvedValueOnce(null) // auth issued at
        .mockResolvedValueOnce("legacy-access") // staff access
        .mockResolvedValueOnce("legacy-refresh") // staff refresh
        .mockResolvedValueOnce(
          JSON.stringify({
            expires_at: expiresAt,
            user: {
              id: "staff-1",
              app_metadata: { tenant_id: "tenant-1", role: "doctor" },
            },
          }),
        );

      const result = await getStoredTokens();
      expect(result).toMatchObject({
        accessToken: "legacy-access",
        refreshToken: "legacy-refresh",
        expiresAt,
        tenantId: "tenant-1",
        staffId: "staff-1",
        role: "doctor",
      });
    });
  });

  describe("getAccessToken", () => {
    it("should return access token from blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getAccessToken();
      expect(result).toBe(mockTokens.accessToken);
    });

    it("should return null when not found", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getAccessToken();
      expect(result).toBeNull();
    });
  });

  describe("getRefreshToken", () => {
    it("should return refresh token from blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getRefreshToken();
      expect(result).toBe(mockTokens.refreshToken);
    });
  });

  describe("getTenantId", () => {
    it("should return tenantId from blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getTenantId();
      expect(result).toBe(mockTokens.tenantId);
    });
  });

  describe("getStaffId", () => {
    it("should return staffId from blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getStaffId();
      expect(result).toBe(mockTokens.staffId);
    });
  });

  describe("clearTokens", () => {
    it("should delete atomic blob and all legacy keys", async () => {
      await clearTokens();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth.session_bundle");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth.access_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth.refresh_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth.token_expiry");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth.token_issued_at");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("auth.session_data");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("khanect.access_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("khanect.refresh_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("khanect.session_data");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("khanect.staff.access_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("khanect.staff.refresh_token");
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("khanect.staff.session_data");
    });

    it("should resolve even if legacy key deletion fails", async () => {
      (SecureStore.deleteItemAsync as ReturnType<typeof vi.fn>).mockImplementation(
        (key: string) => {
          if (key === "auth.refresh_token") {
            return Promise.reject(new Error("storage unavailable"));
          }
          return Promise.resolve();
        },
      );

      await expect(clearTokens()).resolves.toBeUndefined();
    });
  });

  describe("hasValidTokens", () => {
    it("should return true for valid non-expired tokens", async () => {
      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      const tokens = { ...mockTokens, expiresAt: futureExpiry };
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(tokens),
      );

      const result = await hasValidTokens();
      expect(result).toBe(true);
    });

    it("should return false for expired tokens", async () => {
      const pastExpiry = Math.floor(Date.now() / 1000) - 3600;
      const tokens = { ...mockTokens, expiresAt: pastExpiry };
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(tokens),
      );

      const result = await hasValidTokens();
      expect(result).toBe(false);
    });

    it("should return false when no tokens exist", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await hasValidTokens();
      expect(result).toBe(false);
    });

    it("should use 60-second buffer for expiry check", async () => {
      // Token expires in 30 seconds (within 60s buffer)
      const nearExpiry = Math.floor(Date.now() / 1000) + 30;
      const tokens = { ...mockTokens, expiresAt: nearExpiry };
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(tokens),
      );

      const result = await hasValidTokens();
      expect(result).toBe(false);
    });
  });

  describe("shouldRefreshToken", () => {
    it("should return true when token expires within 5 minutes", async () => {
      const expiresIn4Minutes = Math.floor(Date.now() / 1000) + 240;
      const tokens = { ...mockTokens, expiresAt: expiresIn4Minutes };
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(tokens),
      );

      const result = await shouldRefreshToken();
      expect(result).toBe(true);
    });

    it("should return false when token expires after 5 minutes", async () => {
      const expiresIn10Minutes = Math.floor(Date.now() / 1000) + 600;
      const tokens = { ...mockTokens, expiresAt: expiresIn10Minutes };
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(tokens),
      );

      const result = await shouldRefreshToken();
      expect(result).toBe(false);
    });

    it("should return false when no tokens exist", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await shouldRefreshToken();
      expect(result).toBe(false);
    });
  });

  describe("getTokenExpiry", () => {
    it("should return expiry timestamp", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getTokenExpiry();
      expect(result).toBe(mockTokens.expiresAt);
    });

    it("should return null when not found", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getTokenExpiry();
      expect(result).toBeNull();
    });
  });

  describe("storeSessionData / getSessionData", () => {
    it("should merge session data into atomic blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      await storeSessionData({ tenantId: "new-tenant", role: "admin" });

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        "auth.session_bundle",
        expect.stringContaining("new-tenant"),
        expect.objectContaining({ requireAuthentication: false }),
      );
    });

    it("should retrieve session data from blob", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(
        JSON.stringify(mockTokens),
      );

      const result = await getSessionData<typeof mockTokens>();
      expect(result?.tenantId).toBe(mockTokens.tenantId);
      expect(result?.role).toBe(mockTokens.role);
    });

    it("should return null when no session data exists", async () => {
      (SecureStore.getItemAsync as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const result = await getSessionData();
      expect(result).toBeNull();
    });
  });
});
