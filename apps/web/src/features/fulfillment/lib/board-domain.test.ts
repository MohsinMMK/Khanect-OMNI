import { describe, expect, it } from "vitest";

import {
  applyBulkTransition,
  applyTransition,
  canTransitionTask,
  computeBoardMetrics,
  computeSlaState,
  filterTasks,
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
});

