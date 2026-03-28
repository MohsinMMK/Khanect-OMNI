import type { MobileTask as RemoteTask } from '@khanect/api-client';
import type { Task } from '@khanect/data-layer';

export function normalizeTask(task: RemoteTask): Task {
  return {
    ...task,
    description: task.description ?? null,
    due_at: task.due_at ?? null,
    completed_at: task.completed_at ?? null,
  };
}
