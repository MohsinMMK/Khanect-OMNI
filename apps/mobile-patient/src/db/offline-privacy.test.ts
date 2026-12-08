import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const asyncStorage = vi.hoisted(() => ({
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}));

const sqlite = vi.hoisted(() => {
  const store = new Map<string, string>();
  return {
    store,
    openDatabaseAsync: vi.fn().mockResolvedValue({
      execAsync: vi.fn().mockResolvedValue(undefined),
      getFirstAsync: vi.fn().mockImplementation((_sql: string, params: unknown[]) => {
        const key = params[0] as string;
        const value = store.get(key);
        return Promise.resolve(value ? { value } : null);
      }),
      runAsync: vi.fn().mockImplementation((_sql: string, params: unknown[]) => {
        store.set(params[0] as string, params[1] as string);
        return Promise.resolve({ changes: 1 });
      }),
    }),
  };
});

vi.mock("@react-native-async-storage/async-storage", () => ({ default: asyncStorage }));
vi.mock("expo-sqlite", () => ({ openDatabaseAsync: sqlite.openDatabaseAsync }));
vi.mock("expo-crypto", () => ({ randomUUID: () => "test-db-key" }));
vi.mock("expo-secure-store", () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: "WHEN_UNLOCKED_THIS_DEVICE_ONLY",
  getItemAsync: vi.fn().mockResolvedValue(null),
  setItemAsync: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("./database", () => ({ initializePatientDatabase: vi.fn() }));

describe("patient offline privacy repositories", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    sqlite.store.clear();
  });

  it("stores appointment cache in encrypted SQLite and removes old plaintext AsyncStorage data", async () => {
    const repo = await import("./appointmentRepository");

    await repo.upsertAppointmentsFromRemote([
      {
        id: "appt-1",
        providerName: "Dr Rao",
        specialty: "Cardiology",
        scheduledAt: "2026-01-01T10:00:00Z",
        status: "scheduled",
        reason: "chest pain",
        notes: "private note",
      },
    ]);

    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    expect(asyncStorage.removeItem).toHaveBeenCalledWith("@mobile-patient/db/appointments/v1");
    expect(sqlite.store.has("@mobile-patient/db/appointments/v1")).toBe(true);
    await expect(repo.getCachedAppointmentById("appt-1")).resolves.toMatchObject({
      providerName: "Dr Rao",
      reason: "chest pain",
      notes: "private note",
    });
  });

  it("stores sync queue in encrypted SQLite so replay payload survives readback without plaintext persistence", async () => {
    const queue = await import("./syncQueue");

    const item = await queue.enqueueCreateScheduleEventSync("local-1", {
      providerId: "provider-1",
      scheduledAt: "2026-01-01T10:00:00Z",
      reason: "private reason",
      notes: "private notes",
      durationMinutes: 30,
    });

    expect(item.payload).toMatchObject({
      providerId: "provider-1",
      scheduledAt: "2026-01-01T10:00:00Z",
      reason: "private reason",
    });
    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    expect(asyncStorage.removeItem).toHaveBeenCalledWith("@mobile-patient/db/sync-queue/v1");
    expect(sqlite.store.has("@mobile-patient/db/sync-queue/v1")).toBe(true);

    const pending = await queue.listPendingSyncQueueDue(Date.now());
    expect(pending[0].payload).toMatchObject({
      providerId: "provider-1",
      scheduledAt: "2026-01-01T10:00:00Z",
    });
  });
});
