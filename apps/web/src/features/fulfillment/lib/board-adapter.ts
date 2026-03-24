import {
  applyBulkTransition,
  applyTransition,
  filterTasks,
  type BoardFilters,
  type BulkTransitionRequest,
  type FulfillmentTaskViewModel,
  type TaskPriority,
  type TaskType,
  type TransitionEvent,
  type TransitionRequest,
} from "@/features/fulfillment/lib/board-domain";
import { getWebTrpcClient } from "@/lib/trpc/client";

function getRelativeIso(minutesFromNow: number): string {
  return new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString();
}

export const MOCK_FULFILLMENT_TASKS: FulfillmentTaskViewModel[] = [
  {
    id: "ful-001",
    tenantId: "tenant-alpha",
    title: "Amoxicillin 500mg refill",
    patientLabel: "Sarah Connor",
    type: "rx",
    priority: "high",
    status: "pending",
    assignedTo: "staff-fulfillment-1",
    dueAt: getRelativeIso(20),
    createdAt: getRelativeIso(-80),
    updatedAt: getRelativeIso(-25),
  },
  {
    id: "ful-002",
    tenantId: "tenant-alpha",
    title: "CBC and lipid panel",
    patientLabel: "John Doe",
    type: "lab",
    priority: "medium",
    status: "in_progress",
    assignedTo: "staff-fulfillment-2",
    dueAt: getRelativeIso(-10),
    createdAt: getRelativeIso(-120),
    updatedAt: getRelativeIso(-35),
  },
  {
    id: "ful-003",
    tenantId: "tenant-alpha",
    title: "Surgical kit B dispatch",
    patientLabel: "OR Room 3",
    type: "supply",
    priority: "urgent",
    status: "pending",
    assignedTo: "staff-fulfillment-3",
    dueAt: getRelativeIso(8),
    createdAt: getRelativeIso(-40),
    updatedAt: getRelativeIso(-8),
  },
  {
    id: "ful-004",
    tenantId: "tenant-alpha",
    title: "Metformin 1000mg verification",
    patientLabel: "Jane Smith",
    type: "rx",
    priority: "low",
    status: "completed",
    assignedTo: "staff-fulfillment-1",
    dueAt: getRelativeIso(-150),
    createdAt: getRelativeIso(-240),
    updatedAt: getRelativeIso(-80),
  },
  {
    id: "ful-005",
    tenantId: "tenant-alpha",
    title: "Urinalysis pickup",
    patientLabel: "Robert Paulson",
    type: "lab",
    priority: "high",
    status: "in_progress",
    assignedTo: "staff-fulfillment-2",
    dueAt: getRelativeIso(35),
    createdAt: getRelativeIso(-90),
    updatedAt: getRelativeIso(-12),
  },
  {
    id: "ful-006",
    tenantId: "tenant-alpha",
    title: "IV tubing set restock",
    patientLabel: "ER Bed 4",
    type: "supply",
    priority: "medium",
    status: "cancelled",
    assignedTo: "staff-fulfillment-4",
    dueAt: getRelativeIso(-50),
    createdAt: getRelativeIso(-180),
    updatedAt: getRelativeIso(-60),
    lastTransitionReason: "Duplicate request",
  },
];

export interface ApiTaskRow {
  id: string;
  tenant_id: string;
  assigned_to: string | null;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  due_at?: string | null;
  created_at: string;
  updated_at: string;
}

interface ApiListResponse {
  data: ApiTaskRow[];
  total?: number;
  offset?: number;
  limit?: number;
}

interface ApiDetailResponse {
  data: ApiTaskRow;
}

export function inferTaskType(title: string, description?: string | null): TaskType {
  const text = `${title} ${description ?? ""}`.toLowerCase();
  if (/cbc|panel|lab|test|urinalysis|sample|lipid/.test(text)) return "lab";
  if (/amoxicillin|metformin|rx|capsule|tablet|medication|pharmacy/.test(text)) return "rx";
  if (/kit|tubing|supply|iv|stock|inventory|dispatch/.test(text)) return "supply";
  return "service";
}

export function mapApiTaskToBoardTask(
  row: ApiTaskRow,
  previous?: FulfillmentTaskViewModel,
): FulfillmentTaskViewModel {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    title: row.title,
    patientLabel: row.description?.split("\n")[0]?.trim() || previous?.patientLabel || "General queue",
    type: inferTaskType(row.title, row.description),
    priority: row.priority,
    status: row.status,
    assignedTo: row.assigned_to,
    dueAt: row.due_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastTransitionAt: previous?.lastTransitionAt,
    lastTransitionBy: previous?.lastTransitionBy,
    lastTransitionReason: previous?.lastTransitionReason,
  };
}

function buildQuery(filters?: BoardFilters): string {
  const params = new URLSearchParams();
  if (filters?.lanes?.length) params.set("status", filters.lanes.join(","));
  if (filters?.priorities?.length) params.set("priority", filters.priorities.join(","));
  params.set("limit", "100");
  return params.toString();
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Unexpected adapter error";
}

async function readJson<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as T | { error?: { message?: string } };
  if (!response.ok) {
    const message = (payload as { error?: { message?: string } }).error?.message || "Request failed";
    throw new Error(message);
  }
  return payload as T;
}

function mergeById(tasks: FulfillmentTaskViewModel[], replacement: FulfillmentTaskViewModel): FulfillmentTaskViewModel[] {
  const index = tasks.findIndex((task) => task.id === replacement.id);
  if (index === -1) return [replacement, ...tasks];
  const next = [...tasks];
  next[index] = replacement;
  return next;
}

export interface BoardAdapter {
  fetchTasks(filters?: BoardFilters): Promise<FulfillmentTaskViewModel[]>;
  transitionTask(
    request: TransitionRequest,
  ): Promise<{ tasks: FulfillmentTaskViewModel[]; event: TransitionEvent | null; error: string | null }>;
  bulkTransition(
    request: BulkTransitionRequest,
  ): Promise<{
    tasks: FulfillmentTaskViewModel[];
    events: TransitionEvent[];
    errors: Array<{ taskId: string; message: string }>;
  }>;
  updateTaskPriority(taskId: string, priority: TaskPriority): Promise<FulfillmentTaskViewModel | null>;
  logTransition(event: TransitionEvent): Promise<void>;
  getTransitionLog(): TransitionEvent[];
}

export function createLocalBoardAdapter(initialTasks = MOCK_FULFILLMENT_TASKS): BoardAdapter {
  let tasks = [...initialTasks];
  const transitionLog: TransitionEvent[] = [];

  return {
    async fetchTasks(filters) {
      if (!filters) return [...tasks];
      return filterTasks(tasks, filters);
    },
    async transitionTask(request) {
      const result = applyTransition(tasks, request);
      if (!result.error) tasks = result.tasks;
      return result;
    },
    async bulkTransition(request) {
      const result = applyBulkTransition(tasks, request);
      tasks = result.tasks;
      return result;
    },
    async updateTaskPriority(taskId, priority) {
      const target = tasks.find((task) => task.id === taskId);
      if (!target) return null;
      const updated: FulfillmentTaskViewModel = {
        ...target,
        priority,
        updatedAt: new Date().toISOString(),
      };
      tasks = mergeById(tasks, updated);
      return updated;
    },
    async logTransition(event) {
      transitionLog.unshift(event);
    },
    getTransitionLog() {
      return [...transitionLog];
    },
  };
}

export function createHttpBoardAdapter(
  baseUrl = "/api/v1/mobile/tasks",
  fallbackTasks = MOCK_FULFILLMENT_TASKS,
): BoardAdapter {
  let tasks: FulfillmentTaskViewModel[] = [];
  const transitionLog: TransitionEvent[] = [];

  const fallbackAdapter = createLocalBoardAdapter(fallbackTasks);

  async function safeFetch(url: string, init?: RequestInit): Promise<Response> {
    return fetch(url, {
      credentials: "include",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
  }

  return {
    async fetchTasks(filters) {
      try {
        const query = buildQuery(filters);
        const response = await safeFetch(query ? `${baseUrl}?${query}` : baseUrl);
        const json = await readJson<ApiListResponse>(response);
        tasks = (json.data ?? []).map((row) => {
          const previous = tasks.find((task) => task.id === row.id);
          return mapApiTaskToBoardTask(row, previous);
        });
        return filters ? filterTasks(tasks, filters) : [...tasks];
      } catch {
        if (tasks.length > 0) {
          return filters ? filterTasks(tasks, filters) : [...tasks];
        }
        return fallbackAdapter.fetchTasks(filters);
      }
    },

    async transitionTask(request) {
      try {
        if (tasks.length === 0) {
          await this.fetchTasks();
        }

        const optimistic = applyTransition(tasks, request);
        if (optimistic.error) return optimistic;

        const response = await safeFetch(`${baseUrl}/${request.taskId}`, {
          method: "PATCH",
          body: JSON.stringify({ status: request.to }),
        });
        const json = await readJson<ApiDetailResponse>(response);

        const updated = mapApiTaskToBoardTask(
          json.data,
          optimistic.tasks.find((task) => task.id === request.taskId),
        );
        tasks = mergeById(optimistic.tasks, updated);

        return {
          tasks,
          event: optimistic.event,
          error: null,
        };
      } catch (error) {
        return {
          tasks,
          event: null,
          error: getErrorMessage(error),
        };
      }
    },

    async bulkTransition(request) {
      const events: TransitionEvent[] = [];
      const errors: Array<{ taskId: string; message: string }> = [];

      for (const taskId of request.taskIds) {
        const result = await this.transitionTask({
          taskId,
          to: request.to,
          actorId: request.actorId,
          reason: request.reason,
          source: request.source,
          wipLimits: request.wipLimits,
        });

        if (result.error) {
          errors.push({ taskId, message: result.error });
          continue;
        }

        if (result.event) events.push(result.event);
        tasks = result.tasks;
      }

      return {
        tasks,
        events,
        errors,
      };
    },

    async updateTaskPriority(taskId, priority) {
      try {
        if (tasks.length === 0) {
          await this.fetchTasks();
        }

        const current = tasks.find((task) => task.id === taskId);
        if (!current) return null;

        const response = await safeFetch(`${baseUrl}/${taskId}`, {
          method: "PATCH",
          body: JSON.stringify({ priority }),
        });
        const json = await readJson<ApiDetailResponse>(response);

        const updated = mapApiTaskToBoardTask(json.data, current);
        tasks = mergeById(tasks, updated);
        return updated;
      } catch {
        const fallbackUpdated = await fallbackAdapter.updateTaskPriority(taskId, priority);
        if (fallbackUpdated) {
          tasks = mergeById(tasks, fallbackUpdated);
        }
        return fallbackUpdated;
      }
    },

    async logTransition(event) {
      transitionLog.unshift(event);
    },

    getTransitionLog() {
      return [...transitionLog];
    },
  };
}

export function createTrpcBoardAdapter(
  fallbackTasks = MOCK_FULFILLMENT_TASKS,
): BoardAdapter {
  let tasks: FulfillmentTaskViewModel[] = [];
  const transitionLog: TransitionEvent[] = [];
  const fallbackAdapter = createLocalBoardAdapter(fallbackTasks);

  function mapTaskRows(rows: ApiTaskRow[]) {
    return rows.map((row) => {
      const previous = tasks.find((task) => task.id === row.id);
      return mapApiTaskToBoardTask(row, previous);
    });
  }

  return {
    async fetchTasks(filters) {
      try {
        const trpc = getWebTrpcClient();
        const payload = (await trpc.mobile.tasks.list.query({
          status: filters?.lanes,
          priority: filters?.priorities,
          limit: 100,
        })) as { data?: ApiTaskRow[] };

        const rows = (payload.data ?? []) as ApiTaskRow[];
        tasks = mapTaskRows(rows);
        return filters ? filterTasks(tasks, filters) : [...tasks];
      } catch {
        if (tasks.length > 0) {
          return filters ? filterTasks(tasks, filters) : [...tasks];
        }
        return fallbackAdapter.fetchTasks(filters);
      }
    },

    async transitionTask(request) {
      try {
        if (tasks.length === 0) {
          await this.fetchTasks();
        }

        const optimistic = applyTransition(tasks, request);
        if (optimistic.error) return optimistic;

        const trpc = getWebTrpcClient();
        const payload = (await trpc.mobile.tasks.update.mutate({
          id: request.taskId,
          status: request.to,
        })) as { data: ApiTaskRow };

        const updated = mapApiTaskToBoardTask(
          payload.data as ApiTaskRow,
          optimistic.tasks.find((task) => task.id === request.taskId),
        );
        tasks = mergeById(optimistic.tasks, updated);

        return {
          tasks,
          event: optimistic.event,
          error: null,
        };
      } catch (error) {
        return {
          tasks,
          event: null,
          error: getErrorMessage(error),
        };
      }
    },

    async bulkTransition(request) {
      const events: TransitionEvent[] = [];
      const errors: Array<{ taskId: string; message: string }> = [];

      for (const taskId of request.taskIds) {
        const result = await this.transitionTask({
          taskId,
          to: request.to,
          actorId: request.actorId,
          reason: request.reason,
          source: request.source,
          wipLimits: request.wipLimits,
        });

        if (result.error) {
          errors.push({ taskId, message: result.error });
          continue;
        }

        if (result.event) events.push(result.event);
        tasks = result.tasks;
      }

      return {
        tasks,
        events,
        errors,
      };
    },

    async updateTaskPriority(taskId, priority) {
      try {
        if (tasks.length === 0) {
          await this.fetchTasks();
        }

        const current = tasks.find((task) => task.id === taskId);
        if (!current) return null;

        const trpc = getWebTrpcClient();
        const payload = (await trpc.mobile.tasks.update.mutate({
          id: taskId,
          priority,
        })) as { data: ApiTaskRow };

        const updated = mapApiTaskToBoardTask(payload.data as ApiTaskRow, current);
        tasks = mergeById(tasks, updated);
        return updated;
      } catch {
        const fallbackUpdated = await fallbackAdapter.updateTaskPriority(taskId, priority);
        if (fallbackUpdated) {
          tasks = mergeById(tasks, fallbackUpdated);
        }
        return fallbackUpdated;
      }
    },

    async logTransition(event) {
      transitionLog.unshift(event);
    },

    getTransitionLog() {
      return [...transitionLog];
    },
  };
}
