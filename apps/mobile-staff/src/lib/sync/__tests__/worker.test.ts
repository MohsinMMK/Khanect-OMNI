import { describe, expect, it, vi } from "vite-plus/test";
import { resolveTaskPriorityConflict, resolveTaskStatusConflict } from "../conflictPolicy";
import { calculateRetryDelayMs, drainStaffSyncQueue } from "../worker";

describe("resolveTaskStatusConflict", () => {
  it("prefers remote terminal status over local update", () => {
    const resolution = resolveTaskStatusConflict("in_progress", "completed");

    expect(resolution.winner).toBe("remote");
    expect(resolution.reason).toBe("remote_terminal_state");
    expect(resolution.status).toBe("completed");
  });

  it("reapplies local status when remote is non-terminal", () => {
    const resolution = resolveTaskStatusConflict("completed", "pending");

    expect(resolution.winner).toBe("local");
    expect(resolution.reason).toBe("local_override");
    expect(resolution.status).toBe("completed");
  });
});

describe("calculateRetryDelayMs", () => {
  it("uses exponential backoff with deterministic jitter hook", () => {
    const delay = calculateRetryDelayMs(3, {
      baseDelayMs: 1_000,
      maxDelayMs: 60_000,
      random: () => 0.5,
    });

    // attempt 3 => 4s base, and random 0.5 gives multiplier 1.0
    expect(delay).toBe(4_000);
  });
});

describe("resolveTaskPriorityConflict", () => {
  it("keeps remote when already in sync", () => {
    const resolution = resolveTaskPriorityConflict("high", "high");

    expect(resolution.winner).toBe("remote");
    expect(resolution.reason).toBe("already_in_sync");
    expect(resolution.priority).toBe("high");
  });

  it("prefers local priority override when different", () => {
    const resolution = resolveTaskPriorityConflict("urgent", "low");

    expect(resolution.winner).toBe("local");
    expect(resolution.reason).toBe("local_override");
    expect(resolution.priority).toBe("urgent");
  });
});

const AUTHOR = { staffId: "staff-1", tenantId: "tenant-1" };

describe("drainStaffSyncQueue", () => {
  it("marks queue item failed with no next retry when attempt limit is reached", async () => {
    const markSyncItemFailed = vi.fn().mockResolvedValue(undefined);
    const markSyncItemProcessing = vi.fn().mockResolvedValue(undefined);
    const markSyncItemCompleted = vi.fn().mockResolvedValue(undefined);

    const deps = {
      getCurrentAuthor: vi.fn().mockResolvedValue(AUTHOR),
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: "queue-1",
          entityType: "task",
          entityId: "task-1",
          operation: "update_status",
          payload: { id: "task-1", status: "in_progress" },
          status: "failed",
          attempts: 4,
          staffId: "staff-1",
          tenantId: "tenant-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      markSyncItemProcessing,
      markSyncItemCompleted,
      markSyncItemFailed,
      upsertTask: vi.fn().mockResolvedValue(undefined),
      trpcClient: {
        mobile: {
          tasks: {
            update: {
              mutate: vi.fn().mockRejectedValue(new Error("boom")),
            },
          },
        },
      },
      logger: {
        info: vi.fn(),
        warn: vi.fn(),
      },
    };

    await drainStaffSyncQueue(deps as any);

    expect(markSyncItemProcessing).toHaveBeenCalledWith("queue-1");
    expect(markSyncItemCompleted).not.toHaveBeenCalled();
    expect(markSyncItemFailed).toHaveBeenCalledWith(
      "queue-1",
      "boom",
      expect.objectContaining({
        attempts: 5,
        nextAttemptAt: null,
      }),
    );
  });

  it("processes a vital:create queue item to completion and invalidates patient record queries", async () => {
    const markSyncItemFailed = vi.fn().mockResolvedValue(undefined);
    const markSyncItemProcessing = vi.fn().mockResolvedValue(undefined);
    const markSyncItemCompleted = vi.fn().mockResolvedValue(undefined);
    const upsertVital = vi.fn().mockResolvedValue(undefined);
    const invalidatePatientRecordQueries = vi.fn().mockResolvedValue(undefined);
    const recordVitalMutate = vi.fn().mockResolvedValue({
      data: {
        id: "vital-1",
        recorded_at: "2024-01-01T00:00:00Z",
        temperature: 98.6,
        pulse: 72,
        spo2: 99,
        notes: null,
      },
    });

    const deps = {
      getCurrentAuthor: vi.fn().mockResolvedValue(AUTHOR),
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: "queue-vital-1",
          entityType: "vital",
          entityId: "vital-1",
          operation: "create",
          payload: { patient_id: "patient-1", temperatureC: 98.6, pulseBpm: 72 },
          status: "pending",
          attempts: 0,
          staffId: "staff-1",
          tenantId: "tenant-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      markSyncItemProcessing,
      markSyncItemCompleted,
      markSyncItemFailed,
      upsertTask: vi.fn().mockResolvedValue(undefined),
      upsertVital,
      trpcClient: {
        mobile: {
          tasks: {
            update: {
              mutate: vi.fn().mockResolvedValue(undefined),
            },
          },
          patients: {
            recordVital: {
              mutate: recordVitalMutate,
            },
          },
        },
      },
      logger: {
        info: vi.fn(),
        warn: vi.fn(),
      },
      invalidatePatientRecordQueries,
    };

    let error: unknown;
    try {
      await drainStaffSyncQueue(deps as any);
    } catch (e) {
      error = e;
    }

    expect(error).toBeUndefined();
    expect(markSyncItemProcessing).toHaveBeenCalledWith("queue-vital-1");
    expect(recordVitalMutate).toHaveBeenCalledWith(
      expect.objectContaining({ patient_id: "patient-1" }),
    );
    expect(upsertVital).toHaveBeenCalled();
    expect(invalidatePatientRecordQueries).toHaveBeenCalledWith("patient-1");
    expect(markSyncItemCompleted).toHaveBeenCalledWith("queue-vital-1");
    expect(markSyncItemFailed).not.toHaveBeenCalled();
  });
});
