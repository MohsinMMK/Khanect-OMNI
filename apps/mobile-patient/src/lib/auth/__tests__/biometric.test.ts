import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import type { Session } from "@supabase/supabase-js";

// ---- Mocks ----

const secureStoreMap = new Map<string, { value: string; requireAuth?: boolean }>();

let enrolledAsyncResult = true;
let authenticateAsyncResult = { success: true };
let storedTokens: {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  issuedAt: number;
  tenantId: string;
} | null = null;

const mockSetBiometricEnabled = vi.hoisted(() => vi.fn());
const mockSetSession = vi.hoisted(() => vi.fn());

vi.mock("expo-secure-store", () => ({
  setItemAsync: vi.fn(
    async (key: string, value: string, options?: { requireAuthentication?: boolean }) => {
      secureStoreMap.set(key, { value, requireAuth: options?.requireAuthentication });
    },
  ),
  getItemAsync: vi.fn(async (key: string) => {
    const entry = secureStoreMap.get(key);
    return entry?.value ?? null;
  }),
  deleteItemAsync: vi.fn(async (key: string) => {
    secureStoreMap.delete(key);
  }),
}));

vi.mock("expo-local-authentication", () => ({
  isEnrolledAsync: vi.fn(async () => enrolledAsyncResult),
  authenticateAsync: vi.fn(async () => authenticateAsyncResult),
}));

vi.mock("expo-crypto", () => ({
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  digestStringAsync: vi.fn(async (_algorithm: string, input: string) => {
    // Deterministic hex-like hash for testing
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = ((hash << 5) - hash + input.charCodeAt(i)) | 0;
    }
    return `hash_${Math.abs(hash).toString(16).padStart(8, "0")}_${input.length}`;
  }),
}));

vi.mock("expo-device", () => ({
  deviceId: "test-device-abc123",
  osInternalBuildId: "os-build-xyz",
}));

vi.mock("../../../stores/authStore", () => ({
  useAuthStore: {
    getState: () => ({
      setBiometricEnabled: mockSetBiometricEnabled,
    }),
  },
}));

vi.mock("../token-storage", () => ({
  getStoredTokens: vi.fn(async () => storedTokens),
}));

vi.mock("../../supabase", () => ({
  supabase: {
    auth: {
      setSession: mockSetSession,
    },
  },
}));

// Import the module under test AFTER mocks
import {
  enrollBiometricCredential,
  authenticateWithBiometric,
  revokeBiometricCredential,
  isBiometricEnrolled,
  BiometricError,
} from "../biometric";

describe("biometric.ts", () => {
  beforeEach(() => {
    secureStoreMap.clear();
    enrolledAsyncResult = true;
    authenticateAsyncResult = { success: true };
    storedTokens = null;
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ── enrollBiometricCredential ──

  describe("enrollBiometricCredential", () => {
    it("stores hash with requireAuthentication true", async () => {
      const session: Partial<Session> = { refresh_token: "rt-1" };
      await enrollBiometricCredential(session as Session);

      const tokenEntry = secureStoreMap.get("biometric.device_token");
      expect(tokenEntry).toBeDefined();
      expect(tokenEntry?.requireAuth).toBe(true);
      expect(typeof tokenEntry?.value).toBe("string");
      expect(tokenEntry?.value).toMatch(/^hash_/);
    });

    it("stores metadata with deviceId and enrolledAt", async () => {
      const before = Date.now();
      const session: Partial<Session> = { refresh_token: "rt-2" };
      await enrollBiometricCredential(session as Session);
      const after = Date.now();

      const metaEntry = secureStoreMap.get("biometric.device_meta");
      expect(metaEntry).toBeDefined();
      const meta = JSON.parse(metaEntry!.value);
      expect(meta.deviceId).toBe("test-device-abc123");
      expect(meta.enrolledAt).toBeGreaterThanOrEqual(before);
      expect(meta.enrolledAt).toBeLessThanOrEqual(after);
    });

    it("throws BiometricError NO_REFRESH_TOKEN when refresh_token missing", async () => {
      const session: Partial<Session> = { refresh_token: undefined };
      await expect(enrollBiometricCredential(session as Session)).rejects.toThrow(
        new BiometricError("No refresh token available for enrollment", "NO_REFRESH_TOKEN"),
      );
    });

    it("throws BiometricError HASH_FAILED when digestStringAsync throws during enrollment", async () => {
      const { digestStringAsync } = await import("expo-crypto");
      const mockedDigest = vi.mocked(digestStringAsync);
      mockedDigest.mockRejectedValueOnce(new Error("crypto error"));

      const session: Partial<Session> = { refresh_token: "rt-hash-fail" };
      await expect(enrollBiometricCredential(session as Session)).rejects.toThrow(
        new BiometricError("Failed to generate device token hash", "HASH_FAILED"),
      );
    });

    it("throws BiometricError STORE_FAILED when setItemAsync throws for token during enrollment", async () => {
      const { setItemAsync } = await import("expo-secure-store");
      const mockedSetItem = vi.mocked(setItemAsync);
      mockedSetItem.mockImplementation(async (key: string, value: string, options?: object) => {
        if (key === "biometric.device_token") {
          throw new Error("store error");
        }
        secureStoreMap.set(key, { value, requireAuth: (options as any)?.requireAuthentication });
      });

      try {
        const session: Partial<Session> = { refresh_token: "rt-store-fail" };
        await expect(enrollBiometricCredential(session as Session)).rejects.toThrow(
          new BiometricError("Failed to store biometric device token", "STORE_FAILED"),
        );
      } finally {
        mockedSetItem.mockRestore();
      }
    });

    it("rolls back token storage when metadata storage fails", async () => {
      const { setItemAsync } = await import("expo-secure-store");
      const originalSetItemAsync = setItemAsync as ReturnType<typeof vi.fn>;

      // First call (token) succeeds, second call (meta) fails
      let callCount = 0;
      originalSetItemAsync.mockImplementation(
        async (key: string, value: string, options?: object) => {
          callCount++;
          if (callCount === 2 && key === "biometric.device_meta") {
            throw new Error("Meta store failure");
          }
          secureStoreMap.set(key, { value, requireAuth: (options as any)?.requireAuthentication });
        },
      );

      const session: Partial<Session> = { refresh_token: "rt-3" };
      await expect(enrollBiometricCredential(session as Session)).rejects.toThrow(
        new BiometricError("Failed to store biometric metadata", "STORE_FAILED"),
      );

      // Token should have been rolled back
      expect(secureStoreMap.has("biometric.device_token")).toBe(false);
      expect(secureStoreMap.has("biometric.device_meta")).toBe(false);

      // Restore original behavior
      originalSetItemAsync.mockRestore?.();
    });
  });

  // ── authenticateWithBiometric ──

  describe("authenticateWithBiometric", () => {
    it("returns session on success path", async () => {
      const refreshToken = "rt-success";
      const session: Partial<Session> = { refresh_token: refreshToken };
      await enrollBiometricCredential(session as Session);

      storedTokens = {
        accessToken: "at-1",
        refreshToken,
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      const restoredSession: Partial<Session> = {
        access_token: "at-restored",
        refresh_token: refreshToken,
      };
      mockSetSession.mockResolvedValueOnce({ data: { session: restoredSession }, error: null });

      const result = await authenticateWithBiometric();
      expect(result).not.toBeNull();
      expect(result?.access_token).toBe("at-restored");
      expect(mockSetSession).toHaveBeenCalledWith({
        access_token: "at-1",
        refresh_token: refreshToken,
      });
    });

    it("falls back to getDeviceId when metadata JSON is corrupted", async () => {
      const refreshToken = "rt-corrupt-meta";
      const session: Partial<Session> = { refresh_token: refreshToken };
      await enrollBiometricCredential(session as Session);

      // Corrupt the metadata
      secureStoreMap.set("biometric.device_meta", { value: "not-json", requireAuth: false });

      storedTokens = {
        accessToken: "at-5",
        refreshToken,
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      const restoredSession: Partial<Session> = {
        access_token: "at-restored-meta",
        refresh_token: refreshToken,
      };
      mockSetSession.mockResolvedValueOnce({ data: { session: restoredSession }, error: null });

      const result = await authenticateWithBiometric();
      expect(result).not.toBeNull();
    });

    it("returns null when biometric auth prompt fails", async () => {
      enrolledAsyncResult = true;
      authenticateAsyncResult = { success: false };

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("auto-revokes and returns null when enrollment changes (enrolled=false but hasStoredToken=true)", async () => {
      // First enroll
      const session: Partial<Session> = { refresh_token: "rt-revoke-test" };
      await enrollBiometricCredential(session as Session);
      expect(await isBiometricEnrolled()).toBe(true);

      // Now simulate user removed biometric enrollment
      enrolledAsyncResult = false;

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
      expect(await isBiometricEnrolled()).toBe(false);
    });

    it("returns null when no stored token exists", async () => {
      enrolledAsyncResult = true;
      // nothing enrolled
      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("returns null when not enrolled and no token stored", async () => {
      enrolledAsyncResult = false;
      // nothing enrolled
      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("returns null when stored tokens are missing and revokes credential", async () => {
      const session: Partial<Session> = { refresh_token: "rt-no-tokens" };
      await enrollBiometricCredential(session as Session);
      storedTokens = null;

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
      expect(await isBiometricEnrolled()).toBe(false);
    });

    it("returns null when hash mismatch occurs and revokes credential", async () => {
      const session: Partial<Session> = { refresh_token: "rt-mismatch" };
      await enrollBiometricCredential(session as Session);

      // Stored tokens have a different refresh token, causing hash mismatch
      storedTokens = {
        accessToken: "at-2",
        refreshToken: "different-rt",
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
      expect(await isBiometricEnrolled()).toBe(false);
    });

    it("returns null when setSession returns error", async () => {
      const refreshToken = "rt-session-fail";
      const session: Partial<Session> = { refresh_token: refreshToken };
      await enrollBiometricCredential(session as Session);

      storedTokens = {
        accessToken: "at-3",
        refreshToken,
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      mockSetSession.mockResolvedValueOnce({
        data: { session: null },
        error: new Error("session error"),
      });

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("returns null when digestStringAsync throws during authentication", async () => {
      const { digestStringAsync } = await import("expo-crypto");
      const mockedDigest = vi.mocked(digestStringAsync);

      const session: Partial<Session> = { refresh_token: "rt-digest-auth-fail" };
      await enrollBiometricCredential(session as Session);

      storedTokens = {
        accessToken: "at-4",
        refreshToken: "rt-digest-auth-fail",
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      // Make the next digestStringAsync call throw (during authentication)
      mockedDigest.mockRejectedValueOnce(new Error("digest auth error"));

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
    });

    it("returns null when getItemAsync throws (e.g. user cancels biometric prompt)", async () => {
      const { getItemAsync } = await import("expo-secure-store");
      const originalGetItemAsync = getItemAsync as ReturnType<typeof vi.fn>;

      // Enroll first
      const session: Partial<Session> = { refresh_token: "rt-throw" };
      await enrollBiometricCredential(session as Session);

      // Simulate getItemAsync throwing on token read (requireAuthentication cancellation)
      originalGetItemAsync.mockImplementation(async (key: string) => {
        if (key === "biometric.device_token") {
          throw new Error("User cancelled biometric prompt");
        }
        const entry = secureStoreMap.get(key);
        return entry?.value ?? null;
      });

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();

      originalGetItemAsync.mockRestore?.();
    });
  });

  // ── revokeBiometricCredential ──

  describe("revokeBiometricCredential", () => {
    it("deletes SecureStore keys for token and meta", async () => {
      const session: Partial<Session> = { refresh_token: "rt-revoke" };
      await enrollBiometricCredential(session as Session);
      expect(secureStoreMap.has("biometric.device_token")).toBe(true);
      expect(secureStoreMap.has("biometric.device_meta")).toBe(true);

      await revokeBiometricCredential();

      expect(secureStoreMap.has("biometric.device_token")).toBe(false);
      expect(secureStoreMap.has("biometric.device_meta")).toBe(false);
    });

    it("sets biometricEnabled false in auth store", async () => {
      await revokeBiometricCredential();
      expect(mockSetBiometricEnabled).toHaveBeenCalledWith(false);
    });

    it("does not throw when auth store is not initialized", async () => {
      const { useAuthStore } = await import("../../../stores/authStore");
      const originalGetState = useAuthStore.getState;
      useAuthStore.getState = () => {
        throw new Error("Store not initialized");
      };

      await expect(revokeBiometricCredential()).resolves.not.toThrow();

      useAuthStore.getState = originalGetState;
    });
  });

  // ── isBiometricEnrolled ──

  describe("isBiometricEnrolled", () => {
    it("returns true when token exists in SecureStore", async () => {
      const session: Partial<Session> = { refresh_token: "rt-check" };
      await enrollBiometricCredential(session as Session);

      const result = await isBiometricEnrolled();
      expect(result).toBe(true);
    });

    it("returns false when token is absent", async () => {
      const result = await isBiometricEnrolled();
      expect(result).toBe(false);
    });

    it("returns false when getItemAsync throws", async () => {
      const { getItemAsync } = await import("expo-secure-store");
      const originalGetItemAsync = getItemAsync as ReturnType<typeof vi.fn>;

      originalGetItemAsync.mockRejectedValueOnce(new Error("SecureStore locked"));

      const result = await isBiometricEnrolled();
      expect(result).toBe(false);

      originalGetItemAsync.mockRestore?.();
    });
  });

  // ── Hash validation ──

  describe("hash validation", () => {
    it("authenticate recomputes hash and validates against stored", async () => {
      const refreshToken = "rt-hash-val";
      const session: Partial<Session> = { refresh_token: refreshToken };
      await enrollBiometricCredential(session as Session);

      storedTokens = {
        accessToken: "at-hash",
        refreshToken,
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      const restoredSession: Partial<Session> = {
        access_token: "at-restored-hash",
        refresh_token: refreshToken,
      };
      mockSetSession.mockResolvedValueOnce({ data: { session: restoredSession }, error: null });

      const result = await authenticateWithBiometric();
      expect(result).not.toBeNull();

      // Verify digestStringAsync was called with the correct combined input
      const { digestStringAsync } = await import("expo-crypto");
      expect(digestStringAsync).toHaveBeenCalledWith(
        "SHA-256",
        refreshToken + "test-device-abc123",
      );
    });

    it("rejects when recomputed hash does not match stored hash", async () => {
      const session: Partial<Session> = { refresh_token: "rt-hash-orig" };
      await enrollBiometricCredential(session as Session);

      // Tamper with stored hash to simulate corruption
      secureStoreMap.set("biometric.device_token", { value: "tampered-hash", requireAuth: true });

      storedTokens = {
        accessToken: "at-tamper",
        refreshToken: "rt-hash-orig",
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      const result = await authenticateWithBiometric();
      expect(result).toBeNull();
      // Credential should be revoked on mismatch
      expect(await isBiometricEnrolled()).toBe(false);
    });
  });

  // ── Device ID extraction ──

  describe("device ID extraction", () => {
    it("uses expo-device deviceId correctly in enrollment", async () => {
      const session: Partial<Session> = { refresh_token: "rt-device" };
      await enrollBiometricCredential(session as Session);

      const metaEntry = secureStoreMap.get("biometric.device_meta");
      const meta = JSON.parse(metaEntry!.value);
      expect(meta.deviceId).toBe("test-device-abc123");

      const { digestStringAsync } = await import("expo-crypto");
      expect(digestStringAsync).toHaveBeenCalledWith("SHA-256", "rt-device" + "test-device-abc123");
    });

    it("falls back to osInternalBuildId when deviceId is undefined", async () => {
      const Device = await import("expo-device");
      (Device as any).deviceId = undefined;

      const session: Partial<Session> = { refresh_token: "rt-fallback" };
      await enrollBiometricCredential(session as Session);

      // Restore for other tests
      (Device as any).deviceId = "test-device-abc123";

      const metaEntry = secureStoreMap.get("biometric.device_meta");
      const meta = JSON.parse(metaEntry!.value);
      expect(meta.deviceId).toBe("os-build-xyz");
    });

    it("falls back to unknown when both deviceId and osInternalBuildId are undefined", async () => {
      const Device = await import("expo-device");
      (Device as any).deviceId = undefined;
      (Device as any).osInternalBuildId = undefined;

      const session: Partial<Session> = { refresh_token: "rt-unknown" };
      await enrollBiometricCredential(session as Session);

      // Restore for other tests
      (Device as any).deviceId = "test-device-abc123";
      (Device as any).osInternalBuildId = "os-build-xyz";

      const metaEntry = secureStoreMap.get("biometric.device_meta");
      const meta = JSON.parse(metaEntry!.value);
      expect(meta.deviceId).toBe("unknown");
    });

    it("falls back to getDeviceId when metadata is missing", async () => {
      const refreshToken = "rt-no-meta";
      const session: Partial<Session> = { refresh_token: refreshToken };
      await enrollBiometricCredential(session as Session);

      // Delete metadata but keep token
      secureStoreMap.delete("biometric.device_meta");

      storedTokens = {
        accessToken: "at-6",
        refreshToken,
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
        issuedAt: Math.floor(Date.now() / 1000),
        tenantId: "t1",
      };

      const restoredSession: Partial<Session> = {
        access_token: "at-restored-no-meta",
        refresh_token: refreshToken,
      };
      mockSetSession.mockResolvedValueOnce({ data: { session: restoredSession }, error: null });

      const result = await authenticateWithBiometric();
      expect(result).not.toBeNull();
    });
  });
});
