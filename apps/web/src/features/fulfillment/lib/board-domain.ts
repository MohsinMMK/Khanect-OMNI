export type FulfillmentLaneId = "pending" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskType = "rx" | "lab" | "supply" | "service";
export type TaskSlaState = "on_track" | "warning" | "breached";
export type TransitionSource = "drag_drop" | "bulk_action" | "quick_action" | "system";

export interface FulfillmentTaskViewModel {
  id: string;
  tenantId: string;
  title: string;
  patientLabel: string;
  type: TaskType;
  priority: TaskPriority;
  status: FulfillmentLaneId;
  assignedTo: string | null;
  dueAt?: string | null;
  createdAt: string;
  updatedAt: string;
  lastTransitionAt?: string;
  lastTransitionBy?: string;
  lastTransitionReason?: string;
}

export interface TransitionEvent {
  taskId: string;
  from: FulfillmentLaneId;
  to: FulfillmentLaneId;
  actorId: string;
  timestamp: string;
  reason?: string;
  source: TransitionSource;
}

export interface TransitionInput {
  task: FulfillmentTaskViewModel;
  to: FulfillmentLaneId;
  actorId: string;
  reason?: string;
  source?: TransitionSource;
}

export interface TransitionPolicyContext {
  laneCounts: Record<FulfillmentLaneId, number>;
  wipLimits: Partial<Record<FulfillmentLaneId, number>>;
}

export interface BoardFilters {
  search?: string;
  priorities?: TaskPriority[];
  lanes?: FulfillmentLaneId[];
  types?: TaskType[];
  assigneeIds?: string[];
  onlyOverdue?: boolean;
}

export interface TransitionRequest {
  taskId: string;
  to: FulfillmentLaneId;
  actorId: string;
  reason?: string;
  source?: TransitionSource;
  wipLimits?: Partial<Record<FulfillmentLaneId, number>>;
}

export interface BulkTransitionRequest {
  taskIds: string[];
  to: FulfillmentLaneId;
  actorId: string;
  reason?: string;
  source?: TransitionSource;
  wipLimits?: Partial<Record<FulfillmentLaneId, number>>;
}

const SLA_WARNING_MINUTES: Record<TaskPriority, number> = {
  low: 120,
  medium: 60,
  high: 30,
  urgent: 15,
};

export const LANE_CONFIG: Record<FulfillmentLaneId, { label: string; tone: string }> = {
  pending: { label: "Pending", tone: "amber" },
  in_progress: { label: "In Progress", tone: "blue" },
  completed: { label: "Completed", tone: "emerald" },
  cancelled: { label: "Cancelled", tone: "slate" },
};

function isClosedTask(status: FulfillmentLaneId): boolean {
  return status === "completed" || status === "cancelled";
}

export function computeSlaState(task: FulfillmentTaskViewModel, now = new Date()): TaskSlaState {
  if (!task.dueAt) return "on_track";

  const due = new Date(task.dueAt);
  if (Number.isNaN(due.getTime())) return "on_track";

  if (isClosedTask(task.status)) return "on_track";
  if (due.getTime() <= now.getTime()) return "breached";

  const remainingMs = due.getTime() - now.getTime();
  const warningMs = SLA_WARNING_MINUTES[task.priority] * 60 * 1000;
  return remainingMs <= warningMs ? "warning" : "on_track";
}

export function canTransitionTask(
  input: TransitionInput,
  context: TransitionPolicyContext,
): { allowed: boolean; reason?: string } {
  const { task, to, reason } = input;

  if (task.status === to) {
    return { allowed: false, reason: "Task is already in this lane." };
  }

  if (to === "cancelled" && !reason?.trim()) {
    return { allowed: false, reason: "A cancellation reason is required." };
  }

  if (to === "in_progress") {
    const limit = context.wipLimits.in_progress;
    if (typeof limit === "number" && context.laneCounts.in_progress >= limit) {
      return { allowed: false, reason: "WIP limit reached for In Progress lane." };
    }
  }

  return { allowed: true };
}

function getLaneCounts(tasks: FulfillmentTaskViewModel[]): Record<FulfillmentLaneId, number> {
  return tasks.reduce<Record<FulfillmentLaneId, number>>(
    (acc, task) => {
      acc[task.status] += 1;
      return acc;
    },
    { pending: 0, in_progress: 0, completed: 0, cancelled: 0 },
  );
}

function updateTaskStatus(
  task: FulfillmentTaskViewModel,
  to: FulfillmentLaneId,
  now: Date,
): FulfillmentTaskViewModel {
  return {
    ...task,
    status: to,
    updatedAt: now.toISOString(),
  };
}

export function applyTransition(
  tasks: FulfillmentTaskViewModel[],
  request: TransitionRequest,
): { tasks: FulfillmentTaskViewModel[]; event: TransitionEvent | null; error: string | null } {
  const index = tasks.findIndex((task) => task.id === request.taskId);
  if (index === -1) {
    return { tasks, event: null, error: "Task not found." };
  }

  const currentTask = tasks[index];
  const laneCounts = getLaneCounts(tasks);
  const policy = canTransitionTask(
    {
      task: currentTask,
      to: request.to,
      actorId: request.actorId,
      reason: request.reason,
      source: request.source,
    },
    {
      laneCounts,
      wipLimits: request.wipLimits ?? {},
    },
  );

  if (!policy.allowed) {
    return { tasks, event: null, error: policy.reason ?? "Transition blocked." };
  }

  const now = new Date();
  const nextTasks = [...tasks];
  nextTasks[index] = updateTaskStatus(currentTask, request.to, now);
  nextTasks[index].lastTransitionAt = now.toISOString();
  nextTasks[index].lastTransitionBy = request.actorId;
  nextTasks[index].lastTransitionReason = request.reason;

  const event: TransitionEvent = {
    taskId: currentTask.id,
    from: currentTask.status,
    to: request.to,
    actorId: request.actorId,
    timestamp: now.toISOString(),
    reason: request.reason,
    source: request.source ?? "quick_action",
  };

  return { tasks: nextTasks, event, error: null };
}

export function applyBulkTransition(
  tasks: FulfillmentTaskViewModel[],
  request: BulkTransitionRequest,
): {
  tasks: FulfillmentTaskViewModel[];
  events: TransitionEvent[];
  errors: Array<{ taskId: string; message: string }>;
} {
  let nextTasks = [...tasks];
  const events: TransitionEvent[] = [];
  const errors: Array<{ taskId: string; message: string }> = [];

  for (const taskId of request.taskIds) {
    const result = applyTransition(nextTasks, {
      taskId,
      to: request.to,
      actorId: request.actorId,
      reason: request.reason,
      source: request.source ?? "bulk_action",
      wipLimits: request.wipLimits,
    });

    if (result.error) {
      errors.push({ taskId, message: result.error });
      continue;
    }

    nextTasks = result.tasks;
    if (result.event) events.push(result.event);
  }

  return { tasks: nextTasks, events, errors };
}

function isOverdue(task: FulfillmentTaskViewModel, now: Date): boolean {
  if (!task.dueAt || isClosedTask(task.status)) return false;
  const due = new Date(task.dueAt);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < now.getTime();
}

export function filterTasks(
  tasks: FulfillmentTaskViewModel[],
  filters: BoardFilters,
  now = new Date(),
): FulfillmentTaskViewModel[] {
  const search = filters.search?.trim().toLowerCase();

  return tasks.filter((task) => {
    if (search) {
      const title = task.title.toLowerCase();
      const patientLabel = task.patientLabel.toLowerCase();
      if (!title.includes(search) && !patientLabel.includes(search)) return false;
    }
    if (filters.priorities?.length && !filters.priorities.includes(task.priority)) return false;
    if (filters.lanes?.length && !filters.lanes.includes(task.status)) return false;
    if (filters.types?.length && !filters.types.includes(task.type)) return false;
    if (filters.assigneeIds?.length && (!task.assignedTo || !filters.assigneeIds.includes(task.assignedTo))) return false;
    if (filters.onlyOverdue && !isOverdue(task, now)) return false;
    return true;
  });
}

export function computeBoardMetrics(tasks: FulfillmentTaskViewModel[], now = new Date()): {
  total: number;
  inProgress: number;
  overdue: number;
  breached: number;
  byLane: Record<FulfillmentLaneId, number>;
} {
  const byLane = getLaneCounts(tasks);
  const overdue = tasks.filter((task) => isOverdue(task, now)).length;
  const breached = tasks.filter((task) => computeSlaState(task, now) === "breached").length;

  return {
    total: tasks.length,
    inProgress: byLane.in_progress,
    overdue,
    breached,
    byLane,
  };
}

const PRIORITY_SCORE: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const SLA_SCORE: Record<TaskSlaState, number> = {
  breached: 3,
  warning: 2,
  on_track: 1,
};

export function sortTasksForLane(
  tasks: FulfillmentTaskViewModel[],
  now = new Date(),
): FulfillmentTaskViewModel[] {
  return [...tasks].sort((a, b) => {
    const slaDiff = SLA_SCORE[computeSlaState(b, now)] - SLA_SCORE[computeSlaState(a, now)];
    if (slaDiff !== 0) return slaDiff;

    const priorityDiff = PRIORITY_SCORE[b.priority] - PRIORITY_SCORE[a.priority];
    if (priorityDiff !== 0) return priorityDiff;

    return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
  });
}
