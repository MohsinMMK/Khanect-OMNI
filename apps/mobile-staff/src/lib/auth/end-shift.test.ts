import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const calls = vi.hoisted(() => [] as string[]);
const mocks = vi.hoisted(() => ({
  alert: vi.fn(),
  signOut: vi.fn(),
  clearTokens: vi.fn(),
  deleteItemAsync: vi.fn(),
  revokeBiometricCredential: vi.fn(),
  setAuthState: vi.fn(),
  queryClientClear: vi.fn(),
  stopStaffSyncWorker: vi.fn(),
  waitForStaffSyncIdle: vi.fn(),
  wipeStaffLocalData: vi.fn(),
}));

function track<T extends (...args: never[]) => unknown>(name: string, fn: T) {
  return (...args: Parameters<T>) => {
    calls.push(name);
    return fn(...args);
  };
}

vi.mock("react-native", () => ({ Alert: { alert: mocks.alert } }));
vi.mock("expo-secure-store", () => ({
  deleteItemAsync: track("deleteConsent", mocks.deleteItemAsync),
}));
vi.mock("../supabase", () => ({
  supabase: { auth: { signOut: track("signOut", mocks.signOut) } },
}));
vi.mock("./token-storage", () => ({ clearTokens: track("clearTokens", mocks.clearTokens) }));
vi.mock("./biometric", () => ({
  revokeBiometricCredential: track("revokeBiometric", mocks.revokeBiometricCredential),
}));
vi.mock("../../stores/authStore", () => ({
  useAuthStore: { setState: track("resetAuthState", mocks.setAuthState) },
}));
vi.mock("../query-client", () => ({
  queryClient: { clear: track("clearQueryCache", mocks.queryClientClear) },
}));
vi.mock("../sync/worker", () => ({
  stopStaffSyncWorker: track("stopSyncWorker", mocks.stopStaffSyncWorker),
  waitForStaffSyncIdle: track("waitForSyncIdle", mocks.waitForStaffSyncIdle),
}));
vi.mock("../../db/reset", () => ({
  wipeStaffLocalData: track("wipeDatabase", mocks.wipeStaffLocalData),
}));

import { confirmEndShift, endShift } from "./end-shift";

describe("endShift", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    calls.length = 0;
    mocks.signOut.mockResolvedValue({ error: null });
    mocks.clearTokens.mockResolvedValue(undefined);
    mocks.deleteItemAsync.mockResolvedValue(undefined);
    mocks.revokeBiometricCredential.mockResolvedValue(undefined);
    mocks.waitForStaffSyncIdle.mockResolvedValue(undefined);
    mocks.wipeStaffLocalData.mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("stops sync, wipes WatermelonDB and the query cache, then signs out and clears credentials", async () => {
    await endShift();

    expect(calls).toEqual([
      "stopSyncWorker",
      "waitForSyncIdle",
      "wipeDatabase",
      "clearQueryCache",
      "signOut",
      "clearTokens",
      "deleteConsent",
      "revokeBiometric",
      "resetAuthState",
    ]);
    expect(mocks.deleteItemAsync).toHaveBeenCalledWith("dpdp.staff_consent_given");
    expect(mocks.setAuthState).toHaveBeenCalledWith(
      expect.objectContaining({
        isAuthenticated: false,
        session: null,
        user: null,
        staffId: null,
        role: null,
      }),
    );
  });

  it("signs out locally when the server sign-out fails (offline ward device)", async () => {
    mocks.signOut
      .mockResolvedValueOnce({ error: { name: "AuthRetryableFetchError", status: 0 } })
      .mockResolvedValueOnce({ error: null });

    await endShift();

    expect(mocks.signOut).toHaveBeenNthCalledWith(2, { scope: "local" });
    expect(mocks.clearTokens).toHaveBeenCalled();
  });

  it("does not report success (or sign out) when the local wipe fails", async () => {
    mocks.wipeStaffLocalData.mockRejectedValue(new Error("disk I/O error"));

    await expect(endShift()).rejects.toThrow("disk I/O error");

    expect(mocks.alert).toHaveBeenCalledWith("End Shift failed", expect.any(String));
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.setAuthState).not.toHaveBeenCalled();
  });
});

describe("confirmEndShift", () => {
  it("warns that unsynced changes are deleted and runs onConfirm from the destructive action", () => {
    const onConfirm = vi.fn();
    confirmEndShift(onConfirm);

    const [title, message, buttons] = mocks.alert.mock.calls.at(-1)!;
    expect(title).toBe("End Shift?");
    expect(message).toMatch(/not synced/);
    const destructive = (buttons as Array<{ style?: string; onPress?: () => void }>).find(
      (button) => button.style === "destructive",
    );
    destructive?.onPress?.();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
