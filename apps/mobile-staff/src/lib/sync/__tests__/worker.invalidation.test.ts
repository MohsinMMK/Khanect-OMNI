/**
 * Tests that the sync worker invalidates shared TanStack Query keys after
 * successful task reconciliation so shared-hook screens refresh immediately.
 */
import { describe, expect, it, vi } from "vite-plus/test";
import { drainStaffSyncQueue } from "../worker";

function makeBaseTask(overrides?: Record<string, unknown>) {
  return {
    id: "task-1",
    tenant_id: "tenant-1",
    assigned_to: "user-1",
    created_by: "user-1",
    title: "Test task",
    priority: "medium" as const,
    status: "in_progress" as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    description: null,
    due_at: null,
    completed_at: null,
    ...overrides,
  };
}

function makeBaseDeps(overrides?: Record<string, unknown>) {
  return {
    getCurrentAuthor: vi.fn().mockResolvedValue({ staffId: "staff-1", tenantId: "tenant-1" }),
    listPendingSyncItems: vi.fn(),
    markSyncItemProcessing: vi.fn().mockResolvedValue(undefined),
    markSyncItemCompleted: vi.fn().mockResolvedValue(undefined),
    markSyncItemFailed: vi.fn().mockResolvedValue(undefined),
    upsertTask: vi.fn().mockResolvedValue(undefined),
    trpcClient: {
      mobile: {
        tasks: {
          update: {
            mutate: vi.fn().mockResolvedValue({ data: makeBaseTask() }),
          },
        },
      },
    },
    logger: {
      info: vi.fn(),
      warn: vi.fn(),
    },
    ...overrides,
  };
}

describe("drainStaffSyncQueue — query invalidation", () => {
  it("calls invalidateTaskQueries after successful task status reconciliation", async () => {
    const invalidateTaskQueries = vi.fn().mockResolvedValue(undefined);

    const deps = makeBaseDeps({
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: "queue-1",
          entityType: "task",
          entityId: "task-1",
          operation: "update_status",
          payload: { id: "task-1", status: "in_progress" },
          status: "pending",
          attempts: 0,
          staffId: "staff-1",
          tenantId: "tenant-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      invalidateTaskQueries,
    });

    await drainStaffSyncQueue(deps as any);

    expect(deps.markSyncItemCompleted).toHaveBeenCalledWith("queue-1");
    expect(invalidateTaskQueries).toHaveBeenCalledTimes(1);
  });

  it("calls invalidateTaskQueries after successful task priority reconciliation", async () => {
    const invalidateTaskQueries = vi.fn().mockResolvedValue(undefined);

    const deps = makeBaseDeps({
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: "queue-2",
          entityType: "task",
          entityId: "task-1",
          operation: "update_priority",
          payload: { id: "task-1", priority: "urgent" },
          status: "pending",
          attempts: 0,
          staffId: "staff-1",
          tenantId: "tenant-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      invalidateTaskQueries,
    });

    await drainStaffSyncQueue(deps as any);

    expect(deps.markSyncItemCompleted).toHaveBeenCalledWith("queue-2");
    expect(invalidateTaskQueries).toHaveBeenCalledTimes(1);
  });

  it("does NOT call invalidateTaskQueries when sync fails", async () => {
    const invalidateTaskQueries = vi.fn().mockResolvedValue(undefined);

    const deps = makeBaseDeps({
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: "queue-3",
          entityType: "task",
          entityId: "task-1",
          operation: "update_status",
          payload: { id: "task-1", status: "in_progress" },
          status: "pending",
          attempts: 0,
          staffId: "staff-1",
          tenantId: "tenant-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      trpcClient: {
        mobile: {
          tasks: {
            update: {
              mutate: vi.fn().mockRejectedValue(new Error("network error")),
            },
          },
        },
      },
      invalidateTaskQueries,
    });

    await drainStaffSyncQueue(deps as any);

    expect(deps.markSyncItemFailed).toHaveBeenCalledWith(
      "queue-3",
      "network error",
      expect.any(Object),
    );
    expect(invalidateTaskQueries).not.toHaveBeenCalled();
  });

  it("does not crash when invalidateTaskQueries is absent (optional)", async () => {
    const deps = makeBaseDeps({
      listPendingSyncItems: vi.fn().mockResolvedValue([
        {
          id: "queue-4",
          entityType: "task",
          entityId: "task-1",
          operation: "update_status",
          payload: { id: "task-1", status: "completed" },
          status: "pending",
          attempts: 0,
          staffId: "staff-1",
          tenantId: "tenant-1",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]),
      // no invalidateTaskQueries provided
    });

    // Should complete without throwing
    await expect(drainStaffSyncQueue(deps as any)).resolves.toBeUndefined();
    expect(deps.markSyncItemCompleted).toHaveBeenCalledWith("queue-4");
  });
});
