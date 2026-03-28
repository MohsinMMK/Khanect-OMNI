import type { Task } from '@khanect/data-layer';
import { tasksKeys } from '@khanect/data-layer';
import { normalizeTask } from '../trpc/task-normalizer';
import {
  isSyncableTaskPriority,
  isSyncableTaskStatus,
  resolveTaskPriorityConflict,
  resolveTaskStatusConflict,
} from './conflictPolicy';
import { recordStaffReconciliationTelemetryEvent } from './reconciliationTelemetry';

const DEFAULT_SYNC_INTERVAL_MS = 30_000;
const BASE_RETRY_DELAY_MS = 30_000;
const MAX_RETRY_DELAY_MS = 15 * 60_000;
const MAX_RETRY_ATTEMPTS = 5;

type SyncableTaskStatus = Extract<Task['status'], 'in_progress' | 'completed'>;
type SyncableTaskPriority = Task['priority'];

export interface SyncQueueItem {
  id: string;
  entityType: string;
  entityId: string;
  operation: string;
  payload: Record<string, unknown>;
  status: string;
  attempts: number;
  lastError?: string;
  nextAttemptAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncTelemetryEvent {
  itemId: string;
  entityType: string;
  operation: string;
  attempt: number;
  outcome: 'completed' | 'retry_scheduled' | 'max_retries_reached';
  winner?: 'local' | 'remote';
  reason?: string;
  retry?: {
    maxAttempts: number;
    retryInMs?: number;
    nextAttemptAt?: string;
    attemptsRemaining?: number;
  };
}

interface StaffSyncLogger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
}

interface StaffSyncWorkerDeps {
  listPendingSyncItems: (limit?: number) => Promise<SyncQueueItem[]>;
  markSyncItemProcessing: (id: string) => Promise<void>;
  markSyncItemCompleted: (id: string) => Promise<void>;
  markSyncItemFailed: (
    id: string,
    error: string,
    options?: { nextAttemptAt?: string | null; attempts?: number },
  ) => Promise<void>;
  upsertTask: (task: Task) => Promise<void>;
  trpcClient: {
    mobile: {
      tasks: {
        update: {
          mutate: (input: {
            id: string;
            status?: SyncableTaskStatus;
            priority?: SyncableTaskPriority;
          }) => Promise<{ data?: Task }>;
        };
      };
    };
  };
  logger: StaffSyncLogger;
  /**
   * Optional callback to invalidate shared TanStack Query keys after a
   * successful sync so the migrated read screens refresh immediately.
   * Injected by default via the queryClient singleton.
   */
  invalidateTaskQueries?: () => Promise<void>;
}

let loadedDefaultDeps: StaffSyncWorkerDeps | null = null;

async function getDefaultDeps(): Promise<StaffSyncWorkerDeps> {
  if (loadedDefaultDeps) {
    return loadedDefaultDeps;
  }

  const db = await import('../../db');
  const trpc = await import('../trpc/client');

  const qc = await import('../query-client');

  const defaultDeps: StaffSyncWorkerDeps = {
    listPendingSyncItems: db.listPendingSyncItems,
    markSyncItemProcessing: db.markSyncItemProcessing,
    markSyncItemCompleted: db.markSyncItemCompleted,
    markSyncItemFailed: db.markSyncItemFailed,
    upsertTask: db.upsertTask,
    trpcClient: {
      mobile: {
        tasks: {
          update: {
            mutate: async (input) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.tasks.update.mutate(input);
              return {
                data: result.data ? normalizeTask(result.data) : undefined,
              };
            },
          },
        },
      },
    },
    logger: console,
    invalidateTaskQueries: async () => {
      await qc.queryClient.invalidateQueries({ queryKey: tasksKeys.all });
    },
  };

  loadedDefaultDeps = defaultDeps;
  return defaultDeps;
}

let workerInterval: ReturnType<typeof setInterval> | null = null;
let drainInProgress = false;

function parseTaskStatusSyncPayload(item: SyncQueueItem): { taskId: string; status: SyncableTaskStatus } | null {
  if (item.entityType !== 'task' || item.operation !== 'update_status') {
    return null;
  }

  const payloadId = item.payload.id;
  const payloadStatus = item.payload.status;
  const taskId = typeof payloadId === 'string' && payloadId.length > 0 ? payloadId : item.entityId;

  if (!taskId || !isSyncableTaskStatus(payloadStatus)) {
    return null;
  }

  return {
    taskId,
    status: payloadStatus,
  };
}

function parseTaskPrioritySyncPayload(
  item: SyncQueueItem,
): { taskId: string; priority: SyncableTaskPriority } | null {
  if (item.entityType !== 'task' || item.operation !== 'update_priority') {
    return null;
  }

  const payloadId = item.payload.id;
  const payloadPriority = item.payload.priority;
  const taskId = typeof payloadId === 'string' && payloadId.length > 0 ? payloadId : item.entityId;

  if (!taskId || !isSyncableTaskPriority(payloadPriority)) {
    return null;
  }

  return {
    taskId,
    priority: payloadPriority,
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Sync operation failed';
}

async function emitTelemetry(logger: StaffSyncLogger, event: SyncTelemetryEvent): Promise<void> {
  const persisted = await recordStaffReconciliationTelemetryEvent({
    itemId: event.itemId,
    entityType: event.entityType,
    operation: event.operation,
    attempt: event.attempt,
    outcome: event.outcome,
    winner: event.winner,
    reason: event.reason,
    retry: event.retry,
  });

  if (!persisted) {
    logger.info('[mobile-staff-sync]', JSON.stringify(event));
  }
}

export function calculateRetryDelayMs(
  attempt: number,
  options?: {
    baseDelayMs?: number;
    maxDelayMs?: number;
    random?: () => number;
  },
): number {
  const baseDelay = options?.baseDelayMs ?? BASE_RETRY_DELAY_MS;
  const maxDelay = options?.maxDelayMs ?? MAX_RETRY_DELAY_MS;
  const randomFn = options?.random ?? Math.random;
  const exponential = Math.min(baseDelay * 2 ** Math.max(attempt - 1, 0), maxDelay);
  const jitterMultiplier = 0.8 + randomFn() * 0.4;
  return Math.round(exponential * jitterMultiplier);
}

async function reconcileTaskStatus(
  item: SyncQueueItem,
  desiredStatus: SyncableTaskStatus,
  taskId: string,
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  const firstResult = await deps.trpcClient.mobile.tasks.update.mutate({
    id: taskId,
    status: desiredStatus,
  });

  if (firstResult.data) {
    await deps.upsertTask(firstResult.data);
  }

  const remoteStatus = firstResult.data?.status ?? desiredStatus;
  const resolution = resolveTaskStatusConflict(desiredStatus, remoteStatus);

  if (resolution.winner === 'local' && isSyncableTaskStatus(resolution.status) && resolution.status !== remoteStatus) {
    const overrideResult = await deps.trpcClient.mobile.tasks.update.mutate({
      id: taskId,
      status: resolution.status,
    });
    if (overrideResult.data) {
      await deps.upsertTask(overrideResult.data);
    }
  }

  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
    winner: resolution.winner,
    reason: resolution.reason,
  });

  // Invalidate shared query cache so migrated screens refresh immediately
  await deps.invalidateTaskQueries?.().catch(() => undefined);
}

async function reconcileTaskPriority(
  item: SyncQueueItem,
  desiredPriority: SyncableTaskPriority,
  taskId: string,
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  const firstResult = await deps.trpcClient.mobile.tasks.update.mutate({
    id: taskId,
    priority: desiredPriority,
  });

  if (firstResult.data) {
    await deps.upsertTask(firstResult.data);
  }

  const remotePriority = firstResult.data?.priority ?? desiredPriority;
  const resolution = resolveTaskPriorityConflict(desiredPriority, remotePriority);

  if (resolution.winner === 'local' && resolution.priority !== remotePriority) {
    const overrideResult = await deps.trpcClient.mobile.tasks.update.mutate({
      id: taskId,
      priority: resolution.priority,
    });
    if (overrideResult.data) {
      await deps.upsertTask(overrideResult.data);
    }
  }

  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
    winner: resolution.winner,
    reason: resolution.reason,
  });

  // Invalidate shared query cache so migrated screens refresh immediately
  await deps.invalidateTaskQueries?.().catch(() => undefined);
}

async function processQueueItem(item: SyncQueueItem, deps: StaffSyncWorkerDeps): Promise<void> {
  const parsedStatus = parseTaskStatusSyncPayload(item);
  if (parsedStatus) {
    await reconcileTaskStatus(item, parsedStatus.status, parsedStatus.taskId, deps);
    return;
  }

  const parsedPriority = parseTaskPrioritySyncPayload(item);
  if (parsedPriority) {
    await reconcileTaskPriority(item, parsedPriority.priority, parsedPriority.taskId, deps);
    return;
  }

  throw new Error(`Unsupported sync item: ${item.entityType}:${item.operation}`);
}

export async function drainStaffSyncQueue(deps?: StaffSyncWorkerDeps): Promise<void> {
  const resolvedDeps = deps ?? (await getDefaultDeps());
  const pendingItems = await resolvedDeps.listPendingSyncItems(25);

  for (const item of pendingItems) {
    await resolvedDeps.markSyncItemProcessing(item.id);

    try {
      await processQueueItem(item, resolvedDeps);
      await resolvedDeps.markSyncItemCompleted(item.id);
    } catch (error) {
      const attempt = item.attempts + 1;
      const reachedLimit = attempt >= MAX_RETRY_ATTEMPTS;
      const retryInMs = reachedLimit ? undefined : calculateRetryDelayMs(attempt);
      const nextAttemptAt = retryInMs === undefined ? null : new Date(Date.now() + retryInMs).toISOString();

      await resolvedDeps.markSyncItemFailed(item.id, toErrorMessage(error), {
        attempts: attempt,
        nextAttemptAt,
      });

      await emitTelemetry(resolvedDeps.logger, {
        itemId: item.id,
        entityType: item.entityType,
        operation: item.operation,
        attempt,
        outcome: reachedLimit ? 'max_retries_reached' : 'retry_scheduled',
        reason: toErrorMessage(error),
        retry: {
          maxAttempts: MAX_RETRY_ATTEMPTS,
          retryInMs,
          nextAttemptAt: nextAttemptAt ?? undefined,
          attemptsRemaining: Math.max(MAX_RETRY_ATTEMPTS - attempt, 0),
        },
      });

      resolvedDeps.logger.warn('[mobile-staff-sync] failed to process queue item', item.id, error);
    }
  }
}

async function drainWithLock(deps?: StaffSyncWorkerDeps): Promise<void> {
  if (drainInProgress) {
    return;
  }

  drainInProgress = true;
  try {
    await drainStaffSyncQueue(deps);
  } finally {
    drainInProgress = false;
  }
}

export function startStaffSyncWorker(options?: {
  intervalMs?: number;
  deps?: StaffSyncWorkerDeps;
}): () => void {
  const intervalMs = Math.max(options?.intervalMs ?? DEFAULT_SYNC_INTERVAL_MS, 5_000);
  const deps = options?.deps;

  if (workerInterval) {
    return stopStaffSyncWorker;
  }

  void drainWithLock(deps);
  workerInterval = setInterval(() => {
    void drainWithLock(deps);
  }, intervalMs);

  return stopStaffSyncWorker;
}

export function stopStaffSyncWorker(): void {
  if (!workerInterval) {
    return;
  }

  clearInterval(workerInterval);
  workerInterval = null;
}
