import { getStaffDatabase } from '../database';
import { SyncQueueModel } from '../models';
import { asNumber, asString, createQueueId, RawRecord, toTimestamp } from './utils';

export type SyncQueueStatus = 'pending' | 'processing' | 'failed' | 'completed';

export interface SyncQueueItem {
  id: string;
  entityType: string;
  entityId: string;
  operation: string;
  payload: Record<string, unknown>;
  status: SyncQueueStatus;
  attempts: number;
  lastError?: string;
  nextAttemptAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnqueueSyncItemInput {
  entityType: string;
  entityId: string;
  operation: string;
  payload: Record<string, unknown>;
  lastError?: string;
}

export interface MarkSyncItemFailedOptions {
  nextAttemptAt?: string | null;
  attempts?: number;
}

const QUEUE_STATUSES: SyncQueueStatus[] = ['pending', 'processing', 'failed', 'completed'];

function parseQueueStatus(value: string | undefined): SyncQueueStatus {
  return QUEUE_STATUSES.includes(value as SyncQueueStatus) ? (value as SyncQueueStatus) : 'pending';
}

function parsePayload(value: string | undefined): Record<string, unknown> {
  if (!value) {
    return {};
  }

  try {
    const parsed = JSON.parse(value);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function parseSyncQueueItem(raw: RawRecord): SyncQueueItem | null {
  const id = asString(raw.id);
  const entityType = asString(raw.entity_type);
  const entityId = asString(raw.entity_id);
  const operation = asString(raw.operation);
  const createdAt = asString(raw.created_at_iso);
  const updatedAt = asString(raw.updated_at_iso);

  if (!id || !entityType || !entityId || !operation || !createdAt || !updatedAt) {
    return null;
  }

  return {
    id,
    entityType,
    entityId,
    operation,
    payload: parsePayload(asString(raw.payload)),
    status: parseQueueStatus(asString(raw.status)),
    attempts: asNumber(raw.attempts) ?? 0,
    lastError: asString(raw.last_error),
    nextAttemptAt: asString(raw.next_attempt_at),
    createdAt,
    updatedAt,
  };
}

function writeSyncQueueRaw(raw: RawRecord, item: SyncQueueItem): void {
  raw.id = item.id;
  raw.entity_type = item.entityType;
  raw.entity_id = item.entityId;
  raw.operation = item.operation;
  raw.payload = JSON.stringify(item.payload);
  raw.status = item.status;
  raw.attempts = item.attempts;
  raw.last_error = item.lastError ?? null;
  raw.next_attempt_at = item.nextAttemptAt ?? null;
  raw.created_at_iso = item.createdAt;
  raw.updated_at_iso = item.updatedAt;
}

const queueCache = new Map<string, SyncQueueItem>();
let hydrated = false;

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
    const records = await database.get<SyncQueueModel>('sync_queue').query().fetch();
    for (const record of records) {
      const queueItem = parseSyncQueueItem(record._raw as RawRecord);
      if (queueItem) {
        queueCache.set(queueItem.id, queueItem);
      }
    }
  } catch (error) {
    console.warn('Unable to hydrate sync queue from WatermelonDB.', error);
  }
}

async function persistItem(item: SyncQueueItem): Promise<void> {
  const database = getStaffDatabase();
  if (!database) {
    return;
  }

  try {
    const collection = database.get<SyncQueueModel>('sync_queue');
    await database.write(async () => {
      let record: SyncQueueModel | null = null;
      try {
        record = await collection.find(item.id);
      } catch {
        record = null;
      }

      if (record) {
        await record.update((mutable) => {
          writeSyncQueueRaw(mutable._raw as RawRecord, item);
        });
        return;
      }

      await collection.create((mutable) => {
        writeSyncQueueRaw(mutable._raw as RawRecord, item);
      });
    });
  } catch (error) {
    console.warn('Unable to persist sync queue item to WatermelonDB.', error);
  }
}

export async function enqueueSyncItem(input: EnqueueSyncItemInput): Promise<SyncQueueItem> {
  await hydrateCache();

  const now = new Date().toISOString();
  const item: SyncQueueItem = {
    id: createQueueId(),
    entityType: input.entityType,
    entityId: input.entityId,
    operation: input.operation,
    payload: input.payload,
    status: 'pending',
    attempts: 0,
    lastError: input.lastError,
    createdAt: now,
    updatedAt: now,
  };

  queueCache.set(item.id, item);
  await persistItem(item);
  return item;
}

export async function listPendingSyncItems(limit = 50): Promise<SyncQueueItem[]> {
  await hydrateCache();

  return Array.from(queueCache.values())
    .filter((item) => {
      if (item.status === 'pending') {
        return true;
      }
      if (item.status === 'failed' && item.nextAttemptAt) {
        return toTimestamp(item.nextAttemptAt) <= Date.now();
      }
      return false;
    })
    .sort((a, b) => toTimestamp(a.createdAt) - toTimestamp(b.createdAt))
    .slice(0, limit);
}

export async function markSyncItemProcessing(id: string): Promise<void> {
  await hydrateCache();
  const current = queueCache.get(id);
  if (!current) {
    return;
  }

  const updated: SyncQueueItem = {
    ...current,
    status: 'processing',
    updatedAt: new Date().toISOString(),
  };

  queueCache.set(id, updated);
  await persistItem(updated);
}

export async function markSyncItemFailed(
  id: string,
  error: string,
  options?: MarkSyncItemFailedOptions
): Promise<void> {
  await hydrateCache();
  const current = queueCache.get(id);
  if (!current) {
    return;
  }

  const resolvedAttempts = options?.attempts ?? current.attempts + 1;
  const resolvedNextAttemptAt =
    options?.nextAttemptAt === undefined
      ? new Date(Date.now() + 60_000).toISOString()
      : options.nextAttemptAt ?? undefined;

  const updated: SyncQueueItem = {
    ...current,
    status: 'failed',
    attempts: resolvedAttempts,
    lastError: error,
    nextAttemptAt: resolvedNextAttemptAt,
    updatedAt: new Date().toISOString(),
  };

  queueCache.set(id, updated);
  await persistItem(updated);
}

export async function markSyncItemCompleted(id: string): Promise<void> {
  await hydrateCache();
  const current = queueCache.get(id);
  if (!current) {
    return;
  }

  const updated: SyncQueueItem = {
    ...current,
    status: 'completed',
    updatedAt: new Date().toISOString(),
  };

  queueCache.set(id, updated);
  await persistItem(updated);
}
