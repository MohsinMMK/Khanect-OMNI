import { initializePatientDatabase } from './database';
import {
  getEncryptedOfflineItem,
  purgeLegacyPlaintextKey,
  setEncryptedOfflineItem,
} from './encryptedOfflineStore';

const SYNC_QUEUE_STORAGE_KEY = '@mobile-patient/db/sync-queue/v1';

const VALID_SYNC_QUEUE_STATUSES = ['pending', 'processing', 'failed'] as const;

export type SyncQueueStatus = (typeof VALID_SYNC_QUEUE_STATUSES)[number];
export type SyncQueueOperation = 'create_schedule_event' | 'set_schedule_event_status';

export interface SyncQueueItem {
  id: string;
  operation: SyncQueueOperation;
  entityType: 'schedule_event';
  entityId: string;
  payload: Record<string, unknown>;
  status: SyncQueueStatus;
  attempts: number;
  lastError?: string;
  nextAttemptAt?: number;
  createdAt: number;
  updatedAt: number;
}

let hasBootstrappedDatabase = false;
let memorySyncQueue: SyncQueueItem[] = [];

function bootstrapDatabase(): void {
  if (hasBootstrappedDatabase) return;
  hasBootstrappedDatabase = true;
  initializePatientDatabase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asOptionalString(value: unknown): string | undefined {
  const parsed = asString(value);
  return parsed ?? undefined;
}

function isSyncQueueStatus(value: unknown): value is SyncQueueStatus {
  return typeof value === 'string' && VALID_SYNC_QUEUE_STATUSES.includes(value as SyncQueueStatus);
}

function isSyncQueueOperation(value: unknown): value is SyncQueueOperation {
  return value === 'create_schedule_event' || value === 'set_schedule_event_status';
}

function toPayload(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) return {};
  return value;
}

function normalizeSyncQueueItem(raw: unknown): SyncQueueItem | null {
  if (!isRecord(raw)) return null;

  const id = asString(raw.id);
  const operation = asString(raw.operation);
  const entityType = asString(raw.entityType);
  const entityId = asString(raw.entityId);

  if (!id || !isSyncQueueOperation(operation) || entityType !== 'schedule_event' || !entityId) {
    return null;
  }

  return {
    id,
    operation,
    entityType: 'schedule_event',
    entityId,
    payload: toPayload(raw.payload),
    status: isSyncQueueStatus(raw.status) ? raw.status : 'pending',
    attempts: asNumber(raw.attempts, 0),
    lastError: asOptionalString(raw.lastError),
    nextAttemptAt: raw.nextAttemptAt === null || raw.nextAttemptAt === undefined
      ? undefined
      : asNumber(raw.nextAttemptAt, Date.now()),
    createdAt: asNumber(raw.createdAt, Date.now()),
    updatedAt: asNumber(raw.updatedAt, Date.now()),
  };
}

async function readSyncQueue(): Promise<SyncQueueItem[]> {
  bootstrapDatabase();
  await purgeLegacyPlaintextKey(SYNC_QUEUE_STORAGE_KEY);

  const encrypted = await getEncryptedOfflineItem(SYNC_QUEUE_STORAGE_KEY);
  if (!encrypted) return [...memorySyncQueue];

  try {
    const parsed = JSON.parse(encrypted);
    if (!Array.isArray(parsed)) return [...memorySyncQueue];
    const normalized = parsed.map(normalizeSyncQueueItem).filter((entry): entry is SyncQueueItem => !!entry);
    memorySyncQueue = normalized;
    return normalized;
  } catch {
    return [...memorySyncQueue];
  }
}

async function writeSyncQueue(queue: SyncQueueItem[]): Promise<void> {
  memorySyncQueue = [...queue];
  await purgeLegacyPlaintextKey(SYNC_QUEUE_STORAGE_KEY);
  await setEncryptedOfflineItem(SYNC_QUEUE_STORAGE_KEY, JSON.stringify(queue));
}

function makeQueueId(): string {
  return `sync-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function enqueueCreateScheduleEventSync(
  entityId: string,
  payload: Record<string, unknown>,
): Promise<SyncQueueItem> {
  const queue = await readSyncQueue();
  const now = Date.now();
  const existing = queue.find(
    (entry) =>
      entry.operation === 'create_schedule_event' &&
      entry.entityType === 'schedule_event' &&
      entry.entityId === entityId,
  );

  if (existing) {
    const updated: SyncQueueItem = {
      ...existing,
      payload,
      status: 'pending',
      updatedAt: now,
    };
    const next = queue.map((entry) => (entry.id === existing.id ? updated : entry));
    await writeSyncQueue(next);
    return updated;
  }

  const item: SyncQueueItem = {
    id: makeQueueId(),
    operation: 'create_schedule_event',
    entityType: 'schedule_event',
    entityId,
    payload,
    status: 'pending',
    attempts: 0,
    createdAt: now,
    updatedAt: now,
  };

  await writeSyncQueue([...queue, item]);
  return item;
}

export async function enqueueSetScheduleEventStatusSync(
  entityId: string,
  payload: Record<string, unknown>,
): Promise<SyncQueueItem> {
  const queue = await readSyncQueue();
  const now = Date.now();
  const existing = queue.find(
    (entry) =>
      entry.operation === 'set_schedule_event_status' &&
      entry.entityType === 'schedule_event' &&
      entry.entityId === entityId,
  );

  if (existing) {
    const updated: SyncQueueItem = {
      ...existing,
      payload,
      status: 'pending',
      updatedAt: now,
    };
    const next = queue.map((entry) => (entry.id === existing.id ? updated : entry));
    await writeSyncQueue(next);
    return updated;
  }

  const item: SyncQueueItem = {
    id: makeQueueId(),
    operation: 'set_schedule_event_status',
    entityType: 'schedule_event',
    entityId,
    payload,
    status: 'pending',
    attempts: 0,
    createdAt: now,
    updatedAt: now,
  };

  await writeSyncQueue([...queue, item]);
  return item;
}

export async function replaceSyncQueueEntityId(
  previousEntityId: string,
  nextEntityId: string,
): Promise<void> {
  if (!previousEntityId || !nextEntityId || previousEntityId === nextEntityId) {
    return;
  }

  const queue = await readSyncQueue();
  const now = Date.now();
  const nextQueue = queue.map((entry) => {
    if (entry.entityType !== 'schedule_event' || entry.entityId !== previousEntityId) {
      return entry;
    }

    return {
      ...entry,
      entityId: nextEntityId,
      payload:
        entry.operation === 'set_schedule_event_status'
          ? { ...entry.payload, id: nextEntityId }
          : entry.payload,
      updatedAt: now,
    };
  });

  await writeSyncQueue(nextQueue);
}

export async function listPendingSyncQueue(): Promise<SyncQueueItem[]> {
  return listPendingSyncQueueDue(Date.now());
}

export async function listPendingSyncQueueDue(
  now: number,
  maxAttempts = 5,
): Promise<SyncQueueItem[]> {
  const queue = await readSyncQueue();
  return queue
    .filter((entry) => {
      if (entry.attempts >= maxAttempts) {
        return false;
      }

      if (entry.status === 'pending') {
        return true;
      }

      if (entry.status === 'failed') {
        return (entry.nextAttemptAt ?? 0) <= now;
      }

      return false;
    })
    .sort((a, b) => a.createdAt - b.createdAt);
}

/**
 * Return items stuck in `processing` to `pending`.
 *
 * Must only run before the first drain of a process: at that point any
 * `processing` item belongs to a drain that died with the previous process
 * (crash / force-quit mid-request) and would otherwise never be retried.
 *
 * @returns the number of recovered items
 */
export async function resetStaleProcessingSyncQueueItems(): Promise<number> {
  const queue = await readSyncQueue();
  const now = Date.now();
  let recovered = 0;
  const next = queue.map((entry) => {
    if (entry.status !== 'processing') {
      return entry;
    }

    recovered += 1;
    return {
      ...entry,
      status: 'pending' as const,
      updatedAt: now,
    };
  });

  if (recovered > 0) {
    await writeSyncQueue(next);
  }
  return recovered;
}

export async function markSyncQueueItemProcessing(itemId: string): Promise<void> {
  const queue = await readSyncQueue();
  const next = queue.map((entry) => {
    if (entry.id !== itemId) {
      return entry;
    }

    return {
      ...entry,
      status: 'processing' as const,
      updatedAt: Date.now(),
    };
  });

  await writeSyncQueue(next);
}

export async function markSyncQueueItemFailed(
  itemId: string,
  errorMessage: string,
  nextAttemptAt: number | null,
): Promise<void> {
  const queue = await readSyncQueue();
  const now = Date.now();
  const next = queue.map((entry) => {
    if (entry.id !== itemId) {
      return entry;
    }

    return {
      ...entry,
      status: 'failed' as const,
      attempts: entry.attempts + 1,
      lastError: errorMessage,
      nextAttemptAt: nextAttemptAt ?? undefined,
      updatedAt: now,
    };
  });

  await writeSyncQueue(next);
}

export async function removeSyncQueueItem(itemId: string): Promise<void> {
  const queue = await readSyncQueue();
  await writeSyncQueue(queue.filter((entry) => entry.id !== itemId));
}
