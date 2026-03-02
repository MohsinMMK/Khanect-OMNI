const TELEMETRY_STORAGE_KEY = '@mobile-staff/sync/reconciliation-telemetry/v1';
const DEFAULT_MAX_EVENTS = 200;
const DEFAULT_READ_LIMIT = 50;

export type StaffTelemetryOutcome = 'completed' | 'retry_scheduled' | 'max_retries_reached';

export interface StaffRetryTelemetryMetadata {
  maxAttempts: number;
  retryInMs?: number;
  nextAttemptAt?: string;
  attemptsRemaining?: number;
}

export interface StaffReconciliationTelemetryEvent {
  timestamp: string;
  app: 'mobile-staff';
  source: 'sync-worker';
  itemId: string;
  entityType: string;
  operation: string;
  attempt: number;
  outcome: StaffTelemetryOutcome;
  winner?: 'local' | 'remote';
  reason?: string;
  retry?: StaffRetryTelemetryMetadata;
}

export type StaffReconciliationTelemetryEventInput = Omit<
  StaffReconciliationTelemetryEvent,
  'timestamp' | 'app' | 'source'
>;

interface AsyncStorageLike {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
}

interface TelemetryOptions {
  storage?: AsyncStorageLike | null;
  maxEvents?: number;
}

export type StaffReconciliationTelemetryCommand = 'inspect' | 'clear';

export interface StaffReconciliationTelemetryCommandOptions extends TelemetryOptions {
  limit?: number;
}

export interface StaffReconciliationTelemetryClearSummary {
  cleared: boolean;
  removedEvents: number;
}

let cachedStoragePromise: Promise<AsyncStorageLike | null> | null = null;

function toPositiveInteger(value: number | undefined, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return fallback;
  }
  return Math.floor(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeStoredEvent(raw: unknown): StaffReconciliationTelemetryEvent | null {
  if (!isRecord(raw)) {
    return null;
  }

  const timestamp = typeof raw.timestamp === 'string' ? raw.timestamp : null;
  const itemId = typeof raw.itemId === 'string' ? raw.itemId : null;
  const entityType = typeof raw.entityType === 'string' ? raw.entityType : null;
  const operation = typeof raw.operation === 'string' ? raw.operation : null;
  const attempt = typeof raw.attempt === 'number' ? raw.attempt : null;
  const outcome = raw.outcome;

  if (
    !timestamp ||
    !itemId ||
    !entityType ||
    !operation ||
    attempt === null ||
    (outcome !== 'completed' && outcome !== 'retry_scheduled' && outcome !== 'max_retries_reached')
  ) {
    return null;
  }

  const retryRaw = raw.retry;
  const retry =
    isRecord(retryRaw) && typeof retryRaw.maxAttempts === 'number'
      ? {
          maxAttempts: retryRaw.maxAttempts,
          retryInMs: typeof retryRaw.retryInMs === 'number' ? retryRaw.retryInMs : undefined,
          nextAttemptAt: typeof retryRaw.nextAttemptAt === 'string' ? retryRaw.nextAttemptAt : undefined,
          attemptsRemaining:
            typeof retryRaw.attemptsRemaining === 'number' ? retryRaw.attemptsRemaining : undefined,
        }
      : undefined;

  return {
    timestamp,
    app: 'mobile-staff',
    source: 'sync-worker',
    itemId,
    entityType,
    operation,
    attempt,
    outcome,
    winner: raw.winner === 'local' || raw.winner === 'remote' ? raw.winner : undefined,
    reason: typeof raw.reason === 'string' ? raw.reason : undefined,
    retry,
  };
}

async function getStorage(storage?: AsyncStorageLike | null): Promise<AsyncStorageLike | null> {
  if (storage !== undefined) {
    return storage;
  }

  if (!cachedStoragePromise) {
    cachedStoragePromise = (async () => {
      try {
        const module = await import('@react-native-async-storage/async-storage');
        const maybeStorage = (module as { default?: AsyncStorageLike }).default;
        if (!maybeStorage) {
          return null;
        }

        if (
          typeof maybeStorage.getItem !== 'function' ||
          typeof maybeStorage.setItem !== 'function' ||
          typeof maybeStorage.removeItem !== 'function'
        ) {
          return null;
        }

        return maybeStorage;
      } catch {
        return null;
      }
    })();
  }

  return cachedStoragePromise;
}

async function readEvents(storage: AsyncStorageLike): Promise<StaffReconciliationTelemetryEvent[]> {
  const serialized = await storage.getItem(TELEMETRY_STORAGE_KEY);
  if (!serialized) {
    return [];
  }

  try {
    const parsed = JSON.parse(serialized) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((entry) => normalizeStoredEvent(entry))
      .filter((entry): entry is StaffReconciliationTelemetryEvent => entry !== null);
  } catch {
    return [];
  }
}

async function writeEvents(storage: AsyncStorageLike, events: StaffReconciliationTelemetryEvent[]): Promise<void> {
  await storage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(events));
}

export async function recordStaffReconciliationTelemetryEvent(
  event: StaffReconciliationTelemetryEventInput,
  options?: TelemetryOptions,
): Promise<boolean> {
  const storage = await getStorage(options?.storage);
  if (!storage) {
    return false;
  }

  const normalized: StaffReconciliationTelemetryEvent = {
    timestamp: new Date().toISOString(),
    app: 'mobile-staff',
    source: 'sync-worker',
    ...event,
  };

  try {
    const current = await readEvents(storage);
    const maxEvents = toPositiveInteger(options?.maxEvents, DEFAULT_MAX_EVENTS);
    const next = [...current, normalized].slice(-maxEvents);
    await writeEvents(storage, next);
    return true;
  } catch {
    return false;
  }
}

export async function getLastStaffReconciliationTelemetryEvents(
  limit = DEFAULT_READ_LIMIT,
  options?: TelemetryOptions,
): Promise<StaffReconciliationTelemetryEvent[]> {
  const storage = await getStorage(options?.storage);
  if (!storage) {
    return [];
  }

  try {
    const events = await readEvents(storage);
    const maxResults = toPositiveInteger(limit, DEFAULT_READ_LIMIT);
    return events.slice(-maxResults).reverse();
  } catch {
    return [];
  }
}

export async function clearStaffReconciliationTelemetryEvents(options?: TelemetryOptions): Promise<void> {
  const storage = await getStorage(options?.storage);
  if (!storage) {
    return;
  }

  try {
    await storage.removeItem(TELEMETRY_STORAGE_KEY);
  } catch {
    // no-op: telemetry persistence must never crash runtime
  }
}

export async function runStaffReconciliationTelemetryCommand(
  command: 'inspect',
  options?: StaffReconciliationTelemetryCommandOptions,
): Promise<StaffReconciliationTelemetryEvent[]>;
export async function runStaffReconciliationTelemetryCommand(
  command: 'clear',
  options?: StaffReconciliationTelemetryCommandOptions,
): Promise<StaffReconciliationTelemetryClearSummary>;
export async function runStaffReconciliationTelemetryCommand(
  command: StaffReconciliationTelemetryCommand,
  options?: StaffReconciliationTelemetryCommandOptions,
): Promise<StaffReconciliationTelemetryEvent[] | StaffReconciliationTelemetryClearSummary> {
  if (command === 'inspect') {
    return getLastStaffReconciliationTelemetryEvents(options?.limit, options);
  }

  const storage = await getStorage(options?.storage);
  if (!storage) {
    return {
      cleared: false,
      removedEvents: 0,
    };
  }

  const inspected = await getLastStaffReconciliationTelemetryEvents(Number.MAX_SAFE_INTEGER, {
    ...options,
    storage,
  });
  await clearStaffReconciliationTelemetryEvents({ ...options, storage });

  return {
    cleared: true,
    removedEvents: inspected.length,
  };
}
