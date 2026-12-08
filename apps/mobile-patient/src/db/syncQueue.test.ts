import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const encryptedStore = vi.hoisted(() => new Map<string, string>());

vi.mock("./database", () => ({ initializePatientDatabase: vi.fn() }));
vi.mock("./encryptedOfflineStore", () => ({
  getEncryptedOfflineItem: vi.fn(async (key: string) => encryptedStore.get(key) ?? null),
  setEncryptedOfflineItem: vi.fn(async (key: string, value: string) => {
    encryptedStore.set(key, value);
  }),
  purgeLegacyPlaintextKey: vi.fn(async () => undefined),
}));

async function loadQueue() {
  return import("./syncQueue");
}

describe("patient sync queue stale-processing recovery", () => {
  beforeEach(() => {
    vi.resetModules();
    encryptedStore.clear();
  });

  it("returns items stuck in `processing` to `pending` so they are retried", async () => {
    const queue = await loadQueue();
    const stuck = await queue.enqueueCreateScheduleEventSync("appt-1", {
      providerId: "p1",
      scheduledAt: "x",
    });
    const untouched = await queue.enqueueSetScheduleEventStatusSync("appt-2", {
      status: "cancelled",
    });
    await queue.markSyncQueueItemProcessing(stuck.id);

    // Simulates the state a crashed process leaves behind: never listed again.
    expect((await queue.listPendingSyncQueueDue(Date.now())).map((item) => item.id)).toEqual([
      untouched.id,
    ]);

    await expect(queue.resetStaleProcessingSyncQueueItems()).resolves.toBe(1);

    const pending = await queue.listPendingSyncQueueDue(Date.now());
    expect(pending.map((item) => item.id).sort()).toEqual([stuck.id, untouched.id].sort());
    expect(pending.find((item) => item.id === stuck.id)?.status).toBe("pending");
  });

  it("persists the recovery", async () => {
    const queue = await loadQueue();
    const item = await queue.enqueueCreateScheduleEventSync("appt-1", {
      providerId: "p1",
      scheduledAt: "x",
    });
    await queue.markSyncQueueItemProcessing(item.id);
    await queue.resetStaleProcessingSyncQueueItems();

    vi.resetModules();
    const reloaded = await loadQueue();
    const [persisted] = await reloaded.listPendingSyncQueueDue(Date.now());
    expect(persisted).toMatchObject({ id: item.id, status: "pending", attempts: 0 });
  });

  it("is a no-op (no write) when nothing is stuck", async () => {
    const queue = await loadQueue();
    await queue.enqueueCreateScheduleEventSync("appt-1", { providerId: "p1", scheduledAt: "x" });
    const { setEncryptedOfflineItem } = await import("./encryptedOfflineStore");
    vi.mocked(setEncryptedOfflineItem).mockClear();

    await expect(queue.resetStaleProcessingSyncQueueItems()).resolves.toBe(0);
    expect(setEncryptedOfflineItem).not.toHaveBeenCalled();
  });
});
