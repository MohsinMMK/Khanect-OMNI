import type { Task } from '@khanect/data-layer';
import { getStaffDatabase } from '../database';
import { TaskModel } from '../models';
import { asString, RawRecord, toTimestamp, registerRepositoryCache } from './utils';

const TASK_STATUSES: Task['status'][] = ['pending', 'in_progress', 'completed', 'cancelled'];
const TASK_PRIORITIES: Task['priority'][] = ['low', 'medium', 'high', 'urgent'];

function normalizeStatus(value: string | undefined): Task['status'] {
  return TASK_STATUSES.includes(value as Task['status']) ? (value as Task['status']) : 'pending';
}

function normalizePriority(value: string | undefined): Task['priority'] {
  return TASK_PRIORITIES.includes(value as Task['priority']) ? (value as Task['priority']) : 'medium';
}

function parseTask(raw: RawRecord): Task | null {
  const id = asString(raw.id);
  const tenantId = asString(raw.tenant_id);
  const assignedTo = asString(raw.assigned_to);
  const createdBy = asString(raw.created_by);
  const title = asString(raw.title);
  const createdAt = asString(raw.created_at_iso);
  const updatedAt = asString(raw.updated_at_iso);

  if (!id || !tenantId || !assignedTo || !createdBy || !title || !createdAt || !updatedAt) {
    return null;
  }

  return {
    id,
    tenant_id: tenantId,
    assigned_to: assignedTo,
    created_by: createdBy,
    title,
    description: asString(raw.description) ?? null,
    priority: normalizePriority(asString(raw.priority)),
    status: normalizeStatus(asString(raw.status)),
    due_at: asString(raw.due_at) ?? null,
    completed_at: asString(raw.completed_at) ?? null,
    completed_by: asString(raw.completed_by) ?? null,
    claimed_by: asString(raw.claimed_by) ?? null,
    claimed_at: asString(raw.claimed_at) ?? null,
    lock_version: typeof raw.lock_version === 'number' ? raw.lock_version : 1,
    created_at: createdAt,
    updated_at: updatedAt,
  };
}

function writeTaskRaw(raw: RawRecord, task: Task): void {
  raw.id = task.id;
  raw.tenant_id = task.tenant_id;
  raw.assigned_to = task.assigned_to;
  raw.created_by = task.created_by;
  raw.title = task.title;
  raw.description = task.description ?? null;
  raw.priority = task.priority;
  raw.status = task.status;
  raw.due_at = task.due_at ?? null;
  raw.completed_at = task.completed_at ?? null;
  raw.completed_by = task.completed_by ?? null;
  raw.claimed_by = task.claimed_by ?? null;
  raw.claimed_at = task.claimed_at ?? null;
  raw.lock_version = task.lock_version ?? 1;
  raw.created_at_iso = task.created_at;
  raw.updated_at_iso = task.updated_at;
}

const taskCache = new Map<string, Task>();
let hydrated = false;
registerRepositoryCache(() => {
  taskCache.clear();
  hydrated = false;
});

async function hydrateCache(): Promise<void> {
  if (hydrated) {
    return;
  }
  hydrated = true;

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const records = await database.get<TaskModel>('tasks').query().fetch();
    for (const record of records) {
      const task = parseTask(record._raw as RawRecord);
      if (task) {
        taskCache.set(task.id, task);
      }
    }
  } catch (error) {
    console.log('Unable to hydrate task cache from WatermelonDB.', error);
  }
}

async function persistTasks(tasks: Task[]): Promise<void> {
  if (tasks.length === 0) {
    return;
  }

  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<TaskModel>('tasks');
    await database.write(async () => {
      for (const task of tasks) {
        let record: TaskModel | null = null;
        try {
          record = await collection.find(task.id);
        } catch {
          record = null;
        }

        if (record) {
          await record.update((mutable) => {
            writeTaskRaw(mutable._raw as RawRecord, task);
          });
          continue;
        }

        await collection.create((mutable) => {
          writeTaskRaw(mutable._raw as RawRecord, task);
        });
      }
    });
  } catch (error) {
    console.log('Unable to persist tasks to WatermelonDB.', error);
  }
}

export async function listTasks(filters?: {
  status?: Task['status'][];
  priority?: Task['priority'][];
}): Promise<Task[]> {
  await hydrateCache();

  let items = Array.from(taskCache.values());
  if (filters?.status?.length) {
    const statuses = new Set(filters.status);
    items = items.filter((task) => statuses.has(task.status));
  }
  if (filters?.priority?.length) {
    const priorities = new Set(filters.priority);
    items = items.filter((task) => priorities.has(task.priority));
  }

  return items.sort((a, b) => {
    const dueDiff = toTimestamp(a.due_at ?? undefined) - toTimestamp(b.due_at ?? undefined);
    if (dueDiff !== 0) {
      return dueDiff;
    }
    return toTimestamp(b.updated_at) - toTimestamp(a.updated_at);
  });
}

export async function getTaskById(taskId: string): Promise<Task | null> {
  await hydrateCache();
  return taskCache.get(taskId) ?? null;
}

export async function upsertTasks(tasks: Task[]): Promise<void> {
  await hydrateCache();
  for (const task of tasks) {
    taskCache.set(task.id, task);
  }
  await persistTasks(tasks);
}

export async function upsertTask(task: Task): Promise<void> {
  await upsertTasks([task]);
}

export async function updateTaskStatusOptimistic(
  taskId: string,
  status: 'in_progress' | 'completed',
  currentUserId?: string,
): Promise<Task | null> {
  await hydrateCache();

  const existing = taskCache.get(taskId);
  if (!existing) {
    return null;
  }

  const now = new Date().toISOString();
  const isClaiming = existing.status === 'pending' && status === 'in_progress';
  const optimisticTask: Task = {
    ...existing,
    status,
    completed_at: status === 'completed' ? now : existing.completed_at,
    completed_by: status === 'completed' ? (currentUserId ?? existing.completed_by) : existing.completed_by,
    claimed_by: isClaiming ? (currentUserId ?? existing.claimed_by) : existing.claimed_by,
    claimed_at: isClaiming ? now : existing.claimed_at,
    lock_version: (existing.lock_version ?? 1) + 1,
    updated_at: now,
  };

  taskCache.set(taskId, optimisticTask);
  await persistTasks([optimisticTask]);
  return optimisticTask;
}

export async function updateTaskPriorityOptimistic(
  taskId: string,
  priority: Task['priority']
): Promise<Task | null> {
  await hydrateCache();

  const existing = taskCache.get(taskId);
  if (!existing) {
    return null;
  }

  const optimisticTask: Task = {
    ...existing,
    priority,
    updated_at: new Date().toISOString(),
  };

  taskCache.set(taskId, optimisticTask);
  await persistTasks([optimisticTask]);
  return optimisticTask;
}
