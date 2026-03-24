import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createHttpBoardAdapter,
  inferTaskType,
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

  // --- inferTaskType ---

  describe("inferTaskType", () => {
    it("detects lab tasks from title keywords", () => {
      expect(inferTaskType("CBC panel run")).toBe("lab");
      expect(inferTaskType("Urinalysis pickup")).toBe("lab");
      expect(inferTaskType("Lipid panel review")).toBe("lab");
    });

    it("detects rx tasks from medication keywords", () => {
      expect(inferTaskType("Amoxicillin 500mg refill")).toBe("rx");
      expect(inferTaskType("Metformin verification")).toBe("rx");
      expect(inferTaskType("Pharmacy dispatch")).toBe("rx");
    });

    it("detects supply tasks from supply keywords", () => {
      expect(inferTaskType("IV tubing restock")).toBe("supply");
      expect(inferTaskType("Surgical kit dispatch")).toBe("supply");
      expect(inferTaskType("Inventory check")).toBe("supply");
    });

    it("defaults to service for unrecognized text", () => {
      expect(inferTaskType("General cleaning")).toBe("service");
      expect(inferTaskType("Patient transport")).toBe("service");
    });

    it("considers description in classification", () => {
      expect(inferTaskType("Task", "lab sample collection")).toBe("lab");
      expect(inferTaskType("Task", null)).toBe("service");
    });
  });

  // --- mapApiTaskToBoardTask edge cases ---

  describe("mapApiTaskToBoardTask edge cases", () => {
    it("uses first line of description as patientLabel", () => {
      const row: ApiTaskRow = {
        ...sampleApiTask,
        description: "Room 204\nNeeds attention",
      };
      const mapped = mapApiTaskToBoardTask(row);
      expect(mapped.patientLabel).toBe("Room 204");
    });

    it("falls back to previous patientLabel when no description", () => {
      const row: ApiTaskRow = {
        ...sampleApiTask,
        description: null,
      };
      const previous = mapApiTaskToBoardTask(sampleApiTask);
      const mapped = mapApiTaskToBoardTask(row, previous);
      expect(mapped.patientLabel).toBe("John Doe");
    });

    it("falls back to 'General queue' with no description and no previous", () => {
      const row: ApiTaskRow = {
        ...sampleApiTask,
        description: null,
      };
      const mapped = mapApiTaskToBoardTask(row);
      expect(mapped.patientLabel).toBe("General queue");
    });

    it("preserves transition metadata from previous task", () => {
      const previous = mapApiTaskToBoardTask(sampleApiTask);
      previous.lastTransitionAt = "2026-02-24T10:30:00.000Z";
      previous.lastTransitionBy = "staff-1";
      previous.lastTransitionReason = "Escalated";

      const mapped = mapApiTaskToBoardTask(sampleApiTask, previous);
      expect(mapped.lastTransitionAt).toBe("2026-02-24T10:30:00.000Z");
      expect(mapped.lastTransitionBy).toBe("staff-1");
      expect(mapped.lastTransitionReason).toBe("Escalated");
    });

    it("handles null assigned_to", () => {
      const row: ApiTaskRow = { ...sampleApiTask, assigned_to: null };
      const mapped = mapApiTaskToBoardTask(row);
      expect(mapped.assignedTo).toBeNull();
    });
  });
});
