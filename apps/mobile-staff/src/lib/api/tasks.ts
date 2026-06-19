import type { Task } from '@khanect/data-layer';
import {
  enqueueSyncItem,
  getTaskById,
  updateTaskPriorityOptimistic,
  updateTaskStatusOptimistic,
  upsertTask,
} from '../../db';
import { queueOfflineError } from '../error/offline-queue';
import { mobileStaffTrpcClient } from '../trpc/client';
import { normalizeTask } from '../trpc/task-normalizer';
import { useAuthStore } from '../../stores/authStore';

type TaskPriority = Task['priority'];

export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const existingTask = await getTaskById(taskId);
  const currentUserId = useAuthStore.getState().user?.id;
  const optimisticTask = await updateTaskStatusOptimistic(taskId, status, currentUserId);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      status,
      lock_version: existingTask?.lock_version,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.tasks.update',
    });
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_status',
      payload: {
        id: taskId,
        status,
        assigned_to: existingTask?.assigned_to,
        lock_version: existingTask?.lock_version,
      },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });

    if (optimisticTask) {
      return optimisticTask;
    }

    const cachedTask = await getTaskById(taskId);
    if (cachedTask) {
      return cachedTask;
    }

    throw error;
  }
}

export async function updateTaskPriority(taskId: string, priority: TaskPriority): Promise<Task> {
  const existingTask = await getTaskById(taskId);
  const optimisticTask = await updateTaskPriorityOptimistic(taskId, priority);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      priority,
      lock_version: existingTask?.lock_version,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.tasks.update',
    });
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_priority',
      payload: {
        id: taskId,
        priority,
        assigned_to: existingTask?.assigned_to,
        lock_version: existingTask?.lock_version,
      },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });

    if (optimisticTask) {
      return optimisticTask;
    }

    const cachedTask = await getTaskById(taskId);
    if (cachedTask) {
      return cachedTask;
    }

    throw error;
  }
}