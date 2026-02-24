import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createHttpBoardAdapter,
  mapApiTaskToBoardTask,
  type ApiTaskRow,
} from "@/features/fulfillment/lib/board-adapter";

const sampleApiTask: ApiTaskRow = {
  id: "task-1",
  tenant_id: "tenant-1",
  assigned_to: "staff-1",
  title: "CBC panel run",
  description: "John Doe",
  priority: "high",
  status: "pending",
  due_at: "2026-02-24T15:30:00.000Z",
  created_at: "2026-02-24T10:00:00.000Z",
  updated_at: "2026-02-24T10:30:00.000Z",
};

describe("board-adapter", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("maps API task rows into fulfillment board tasks", () => {
    const mapped = mapApiTaskToBoardTask(sampleApiTask);
    expect(mapped.id).toBe("task-1");
    expect(mapped.type).toBe("lab");
    expect(mapped.patientLabel).toBe("John Doe");
  });

  it("fetches tasks through HTTP adapter", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ data: [sampleApiTask] }),
    } as Response);

    const adapter = createHttpBoardAdapter("/api/v1/mobile/tasks");
    const tasks = await adapter.fetchTasks({
      priorities: ["high"],
      lanes: ["pending", "in_progress"],
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toContain("/api/v1/mobile/tasks?");
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.status).toBe("pending");
  });

  it("patches status transitions and updates cached tasks", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: [sampleApiTask] }),
    } as Response);

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          ...sampleApiTask,
          status: "in_progress",
          updated_at: "2026-02-24T11:00:00.000Z",
        },
      }),
    } as Response);

    const adapter = createHttpBoardAdapter("/api/v1/mobile/tasks");
    await adapter.fetchTasks();

    const result = await adapter.transitionTask({
      taskId: "task-1",
      to: "in_progress",
      actorId: "staff-1",
      source: "drag_drop",
      wipLimits: { in_progress: 3 },
    });

    expect(result.error).toBeNull();
    expect(result.tasks[0]?.status).toBe("in_progress");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toContain("/api/v1/mobile/tasks/task-1");
  });

  it("updates task priority through PATCH and syncs cache", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: [sampleApiTask] }),
    } as Response);

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          ...sampleApiTask,
          priority: "urgent",
          updated_at: "2026-02-24T11:15:00.000Z",
        },
      }),
    } as Response);

    const adapter = createHttpBoardAdapter("/api/v1/mobile/tasks");
    await adapter.fetchTasks();
    const updated = await adapter.updateTaskPriority("task-1", "urgent");

    expect(updated).not.toBeNull();
    expect(updated?.priority).toBe("urgent");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const secondCall = fetchMock.mock.calls[1];
    expect(secondCall?.[0]).toContain("/api/v1/mobile/tasks/task-1");
    expect((secondCall?.[1] as RequestInit)?.method).toBe("PATCH");
  });
});
