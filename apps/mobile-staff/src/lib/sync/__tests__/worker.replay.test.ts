import { describe, expect, it, vi, afterEach } from "vite-plus/test";

vi.mock("../reconciliationTelemetry", () => ({
  recordStaffReconciliationTelemetryEvent: vi.fn().mockResolvedValue(false),
}));

import { drainStaffSyncQueue, type SyncQueueItem, type SyncTelemetryEvent } from "../worker";

function createQueueItem(overrides: Partial<SyncQueueItem> = {}): SyncQueueItem {
  return {
    id: overrides.id ?? "queue-1",
    entityType: overrides.entityType ?? "task",
    entityId: overrides.entityId ?? "task-1",
    operation: overrides.operation ?? "update_status",
    payload: overrides.payload ?? { id: "task-1", status: "in_progress" },
    status: overrides.status ?? "pending",
    attempts: overrides.attempts ?? 0,
    lastError: overrides.lastError,
    nextAttemptAt: overrides.nextAttemptAt,
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    updatedAt: overrides.updatedAt ?? new Date().toISOString(),
    staffId: "staffId" in overrides ? overrides.staffId : "staff-1",
    tenantId: "tenantId" in overrides ? overrides.tenantId : "tenant-1",
  };
}

function parseTelemetry(calls: unknown[][]): SyncTelemetryEvent[] {
  return calls
    .filter((call) => call[0] === "[mobile-staff-sync]")
    .map((call) => JSON.parse(String(call[1])) as SyncTelemetryEvent);
}

function createHarness(items: SyncQueueItem[], mutate = vi.fn()) {
  const queue = new Map<string, SyncQueueItem>(items.map((item) => [item.id, { ...item }]));

  const listPendingSyncItems = vi.fn(async (limit = 25) =>
    Array.from(queue.values())
      .filter((item) => {
        if (item.status === "pending") {
          return true;
        }

        if (item.status === "failed" && item.nextAttemptAt) {
          return Date.parse(item.nextAttemptAt) <= Date.now();
        }

        return false;
      })
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
      .slice(0, limit),
  );

  const markSyncItemProcessing = vi.fn(async (id: string) => {
    const current = queue.get(id);
    if (!current) return;
    queue.set(id, {
      ...current,
      status: "processing",
      updatedAt: new Date().toISOString(),
    });
  });

  const markSyncItemFailed = vi.fn(
    async (
      id: string,
      error: string,
      options?: { nextAttemptAt?: string | null; attempts?: number },
    ) => {
      const current = queue.get(id);
      if (!current) return;

      const attempts = options?.attempts ?? current.attempts + 1;
      const nextAttemptAt =
        options?.nextAttemptAt === undefined
          ? new Date(Date.now() + 60_000).toISOString()
          : (options.nextAttemptAt ?? undefined);

      queue.set(id, {
        ...current,
        status: "failed",
        attempts,
        lastError: error,
        nextAttemptAt,
        updatedAt: new Date().toISOString(),
      });
    },
  );

  const markSyncItemCompleted = vi.fn(async (id: string) => {
    const current = queue.get(id);
    if (!current) return;
    queue.set(id, {
      ...current,
      status: "completed",
      updatedAt: new Date().toISOString(),
    });
  });

  const logger = {
    info: vi.fn(),
    warn: vi.fn(),
  };

  return {
    deps: {
      getCurrentAuthor: vi.fn().mockResolvedValue({ staffId: "staff-1", tenantId: "tenant-1" }),
      listPendingSyncItems,
      markSyncItemProcessing,
      markSyncItemCompleted,
      markSyncItemFailed,
      upsertTask: vi.fn(),
      trpcClient: {
        mobile: {
          tasks: {
            update: {
              mutate,
            },
          },
        },
      },
      logger,
    },
    queue,
    markSyncItemProcessing,
    markSyncItemCompleted,
    markSyncItemFailed,
    mutate,
    logger,
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("drainStaffSyncQueue replay flows", () => {
  it("replays queued task priority updates with retry and conflict metadata", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T09:00:00.000Z"));
    vi.spyOn(Math, "random").mockReturnValue(0);

    const mutate = vi
      .fn()
      .mockRejectedValueOnce(new Error("temporary 503"))
      .mockResolvedValueOnce({ data: { id: "task-1", priority: "urgent", status: "pending" } });

    const harness = createHarness(
      [
        createQueueItem({
          operation: "update_priority",
          payload: { id: "task-1", priority: "urgent" },
        }),
      ],
      mutate,
    );

    await drainStaffSyncQueue(harness.deps as any);
    const firstState = harness.queue.get("queue-1");
    expect(firstState?.status).toBe("failed");
    expect(firstState?.attempts).toBe(1);
    expect(firstState?.nextAttemptAt).toBe("2026-01-02T09:00:24.000Z");

    vi.advanceTimersByTime(24_000);
    await drainStaffSyncQueue(harness.deps as any);

    const completed = harness.queue.get("queue-1");
    expect(completed?.status).toBe("completed");
    expect(mutate).toHaveBeenNthCalledWith(1, { id: "task-1", priority: "urgent" });
    expect(mutate).toHaveBeenNthCalledWith(2, { id: "task-1", priority: "urgent" });

    const replayTelemetry = parseTelemetry(harness.logger.info.mock.calls as unknown[][]);
    expect(replayTelemetry).toEqual([
      expect.objectContaining({
        operation: "update_priority",
        outcome: "retry_scheduled",
      }),
      expect.objectContaining({
        operation: "update_priority",
        outcome: "completed",
        winner: "remote",
        reason: "already_in_sync",
      }),
    ]);
  });

  it("schedules retry on network failure, then replays once after recovery with no duplicate replays", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T10:00:00.000Z"));
    vi.spyOn(Math, "random").mockReturnValue(0);

    const mutate = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({ data: { id: "task-1", status: "in_progress" } });

    const harness = createHarness([createQueueItem()], mutate);

    await drainStaffSyncQueue(harness.deps as any);

    const firstState = harness.queue.get("queue-1");
    expect(firstState?.status).toBe("failed");
    expect(firstState?.attempts).toBe(1);
    expect(firstState?.nextAttemptAt).toBe("2026-01-02T10:00:24.000Z");
    expect(harness.mutate).toHaveBeenCalledTimes(1);

    const firstTelemetry = parseTelemetry(harness.logger.info.mock.calls as unknown[][]);
    expect(firstTelemetry).toEqual([
      expect.objectContaining({
        itemId: "queue-1",
        entityType: "task",
        operation: "update_status",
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

    await drainStaffSyncQueue(harness.deps as any);
    expect(harness.mutate).toHaveBeenCalledTimes(1);
    expect(harness.markSyncItemProcessing).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(24_000);
    await drainStaffSyncQueue(harness.deps as any);

    const completedState = harness.queue.get("queue-1");
    expect(completedState?.status).toBe("completed");
    expect(harness.mutate).toHaveBeenCalledTimes(2);
    expect(harness.markSyncItemProcessing).toHaveBeenCalledTimes(2);
    expect(harness.markSyncItemFailed).toHaveBeenCalledTimes(1);
    expect(harness.markSyncItemCompleted).toHaveBeenCalledTimes(1);
    expect(harness.markSyncItemProcessing.mock.invocationCallOrder[0]).toBeLessThan(
      harness.markSyncItemFailed.mock.invocationCallOrder[0],
    );
    expect(harness.markSyncItemProcessing.mock.invocationCallOrder[1]).toBeLessThan(
      harness.markSyncItemCompleted.mock.invocationCallOrder[0],
    );

    const replayTelemetry = parseTelemetry(harness.logger.info.mock.calls as unknown[][]);
    expect(replayTelemetry).toHaveLength(2);
    expect(replayTelemetry[1]).toEqual(
      expect.objectContaining({
        itemId: "queue-1",
        attempt: 2,
        outcome: "completed",
      }),
    );

    await drainStaffSyncQueue(harness.deps as any);
    expect(harness.mutate).toHaveBeenCalledTimes(2);
    expect(parseTelemetry(harness.logger.info.mock.calls as unknown[][])).toHaveLength(2);
  });

  it("stops replaying after max attempts are reached and emits max-retries telemetry once", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T12:00:00.000Z"));

    const mutate = vi.fn().mockRejectedValue(new Error("still offline"));
    const harness = createHarness(
      [
        createQueueItem({
          attempts: 4,
          status: "failed",
          nextAttemptAt: "2026-01-02T12:00:00.000Z",
        }),
      ],
      mutate,
    );

    await drainStaffSyncQueue(harness.deps as any);

    const cappedState = harness.queue.get("queue-1");
    expect(cappedState?.status).toBe("failed");
    expect(cappedState?.attempts).toBe(5);
    expect(cappedState?.nextAttemptAt).toBeUndefined();
    expect(harness.mutate).toHaveBeenCalledTimes(1);

    const telemetry = parseTelemetry(harness.logger.info.mock.calls as unknown[][]);
    expect(telemetry).toEqual([
      expect.objectContaining({
        itemId: "queue-1",
        attempt: 5,
        outcome: "max_retries_reached",
        reason: "still offline",
      }),
    ]);

    vi.advanceTimersByTime(15 * 60_000);
    await drainStaffSyncQueue(harness.deps as any);

    expect(harness.mutate).toHaveBeenCalledTimes(1);
    expect(harness.markSyncItemProcessing).toHaveBeenCalledTimes(1);
    expect(parseTelemetry(harness.logger.info.mock.calls as unknown[][])).toHaveLength(1);
  });
});
