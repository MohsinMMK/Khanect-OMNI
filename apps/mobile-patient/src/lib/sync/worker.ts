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
  type SyncQueueItem,
} from '../../db/syncQueue';
import { recordPatientReconciliationTelemetryEvent } from './reconciliationTelemetry';
import { mobilePatientTrpcClient } from '../trpc/client';

const DEFAULT_SYNC_INTERVAL_MS = 30_000;
const BASE_RETRY_DELAY_MS = 30_000;
const MAX_RETRY_DELAY_MS = 15 * 60_000;
const MAX_RETRY_ATTEMPTS = 5;
const VALID_SCHEDULE_STATUSES = new Set(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']);

let workerInterval: ReturnType<typeof setInterval> | null = null;
let drainInProgress = false;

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseScheduleEventPayload(payload: unknown): Record<string, unknown> {
  if (isRecord(payload) && isRecord(payload.data)) {
    return payload.data;
  }

  if (isRecord(payload)) {
    return payload;
  }

  return {};
}

function normalizeSyncedAppointment(
  responsePayload: unknown,
  fallbackEntityId: string,
  queuedPayload: Record<string, unknown>,
  fallbackAppointment?: AppointmentCachePayload | null,
): AppointmentCachePayload {
  const raw = parseScheduleEventPayload(responsePayload);

  return {
    id: asString(raw.id) ?? fallbackEntityId,
    providerName:
      asString(raw.provider_name) ??
      asString(raw.providerName) ??
      fallbackAppointment?.providerName ??
      'Provider',
    specialty: asString(raw.specialty) ?? fallbackAppointment?.specialty ?? 'General Consultation',
    scheduledAt:
      asString(raw.scheduled_at) ??
      asString(raw.scheduledAt) ??
      asString(queuedPayload.scheduledAt) ??
      fallbackAppointment?.scheduledAt ??
      new Date().toISOString(),
    status:
      asString(raw.status) ??
      asString(queuedPayload.status) ??
      fallbackAppointment?.status ??
      'scheduled',
    reason:
      asString(raw.reason) ??
      asString(queuedPayload.reason) ??
      fallbackAppointment?.reason ??
      undefined,
    notes:
      asString(raw.notes) ??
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

function buildCreatePayload(item: SyncQueueItem): {
  provider_id: string;
  scheduled_at: string;
  reason?: string;
  notes?: string;
  duration_minutes: number;
} | null {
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

function buildSetStatusPayload(item: SyncQueueItem): {
  id: string;
  status: string;
} | null {
  const status = asString(item.payload.status);
  const id = asString(item.payload.id) ?? item.entityId;

  if (!id || !status || !VALID_SCHEDULE_STATUSES.has(status)) {
    return null;
  }

  return {
    id,
    status,
  };
}

async function processItem(item: SyncQueueItem): Promise<void> {
  if (item.operation === 'create_schedule_event') {
    const createPayload = buildCreatePayload(item);
    if (!createPayload) {
      throw new Error('Sync queue payload missing providerId/scheduledAt');
    }

    const response = await mobilePatientTrpcClient.mobile.schedule.events.create.mutate(createPayload);
    const normalized = normalizeSyncedAppointment(response, item.entityId, item.payload);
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
      response,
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
    await markSyncQueueItemProcessing(item.id);

    try {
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
      const attempt = item.attempts + 1;
      const hasRemainingRetries = attempt < MAX_RETRY_ATTEMPTS;
      const retryInMs = hasRemainingRetries ? calculateRetryDelayMs(attempt) : undefined;
      const errorMessage = toErrorMessage(error);
      const nextAttemptAt = retryInMs === undefined ? null : Date.now() + retryInMs;
      const nextAttemptAtIso = nextAttemptAt === null ? undefined : new Date(nextAttemptAt).toISOString();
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
      console.warn('[mobile-patient-sync] queue item failed', item.id, error);
    }
  }
}

async function drainWithLock(): Promise<void> {
  if (drainInProgress) {
    return;
  }

  drainInProgress = true;
  try {
    await drainPatientSyncQueue();
  } finally {
    drainInProgress = false;
  }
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
