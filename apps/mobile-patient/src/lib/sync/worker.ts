import type {
  MobileScheduleEvent as RemoteScheduleAppointment,
  ScheduleEventCreateInput as RemoteScheduleEventCreateInput,
  ScheduleEventSetStatusInput as RemoteScheduleEventSetStatusInput,
} from '@khanect/api-client';
import {
  getCachedAppointmentById,
  markAppointmentSynced,
  type AppointmentCachePayload,
} from '../../db/appointmentRepository';
import {
  listPendingSyncQueueDue,
  markSyncQueueItemFailed,
  markSyncQueueItemProcessing,
  replaceSyncQueueEntityId,
  removeSyncQueueItem,
  resetStaleProcessingSyncQueueItems,
  type SyncQueueItem,
} from '../../db/syncQueue';
import { recordPatientReconciliationTelemetryEvent } from './reconciliationTelemetry';
import { mobilePatientTrpcClient } from '../trpc/client';

const DEFAULT_SYNC_INTERVAL_MS = 30_000;
const BASE_RETRY_DELAY_MS = 30_000;
const MAX_RETRY_DELAY_MS = 15 * 60_000;
const MAX_RETRY_ATTEMPTS = 5;
const VALID_SCHEDULE_STATUSES = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'] as const;
type SyncableScheduleStatus = (typeof VALID_SCHEDULE_STATUSES)[number];
const validScheduleStatusSet = new Set<SyncableScheduleStatus>(VALID_SCHEDULE_STATUSES);

let workerInterval: ReturnType<typeof setInterval> | null = null;
let activeDrain: Promise<void> | null = null;
let hasRecoveredStaleItems = false;

interface SyncTelemetryEvent {
  itemId: string;
  entityType: string;
  operation: string;
  attempt: number;
  outcome: 'completed' | 'retry_scheduled' | 'max_retries_reached';
  reason?: string;
  retry?: {
    maxAttempts: number;
    retryInMs?: number;
    nextAttemptAt?: string;
    attemptsRemaining?: number;
  };
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function normalizeSyncedAppointment(
  responsePayload: RemoteScheduleAppointment,
  fallbackEntityId: string,
  queuedPayload: Record<string, unknown>,
  fallbackAppointment?: AppointmentCachePayload | null,
): AppointmentCachePayload {
  return {
    id: responsePayload.id || fallbackEntityId,
    providerName: fallbackAppointment?.providerName ?? 'Provider',
    specialty: fallbackAppointment?.specialty ?? 'General Consultation',
    scheduledAt:
      responsePayload.scheduled_at ??
      asString(queuedPayload.scheduledAt) ??
      fallbackAppointment?.scheduledAt ??
      new Date().toISOString(),
    status:
      responsePayload.status ??
      asString(queuedPayload.status) ??
      fallbackAppointment?.status ??
      'scheduled',
    reason:
      responsePayload.reason ??
      asString(queuedPayload.reason) ??
      fallbackAppointment?.reason ??
      undefined,
    notes:
      responsePayload.notes ??
      asString(queuedPayload.notes) ??
      fallbackAppointment?.notes ??
      undefined,
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Queue reconciliation failed';
}

async function emitTelemetry(event: SyncTelemetryEvent): Promise<void> {
  const persisted = await recordPatientReconciliationTelemetryEvent({
    itemId: event.itemId,
    entityType: event.entityType,
    operation: event.operation,
    attempt: event.attempt,
    outcome: event.outcome,
    reason: event.reason,
    retry: event.retry,
  });

  if (!persisted) {
    console.info('[mobile-patient-sync]', JSON.stringify(event));
  }
}

function calculateRetryDelayMs(attempt: number): number {
  const exponential = Math.min(BASE_RETRY_DELAY_MS * 2 ** Math.max(attempt - 1, 0), MAX_RETRY_DELAY_MS);
  const jitterMultiplier = 0.8 + Math.random() * 0.4;
  return Math.round(exponential * jitterMultiplier);
}

function buildCreatePayload(item: SyncQueueItem): RemoteScheduleEventCreateInput | null {
  const providerId = asString(item.payload.providerId);
  const scheduledAt = asString(item.payload.scheduledAt);

  if (!providerId || !scheduledAt) {
    return null;
  }

  const reason = asString(item.payload.reason) ?? undefined;
  const notes = asString(item.payload.notes) ?? undefined;
  const durationMinutes = typeof item.payload.durationMinutes === 'number'
    ? item.payload.durationMinutes
    : 30;

  return {
    provider_id: providerId,
    scheduled_at: scheduledAt,
    reason,
    notes,
    duration_minutes: durationMinutes,
  };
}

function buildSetStatusPayload(item: SyncQueueItem): RemoteScheduleEventSetStatusInput | null {
  const status = asString(item.payload.status);
  const id = asString(item.payload.id) ?? item.entityId;

  if (!id || !status || !validScheduleStatusSet.has(status as SyncableScheduleStatus)) {
    return null;
  }

  return {
    id,
    status: status as SyncableScheduleStatus,
  };
}

async function processItem(item: SyncQueueItem): Promise<void> {
  if (item.operation === 'create_schedule_event') {
    const createPayload = buildCreatePayload(item);
    if (!createPayload) {
      throw new Error('Sync queue payload missing providerId/scheduledAt');
    }

    const response = await mobilePatientTrpcClient.mobile.schedule.events.create.mutate(createPayload);
    const normalized = normalizeSyncedAppointment(response.data, item.entityId, item.payload);
    await markAppointmentSynced(item.entityId, normalized);
    await replaceSyncQueueEntityId(item.entityId, normalized.id);
    return;
  }

  if (item.operation === 'set_schedule_event_status') {
    const statusPayload = buildSetStatusPayload(item);
    if (!statusPayload) {
      throw new Error('Sync queue payload missing id/status');
    }

    const fallback = await getCachedAppointmentById(item.entityId);
    const fallbackAppointment = fallback
      ? {
          id: fallback.id,
          providerName: fallback.providerName,
          specialty: fallback.specialty,
          scheduledAt: fallback.scheduledAt,
          status: fallback.status,
          reason: fallback.reason,
          notes: fallback.notes,
        }
      : null;

    const response = await mobilePatientTrpcClient.mobile.schedule.events.setStatus.mutate(statusPayload);
    const normalized = normalizeSyncedAppointment(
      response.data,
      statusPayload.id,
      item.payload,
      fallbackAppointment,
    );
    await markAppointmentSynced(item.entityId, normalized);
    await replaceSyncQueueEntityId(item.entityId, normalized.id);
    return;
  }

  throw new Error(`Unsupported operation: ${item.operation}`);
}

export async function drainPatientSyncQueue(): Promise<void> {
  const items = await listPendingSyncQueueDue(Date.now(), MAX_RETRY_ATTEMPTS);

  for (const item of items) {
    try {
      await markSyncQueueItemProcessing(item.id);
      await processItem(item);
      await removeSyncQueueItem(item.id);
      await emitTelemetry({
        itemId: item.id,
        entityType: item.entityType,
        operation: item.operation,
        attempt: item.attempts + 1,
        outcome: 'completed',
      });
    } catch (error) {
      await recordItemFailure(item, error);
    }
  }
}

async function recordItemFailure(item: SyncQueueItem, error: unknown): Promise<void> {
  const attempt = item.attempts + 1;
  const hasRemainingRetries = attempt < MAX_RETRY_ATTEMPTS;
  const retryInMs = hasRemainingRetries ? calculateRetryDelayMs(attempt) : undefined;
  const errorMessage = toErrorMessage(error);
  const nextAttemptAt = retryInMs === undefined ? null : Date.now() + retryInMs;
  const nextAttemptAtIso = nextAttemptAt === null ? undefined : new Date(nextAttemptAt).toISOString();

  try {
    await markSyncQueueItemFailed(item.id, errorMessage, nextAttemptAt);
    await emitTelemetry({
      itemId: item.id,
      entityType: item.entityType,
      operation: item.operation,
      attempt,
      outcome: hasRemainingRetries ? 'retry_scheduled' : 'max_retries_reached',
      reason: errorMessage,
      retry: {
        maxAttempts: MAX_RETRY_ATTEMPTS,
        retryInMs,
        nextAttemptAt: nextAttemptAtIso,
        attemptsRemaining: Math.max(MAX_RETRY_ATTEMPTS - attempt, 0),
      },
    });
  } catch (bookkeepingError) {
    // The item may stay `processing`; the next app start recovers it.
    console.warn('[mobile-patient-sync] failed to record queue item failure', item.id, bookkeepingError);
  }

  console.warn('[mobile-patient-sync] queue item failed', item.id, error);
}

/**
 * Run one drain at a time; concurrent callers share the in-flight drain.
 * The first drain of the process first recovers items left `processing` by a
 * previous (crashed) process. Never rejects, so fire-and-forget callers
 * cannot produce unhandled promise rejections.
 */
function drainWithLock(): Promise<void> {
  if (activeDrain) {
    return activeDrain;
  }

  activeDrain = (async () => {
    if (!hasRecoveredStaleItems) {
      await resetStaleProcessingSyncQueueItems();
      hasRecoveredStaleItems = true;
    }
    await drainPatientSyncQueue();
  })()
    .catch((error: unknown) => {
      console.warn('[mobile-patient-sync] drain failed', error);
    })
    .finally(() => {
      activeDrain = null;
    });

  return activeDrain;
}

export function startPatientSyncWorker(intervalMs = DEFAULT_SYNC_INTERVAL_MS): () => void {
  if (workerInterval) {
    return stopPatientSyncWorker;
  }

  const resolvedInterval = Math.max(intervalMs, 5_000);
  void drainWithLock();
  workerInterval = setInterval(() => {
    void drainWithLock();
  }, resolvedInterval);

  return stopPatientSyncWorker;
}

export function stopPatientSyncWorker(): void {
  if (!workerInterval) {
    return;
  }

  clearInterval(workerInterval);
  workerInterval = null;
}
