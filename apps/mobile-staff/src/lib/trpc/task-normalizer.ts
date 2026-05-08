import type { MobileTask as RemoteTask } from '@khanect/api-client';
import type { Task } from '@khanect/data-layer';

export function normalizeTask(task: RemoteTask): Task {
  return {
    ...task,
    description: task.description ?? null,
    due_at: task.due_at ?? null,
    completed_at: task.completed_at ?? null,
    completed_by: task.completed_by ?? null,
    claimed_by: task.claimed_by ?? null,
    claimed_at: task.claimed_at ?? null,
    lock_version: task.lock_version ?? 1,
  };
}
