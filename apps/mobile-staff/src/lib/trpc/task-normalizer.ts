import type { MobileTask as RemoteTask } from '@khanect/api-client';
import type { Task } from '../api';

function toOptionalString(value: string | null | undefined): string | undefined {
  return value ?? undefined;
}

export function normalizeTask(task: RemoteTask): Task {
  return {
    ...task,
    description: toOptionalString(task.description),
    due_at: toOptionalString(task.due_at),
    completed_at: toOptionalString(task.completed_at),
  };
}
