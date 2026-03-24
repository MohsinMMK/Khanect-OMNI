import { describe, expect, it } from "vitest";

import {
  applyBulkTransition,
  applyTransition,
  canTransitionTask,
  computeBoardMetrics,
  computeSlaState,
  filterTasks,
  sortTasksForLane,
  type FulfillmentTaskViewModel,
  type TransitionInput,
} from "@/features/fulfillment/lib/board-domain";

const baseTask: FulfillmentTaskViewModel = {
  id: "task-1",
  tenantId: "tenant-1",
  title: "Prepare IV set",
  patientLabel: "ER Bed 2",
  type: "supply",
  priority: "high",
  status: "pending",
  assignedTo: "staff-1",
  dueAt: "2026-02-24T10:15:00.000Z",
  createdAt: "2026-02-24T09:00:00.000Z",
  updatedAt: "2026-02-24T09:30:00.000Z",
};

describe("board-domain", () => {
  it("marks task as breached when due date is in past", () => {
    const sla = computeSlaState(baseTask, new Date("2026-02-24T11:00:00.000Z"));
    expect(sla).toBe("breached");
  });

  it("blocks cancel transition without reason", () => {
    const input: TransitionInput = {
      task: baseTask,
      to: "cancelled",
      actorId: "staff-1",
    };

    const result = canTransitionTask(input, {
      laneCounts: { pending: 2, in_progress: 1, completed: 3, cancelled: 0 },
      wipLimits: { in_progress: 5 },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("reason");
  });

  it("blocks move to in_progress when WIP limit is reached", () => {
    const result = canTransitionTask(
      {
        task: baseTask,
        to: "in_progress",
        actorId: "staff-1",
      },
      {
        laneCounts: { pending: 2, in_progress: 3, completed: 0, cancelled: 0 },
        wipLimits: { in_progress: 3 },
      },
    );

    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("WIP");
  });

  it("applies transition and returns audit event", () => {
    const tasks = [baseTask];
    const result = applyTransition(tasks, {
      taskId: baseTask.id,
      to: "in_progress",
      actorId: "staff-1",
      source: "drag_drop",
    });

    expect(result.error).toBeNull();
    expect(result.tasks[0].status).toBe("in_progress");
    expect(result.event).toMatchObject({
      taskId: baseTask.id,
      from: "pending",
      to: "in_progress",
      actorId: "staff-1",
      source: "drag_drop",
    });
  });

  it("bulk transition returns one event per successful task update", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      {
        ...baseTask,
        id: "task-2",
        status: "pending",
      },
    ];

    const result = applyBulkTransition(tasks, {
      taskIds: ["task-1", "task-2"],
      to: "completed",
      actorId: "staff-9",
      source: "bulk_action",
    });

    expect(result.errors).toHaveLength(0);
    expect(result.events).toHaveLength(2);
    expect(result.tasks.every((task) => task.status === "completed")).toBe(true);
  });

  it("filters by search and overdue", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      {
        ...baseTask,
        id: "task-2",
        title: "Collect CBC sample",
        priority: "medium",
        dueAt: "2026-02-24T14:00:00.000Z",
      },
    ];

    const result = filterTasks(
      tasks,
      { search: "cbc", onlyOverdue: true },
      new Date("2026-02-24T11:00:00.000Z"),
    );

    expect(result).toHaveLength(0);
  });

  it("computes board metrics including breached count", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      {
        ...baseTask,
        id: "task-2",
        status: "in_progress",
        dueAt: "2026-02-24T14:00:00.000Z",
      },
    ];

    const metrics = computeBoardMetrics(tasks, new Date("2026-02-24T11:00:00.000Z"));
    expect(metrics.total).toBe(2);
    expect(metrics.breached).toBe(1);
    expect(metrics.inProgress).toBe(1);
  });

  // --- SLA states ---

  it("returns on_track when no dueAt", () => {
    const task = { ...baseTask, dueAt: null };
    expect(computeSlaState(task, new Date("2026-02-24T09:00:00.000Z"))).toBe("on_track");
  });

  it("returns on_track for completed tasks even if overdue", () => {
    const task = { ...baseTask, status: "completed" as const, dueAt: "2026-02-24T08:00:00.000Z" };
    expect(computeSlaState(task, new Date("2026-02-24T11:00:00.000Z"))).toBe("on_track");
  });

  it("returns warning when within SLA warning threshold", () => {
    // high priority = 30 min warning. Due in 20 min → warning
    const task = { ...baseTask, priority: "high" as const, dueAt: "2026-02-24T11:20:00.000Z" };
    expect(computeSlaState(task, new Date("2026-02-24T11:00:00.000Z"))).toBe("warning");
  });

  it("returns on_track when well within SLA", () => {
    const task = { ...baseTask, priority: "low" as const, dueAt: "2026-02-24T15:00:00.000Z" };
    expect(computeSlaState(task, new Date("2026-02-24T11:00:00.000Z"))).toBe("on_track");
  });

  // --- Filter by priority ---

  it("filters by priority", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      { ...baseTask, id: "task-2", priority: "low" },
    ];
    const result = filterTasks(tasks, { priorities: ["high"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("task-1");
  });

  // --- Filter by type ---

  it("filters by task type", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      { ...baseTask, id: "task-2", type: "lab" },
    ];
    const result = filterTasks(tasks, { types: ["lab"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("task-2");
  });

  // --- Filter by assignee ---

  it("filters by assignee ID", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      { ...baseTask, id: "task-2", assignedTo: "staff-2" },
    ];
    const result = filterTasks(tasks, { assigneeIds: ["staff-2"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("task-2");
  });

  it("excludes unassigned tasks when filtering by assignee", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      { ...baseTask, assignedTo: null },
    ];
    const result = filterTasks(tasks, { assigneeIds: ["staff-1"] });
    expect(result).toHaveLength(0);
  });

  // --- Filter by lane ---

  it("filters by lane status", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      { ...baseTask, id: "task-2", status: "completed" },
    ];
    const result = filterTasks(tasks, { lanes: ["completed"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("task-2");
  });

  // --- sortTasksForLane ---

  it("sorts breached tasks before on_track", () => {
    const now = new Date("2026-02-24T11:00:00.000Z");
    const tasks: FulfillmentTaskViewModel[] = [
      { ...baseTask, id: "on-track", dueAt: "2026-02-24T15:00:00.000Z", priority: "high" },
      { ...baseTask, id: "breached", dueAt: "2026-02-24T09:00:00.000Z", priority: "low" },
    ];
    const sorted = sortTasksForLane(tasks, now);
    expect(sorted[0].id).toBe("breached");
  });

  it("sorts higher priority first when SLA is equal", () => {
    const now = new Date("2026-02-24T08:00:00.000Z");
    const tasks: FulfillmentTaskViewModel[] = [
      { ...baseTask, id: "low", priority: "low", dueAt: "2026-02-24T15:00:00.000Z" },
      { ...baseTask, id: "urgent", priority: "urgent", dueAt: "2026-02-24T15:00:00.000Z" },
    ];
    const sorted = sortTasksForLane(tasks, now);
    expect(sorted[0].id).toBe("urgent");
  });

  it("sorts by updatedAt when SLA and priority are equal", () => {
    const now = new Date("2026-02-24T08:00:00.000Z");
    const tasks: FulfillmentTaskViewModel[] = [
      { ...baseTask, id: "newer", updatedAt: "2026-02-24T10:00:00.000Z", dueAt: "2026-02-24T15:00:00.000Z" },
      { ...baseTask, id: "older", updatedAt: "2026-02-24T09:00:00.000Z", dueAt: "2026-02-24T15:00:00.000Z" },
    ];
    const sorted = sortTasksForLane(tasks, now);
    expect(sorted[0].id).toBe("older");
  });

  // --- Transition edge cases ---

  it("blocks transition to same lane", () => {
    const result = canTransitionTask(
      { task: baseTask, to: "pending", actorId: "staff-1" },
      { laneCounts: { pending: 1, in_progress: 0, completed: 0, cancelled: 0 }, wipLimits: {} },
    );
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("already");
  });

  it("allows cancel with reason", () => {
    const result = canTransitionTask(
      { task: baseTask, to: "cancelled", actorId: "staff-1", reason: "Duplicate" },
      { laneCounts: { pending: 1, in_progress: 0, completed: 0, cancelled: 0 }, wipLimits: {} },
    );
    expect(result.allowed).toBe(true);
  });

  it("applyTransition returns error for missing task", () => {
    const result = applyTransition([], {
      taskId: "nonexistent",
      to: "completed",
      actorId: "staff-1",
      source: "quick_action",
    });
    expect(result.error).toBe("Task not found.");
    expect(result.event).toBeNull();
  });

  // --- Bulk transition with errors ---

  it("bulk transition collects errors for blocked tasks", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      baseTask,
      { ...baseTask, id: "task-2", status: "pending" },
    ];

    const result = applyBulkTransition(tasks, {
      taskIds: ["task-1", "task-2"],
      to: "cancelled",
      actorId: "staff-1",
      source: "bulk_action",
      // No reason provided — should block both
    });

    expect(result.errors).toHaveLength(2);
    expect(result.events).toHaveLength(0);
  });

  // --- Board metrics lane counts ---

  it("computes byLane counts correctly", () => {
    const tasks: FulfillmentTaskViewModel[] = [
      { ...baseTask, status: "pending" },
      { ...baseTask, id: "t2", status: "pending" },
      { ...baseTask, id: "t3", status: "in_progress" },
      { ...baseTask, id: "t4", status: "completed" },
    ];
    const metrics = computeBoardMetrics(tasks);
    expect(metrics.byLane.pending).toBe(2);
    expect(metrics.byLane.in_progress).toBe(1);
    expect(metrics.byLane.completed).toBe(1);
    expect(metrics.byLane.cancelled).toBe(0);
  });
});

