import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const secureStore = vi.hoisted(() => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: "WHEN_UNLOCKED_THIS_DEVICE_ONLY",
}));
const asyncStorage = vi.hoisted(() => ({
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}));

vi.mock("expo-secure-store", () => secureStore);
vi.mock("@react-native-async-storage/async-storage", () => ({ default: asyncStorage }));

const PATIENT_ID = "7d1f2a3b-4c5d-4e6f-8a9b-0c1d2e3f4a5b";
// Same character class expo-secure-store enforces natively.
const SECURE_STORE_KEY_RE = /^[\w.-]+$/;

describe("secureCache", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    secureStore.deleteItemAsync.mockResolvedValue(undefined);
    secureStore.setItemAsync.mockResolvedValue(undefined);
    asyncStorage.removeItem.mockResolvedValue(undefined);
  });

  describe("buildPhiCacheKey", () => {
    it("builds dot-separated keys that SecureStore accepts for every scope", async () => {
      const { buildPhiCacheKey, toSecureStoreKey, PHI_CACHE_SCOPES } =
        await import("./secureCache");

      for (const scope of PHI_CACHE_SCOPES) {
        const key = buildPhiCacheKey(scope, PATIENT_ID);
        expect(key).toBe(`${scope}.${PATIENT_ID}`);
        expect(key).toMatch(SECURE_STORE_KEY_RE);
        expect(toSecureStoreKey(key!)).toBe(`phi.${scope}.${PATIENT_ID}`);
        expect(toSecureStoreKey(key!)).toMatch(SECURE_STORE_KEY_RE);
      }
    });

    it('never builds a key without a patient (no shared "anonymous" PHI cache)', async () => {
      const { buildPhiCacheKey } = await import("./secureCache");

      expect(buildPhiCacheKey("vitals", null)).toBeNull();
      expect(buildPhiCacheKey("vitals", undefined)).toBeNull();
      expect(buildPhiCacheKey("vitals", "")).toBeNull();
    });

    it("rejects patient ids containing characters SecureStore cannot store", async () => {
      const { buildPhiCacheKey } = await import("./secureCache");

      expect(buildPhiCacheKey("labs", "pat:1")).toBeNull();
      expect(buildPhiCacheKey("labs", "pat/1")).toBeNull();
      expect(buildPhiCacheKey("labs", "pat 1")).toBeNull();
    });
  });

  it("writes small PHI only to SecureStore with a valid key and explicit options", async () => {
    const { buildPhiCacheKey, setCachedData } = await import("./secureCache");

    await setCachedData(buildPhiCacheKey("vitals", PATIENT_ID)!, { providerName: "Dr Rao" });

    expect(secureStore.setItemAsync).toHaveBeenCalledWith(
      `phi.vitals.${PATIENT_ID}`,
      expect.stringContaining("Dr Rao"),
      expect.objectContaining({
        keychainAccessible: "WHEN_UNLOCKED_THIS_DEVICE_ONLY",
        requireAuthentication: false,
      }),
    );
    const [[storageKey]] = secureStore.setItemAsync.mock.calls;
    expect(storageKey).toMatch(SECURE_STORE_KEY_RE);
    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    // Legacy plaintext copy (old colon-separated key) is purged.
    expect(asyncStorage.removeItem).toHaveBeenCalledWith(`phi:vitals:${PATIENT_ID}`);
  });

  it("round-trips cached data through SecureStore", async () => {
    const { buildPhiCacheKey, getCachedData } = await import("./secureCache");
    secureStore.getItemAsync.mockResolvedValue(
      JSON.stringify({ data: [1, 2], cachedAt: Date.now() }),
    );

    await expect(getCachedData<number[]>(buildPhiCacheKey("labs", PATIENT_ID)!)).resolves.toEqual([
      1, 2,
    ]);
    expect(secureStore.getItemAsync).toHaveBeenCalledWith(
      `phi.labs.${PATIENT_ID}`,
      expect.any(Object),
    );
  });

  it("expires entries older than the TTL", async () => {
    const { buildPhiCacheKey, getCachedData } = await import("./secureCache");
    secureStore.getItemAsync.mockResolvedValue(
      JSON.stringify({ data: [1], cachedAt: Date.now() - 6 * 60 * 1000 }),
    );

    await expect(getCachedData(buildPhiCacheKey("timeline", PATIENT_ID)!)).resolves.toBeNull();
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith(
      `phi.timeline.${PATIENT_ID}`,
      expect.any(Object),
    );
  });

  it("refuses invalid keys without touching SecureStore", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { getCachedData, setCachedData } = await import("./secureCache");

    await setCachedData("vitals:abc", { a: 1 });
    await expect(getCachedData("vitals:abc")).resolves.toBeNull();

    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
    expect(secureStore.getItemAsync).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("refuses oversized PHI plaintext fallback and clears old values", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { buildPhiCacheKey, setCachedData } = await import("./secureCache");

    await setCachedData(buildPhiCacheKey("vitals", PATIENT_ID)!, { notes: "x".repeat(5000) });

    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith(
      `phi.vitals.${PATIENT_ID}`,
      expect.any(Object),
    );
    expect(asyncStorage.removeItem).toHaveBeenCalledWith(`phi:vitals:${PATIENT_ID}`);
    warn.mockRestore();
  });
});
