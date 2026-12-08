import { afterEach, describe, expect, it, vi } from "vite-plus/test";

const syncQueueMocks = vi.hoisted(() => ({
  listPendingSyncQueueDue: vi.fn(),
  markSyncQueueItemProcessing: vi.fn(),
  markSyncQueueItemFailed: vi.fn(),
  replaceSyncQueueEntityId: vi.fn(),
  removeSyncQueueItem: vi.fn(),
  resetStaleProcessingSyncQueueItems: vi.fn(),
}));

const appointmentRepositoryMocks = vi.hoisted(() => ({
  getCachedAppointmentById: vi.fn(),
  markAppointmentSynced: vi.fn(),
}));

const telemetryMocks = vi.hoisted(() => ({
  recordPatientReconciliationTelemetryEvent: vi.fn(),
}));

const trpcMocks = vi.hoisted(() => ({
  createMutate: vi.fn(),
  setStatusMutate: vi.fn(),
}));

vi.mock("../../../db/syncQueue", () => syncQueueMocks);
vi.mock("../../../db/appointmentRepository", () => appointmentRepositoryMocks);
vi.mock("../reconciliationTelemetry", () => telemetryMocks);
vi.mock("../../trpc/client", () => ({
  mobilePatientTrpcClient: {
    mobile: {
      schedule: {
        events: {
          create: {
            mutate: trpcMocks.createMutate,
          },
          setStatus: {
            mutate: trpcMocks.setStatusMutate,
          },
        },
      },
    },
  },
}));

import type { SyncQueueItem } from "../../../db/syncQueue";
import { drainPatientSyncQueue } from "../worker";

interface SyncTelemetryEvent {
  itemId: string;
  entityType: string;
  operation: string;
  attempt: number;
  outcome: "completed" | "retry_scheduled" | "max_retries_reached";
  reason?: string;
  retry?: {
    maxAttempts: number;
    retryInMs?: number;
    nextAttemptAt?: string;
    attemptsRemaining?: number;
  };
}

function createQueueItem(overrides: Partial<SyncQueueItem> = {}): SyncQueueItem {
  const now = Date.now();
  return {
    id: overrides.id ?? "queue-1",
    operation: overrides.operation ?? "create_schedule_event",
    entityType: overrides.entityType ?? "schedule_event",
    entityId: overrides.entityId ?? "appointment-local-1",
    payload: overrides.payload ?? {
      providerId: "provider-1",
      scheduledAt: "2026-01-03T09:00:00.000Z",
      reason: "Follow-up",
      notes: "Bring prior labs",
      durationMinutes: 30,
    },
    status: overrides.status ?? "pending",
    attempts: overrides.attempts ?? 0,
    lastError: overrides.lastError,
    nextAttemptAt: overrides.nextAttemptAt,
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  };
}

function parseTelemetry(calls: unknown[][]): SyncTelemetryEvent[] {
  return calls
    .filter((call) => call[0] === "[mobile-patient-sync]")
    .map((call) => JSON.parse(String(call[1])) as SyncTelemetryEvent);
}

function createHarness(items: SyncQueueItem[]) {
  const queue = new Map<string, SyncQueueItem>(items.map((item) => [item.id, { ...item }]));

  syncQueueMocks.listPendingSyncQueueDue.mockImplementation(async (now: number, maxAttempts = 5) =>
    Array.from(queue.values())
      .filter((item) => {
        if (item.attempts >= maxAttempts) {
          return false;
        }

        if (item.status === "pending") {
          return true;
        }

        if (item.status === "failed") {
          return (item.nextAttemptAt ?? 0) <= now;
        }

        return false;
      })
      .sort((a, b) => a.createdAt - b.createdAt),
  );

  syncQueueMocks.markSyncQueueItemProcessing.mockImplementation(async (itemId: string) => {
    const current = queue.get(itemId);
    if (!current) {
      return;
    }

    queue.set(itemId, {
      ...current,
      status: "processing",
      updatedAt: Date.now(),
    });
  });

  syncQueueMocks.markSyncQueueItemFailed.mockImplementation(
    async (itemId: string, errorMessage: string, nextAttemptAt: number | null) => {
      const current = queue.get(itemId);
      if (!current) {
        return;
      }

      queue.set(itemId, {
        ...current,
        status: "failed",
        attempts: current.attempts + 1,
        lastError: errorMessage,
        nextAttemptAt: nextAttemptAt ?? undefined,
        updatedAt: Date.now(),
      });
    },
  );

  syncQueueMocks.replaceSyncQueueEntityId.mockImplementation(
    async (oldEntityId: string, newEntityId: string) => {
      if (oldEntityId === newEntityId) {
        return;
      }

      for (const [id, item] of queue.entries()) {
        if (item.entityId !== oldEntityId) {
          continue;
        }

        queue.set(id, {
          ...item,
          entityId: newEntityId,
          payload:
            item.operation === "set_schedule_event_status"
              ? {
                  ...item.payload,
                  id: newEntityId,
                }
              : item.payload,
          updatedAt: Date.now(),
        });
      }
    },
  );

  syncQueueMocks.removeSyncQueueItem.mockImplementation(async (itemId: string) => {
    queue.delete(itemId);
  });

  appointmentRepositoryMocks.getCachedAppointmentById.mockResolvedValue(null);
  appointmentRepositoryMocks.markAppointmentSynced.mockResolvedValue(undefined);
  telemetryMocks.recordPatientReconciliationTelemetryEvent.mockResolvedValue(false);

  return {
    queue,
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("drainPatientSyncQueue replay flows", () => {
  it("schedules retry on failure, then replays once after recovery and completes", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T10:00:00.000Z"));
    vi.spyOn(Math, "random").mockReturnValue(0);

    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);

    trpcMocks.createMutate.mockRejectedValueOnce(new Error("network down")).mockResolvedValueOnce({
      data: {
        id: "appointment-remote-1",
        provider_name: "Dr. Rivera",
        specialty: "Cardiology",
        scheduled_at: "2026-01-03T09:00:00.000Z",
        status: "scheduled",
        reason: "Follow-up",
      },
    });

    const harness = createHarness([createQueueItem()]);

    await drainPatientSyncQueue();

    const firstState = harness.queue.get("queue-1");
    expect(firstState?.status).toBe("failed");
    expect(firstState?.attempts).toBe(1);
    expect(firstState?.nextAttemptAt).toBe(Date.parse("2026-01-02T10:00:24.000Z"));
    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(1);

    const firstTelemetry = parseTelemetry(infoSpy.mock.calls as unknown[][]);
    expect(firstTelemetry).toEqual([
      expect.objectContaining({
        itemId: "queue-1",
        entityType: "schedule_event",
        operation: "create_schedule_event",
        attempt: 1,
        outcome: "retry_scheduled",
        reason: "network down",
        retry: expect.objectContaining({
          retryInMs: 24_000,
          maxAttempts: 5,
          attemptsRemaining: 4,
        }),
      }),
    ]);

    await drainPatientSyncQueue();
    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(1);
    expect(syncQueueMocks.markSyncQueueItemProcessing).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(24_000);
    await drainPatientSyncQueue();

    expect(harness.queue.has("queue-1")).toBe(false);
    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(2);
    expect(syncQueueMocks.markSyncQueueItemProcessing).toHaveBeenCalledTimes(2);
    expect(syncQueueMocks.markSyncQueueItemFailed).toHaveBeenCalledTimes(1);
    expect(syncQueueMocks.removeSyncQueueItem).toHaveBeenCalledTimes(1);
    expect(appointmentRepositoryMocks.markAppointmentSynced).toHaveBeenCalledTimes(1);

    const replayTelemetry = parseTelemetry(infoSpy.mock.calls as unknown[][]);
    expect(replayTelemetry).toHaveLength(2);
    expect(replayTelemetry[1]).toEqual(
      expect.objectContaining({
        itemId: "queue-1",
        attempt: 2,
        outcome: "completed",
      }),
    );
  });

  it("stops replaying after max attempts are reached", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T12:00:00.000Z"));

    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);

    trpcMocks.createMutate.mockRejectedValue(new Error("still offline"));

    const harness = createHarness([
      createQueueItem({
        attempts: 4,
        status: "failed",
        nextAttemptAt: Date.parse("2026-01-02T12:00:00.000Z"),
      }),
    ]);

    await drainPatientSyncQueue();

    const cappedState = harness.queue.get("queue-1");
    expect(cappedState?.status).toBe("failed");
    expect(cappedState?.attempts).toBe(5);
    expect(cappedState?.nextAttemptAt).toBeUndefined();
    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(1);

    const telemetry = parseTelemetry(infoSpy.mock.calls as unknown[][]);
    expect(telemetry).toEqual([
      expect.objectContaining({
        itemId: "queue-1",
        attempt: 5,
        outcome: "max_retries_reached",
        reason: "still offline",
      }),
    ]);

    vi.advanceTimersByTime(15 * 60_000);
    await drainPatientSyncQueue();

    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(1);
    expect(syncQueueMocks.markSyncQueueItemProcessing).toHaveBeenCalledTimes(1);
    expect(parseTelemetry(infoSpy.mock.calls as unknown[][])).toHaveLength(1);
  });

  it("does not replay duplicate creates after a successful sync", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T14:00:00.000Z"));

    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);

    trpcMocks.createMutate.mockResolvedValue({
      data: {
        id: "appointment-remote-2",
        provider_name: "Dr. Kim",
        specialty: "Dermatology",
        scheduled_at: "2026-01-04T16:00:00.000Z",
        status: "scheduled",
      },
    });

    const harness = createHarness([createQueueItem({ id: "queue-success-1" })]);

    await drainPatientSyncQueue();

    expect(harness.queue.has("queue-success-1")).toBe(false);
    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(1);
    expect(syncQueueMocks.removeSyncQueueItem).toHaveBeenCalledTimes(1);

    await drainPatientSyncQueue();
    vi.advanceTimersByTime(60_000);
    await drainPatientSyncQueue();

    expect(trpcMocks.createMutate).toHaveBeenCalledTimes(1);
    expect(syncQueueMocks.markSyncQueueItemProcessing).toHaveBeenCalledTimes(1);
    expect(syncQueueMocks.removeSyncQueueItem).toHaveBeenCalledTimes(1);
    expect(parseTelemetry(infoSpy.mock.calls as unknown[][])).toHaveLength(1);
  });
});
