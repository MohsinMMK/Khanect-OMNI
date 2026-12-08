import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

const syncQueueMocks = vi.hoisted(() => ({
  listPendingSyncQueueDue: vi.fn(),
  markSyncQueueItemProcessing: vi.fn(),
  markSyncQueueItemFailed: vi.fn(),
  replaceSyncQueueEntityId: vi.fn(),
  removeSyncQueueItem: vi.fn(),
  resetStaleProcessingSyncQueueItems: vi.fn(),
}));

vi.mock("../../../db/syncQueue", () => syncQueueMocks);
vi.mock("../../../db/appointmentRepository", () => ({
  getCachedAppointmentById: vi.fn(),
  markAppointmentSynced: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../reconciliationTelemetry", () => ({
  recordPatientReconciliationTelemetryEvent: vi.fn().mockResolvedValue(true),
}));
const createMutate = vi.hoisted(() => vi.fn());
vi.mock("../../trpc/client", () => ({
  mobilePatientTrpcClient: {
    mobile: {
      schedule: { events: { create: { mutate: createMutate }, setStatus: { mutate: vi.fn() } } },
    },
  },
}));

const item = {
  id: "queue-1",
  operation: "create_schedule_event" as const,
  entityType: "schedule_event" as const,
  entityId: "appt-local-1",
  payload: { providerId: "provider-1", scheduledAt: "2026-01-03T09:00:00.000Z" },
  status: "pending" as const,
  attempts: 0,
  createdAt: 1,
  updatedAt: 1,
};

async function loadWorker() {
  return import("../worker");
}

/** Let fire-and-forget drains settle. */
async function flush(): Promise<void> {
  for (let i = 0; i < 10; i += 1) {
    await Promise.resolve();
  }
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("patient sync worker robustness", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    syncQueueMocks.listPendingSyncQueueDue.mockResolvedValue([]);
    syncQueueMocks.resetStaleProcessingSyncQueueItems.mockResolvedValue(0);
    syncQueueMocks.markSyncQueueItemProcessing.mockResolvedValue(undefined);
    syncQueueMocks.markSyncQueueItemFailed.mockResolvedValue(undefined);
    syncQueueMocks.removeSyncQueueItem.mockResolvedValue(undefined);
    syncQueueMocks.replaceSyncQueueEntityId.mockResolvedValue(undefined);
  });

  afterEach(async () => {
    const { stopPatientSyncWorker } = await loadWorker();
    stopPatientSyncWorker();
    vi.restoreAllMocks();
  });

  it("recovers stale `processing` items once, before the first drain of the process", async () => {
    const order: string[] = [];
    syncQueueMocks.resetStaleProcessingSyncQueueItems.mockImplementation(async () => {
      order.push("recover");
      return 2;
    });
    syncQueueMocks.listPendingSyncQueueDue.mockImplementation(async () => {
      order.push("list");
      return [];
    });

    const worker = await loadWorker();
    worker.startPatientSyncWorker(60_000);
    await flush();
    worker.stopPatientSyncWorker();
    worker.startPatientSyncWorker(60_000);
    await flush();

    expect(order).toEqual(["recover", "list", "list"]);
    expect(syncQueueMocks.resetStaleProcessingSyncQueueItems).toHaveBeenCalledTimes(1);
  });

  it("marks the item failed (and does not reject) when markSyncQueueItemProcessing throws", async () => {
    syncQueueMocks.listPendingSyncQueueDue.mockResolvedValue([item]);
    syncQueueMocks.markSyncQueueItemProcessing.mockRejectedValue(new Error("storage locked"));

    const { drainPatientSyncQueue } = await loadWorker();
    await expect(drainPatientSyncQueue()).resolves.toBeUndefined();

    expect(createMutate).not.toHaveBeenCalled();
    expect(syncQueueMocks.markSyncQueueItemFailed).toHaveBeenCalledWith(
      "queue-1",
      "storage locked",
      expect.any(Number),
    );
  });

  it("does not reject when recording the failure also fails", async () => {
    syncQueueMocks.listPendingSyncQueueDue.mockResolvedValue([item]);
    createMutate.mockRejectedValue(new Error("offline"));
    syncQueueMocks.markSyncQueueItemFailed.mockRejectedValue(new Error("storage locked"));

    const { drainPatientSyncQueue } = await loadWorker();
    await expect(drainPatientSyncQueue()).resolves.toBeUndefined();
  });

  it("never leaks an unhandled rejection from the fire-and-forget drain", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    syncQueueMocks.listPendingSyncQueueDue.mockRejectedValue(new Error("storage unavailable"));

    try {
      const worker = await loadWorker();
      worker.startPatientSyncWorker(60_000);
      await flush();

      expect(unhandled).not.toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledWith(
        "[mobile-patient-sync] drain failed",
        expect.any(Error),
      );
    } finally {
      process.off("unhandledRejection", unhandled);
    }
  });

  it("retries stale-item recovery on the next drain if it failed", async () => {
    syncQueueMocks.resetStaleProcessingSyncQueueItems
      .mockRejectedValueOnce(new Error("storage unavailable"))
      .mockResolvedValueOnce(1);

    const worker = await loadWorker();
    worker.startPatientSyncWorker(60_000);
    await flush();
    expect(syncQueueMocks.listPendingSyncQueueDue).not.toHaveBeenCalled();

    worker.stopPatientSyncWorker();
    worker.startPatientSyncWorker(60_000);
    await flush();
    expect(syncQueueMocks.resetStaleProcessingSyncQueueItems).toHaveBeenCalledTimes(2);
    expect(syncQueueMocks.listPendingSyncQueueDue).toHaveBeenCalledTimes(1);
  });
});
