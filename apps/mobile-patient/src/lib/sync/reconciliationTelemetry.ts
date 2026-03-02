const TELEMETRY_STORAGE_KEY = '@mobile-patient/sync/reconciliation-telemetry/v1';
const DEFAULT_MAX_EVENTS = 200;
const DEFAULT_READ_LIMIT = 50;

export type PatientTelemetryOutcome = 'completed' | 'retry_scheduled' | 'max_retries_reached';

export interface PatientRetryTelemetryMetadata {
  maxAttempts: number;
  retryInMs?: number;
  nextAttemptAt?: string;
  attemptsRemaining?: number;
}

export interface PatientReconciliationTelemetryEvent {
  timestamp: string;
  app: 'mobile-patient';
  source: 'sync-worker';
  itemId: string;
  entityType: string;
  operation: string;
  attempt: number;
  outcome: PatientTelemetryOutcome;
  reason?: string;
  retry?: PatientRetryTelemetryMetadata;
}

export type PatientReconciliationTelemetryEventInput = Omit<
  PatientReconciliationTelemetryEvent,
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

export type PatientReconciliationTelemetryCommand = 'inspect' | 'clear';

export interface PatientReconciliationTelemetryCommandOptions extends TelemetryOptions {
  limit?: number;
}

export interface PatientReconciliationTelemetryClearSummary {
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

function normalizeStoredEvent(raw: unknown): PatientReconciliationTelemetryEvent | null {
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
    app: 'mobile-patient',
    source: 'sync-worker',
    itemId,
    entityType,
    operation,
    attempt,
    outcome,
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

async function readEvents(storage: AsyncStorageLike): Promise<PatientReconciliationTelemetryEvent[]> {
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
      .filter((entry): entry is PatientReconciliationTelemetryEvent => entry !== null);
  } catch {
    return [];
  }
}

async function writeEvents(storage: AsyncStorageLike, events: PatientReconciliationTelemetryEvent[]): Promise<void> {
  await storage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(events));
}

export async function recordPatientReconciliationTelemetryEvent(
  event: PatientReconciliationTelemetryEventInput,
  options?: TelemetryOptions,
): Promise<boolean> {
  const storage = await getStorage(options?.storage);
  if (!storage) {
    return false;
  }

  const normalized: PatientReconciliationTelemetryEvent = {
    timestamp: new Date().toISOString(),
    app: 'mobile-patient',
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

export async function getLastPatientReconciliationTelemetryEvents(
  limit = DEFAULT_READ_LIMIT,
  options?: TelemetryOptions,
): Promise<PatientReconciliationTelemetryEvent[]> {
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

export async function clearPatientReconciliationTelemetryEvents(options?: TelemetryOptions): Promise<void> {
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

export async function runPatientReconciliationTelemetryCommand(
  command: 'inspect',
  options?: PatientReconciliationTelemetryCommandOptions,
): Promise<PatientReconciliationTelemetryEvent[]>;
export async function runPatientReconciliationTelemetryCommand(
  command: 'clear',
  options?: PatientReconciliationTelemetryCommandOptions,
): Promise<PatientReconciliationTelemetryClearSummary>;
export async function runPatientReconciliationTelemetryCommand(
  command: PatientReconciliationTelemetryCommand,
  options?: PatientReconciliationTelemetryCommandOptions,
): Promise<PatientReconciliationTelemetryEvent[] | PatientReconciliationTelemetryClearSummary> {
  if (command === 'inspect') {
    return getLastPatientReconciliationTelemetryEvents(options?.limit, options);
  }

  const storage = await getStorage(options?.storage);
  if (!storage) {
    return {
      cleared: false,
      removedEvents: 0,
    };
  }

  const inspected = await getLastPatientReconciliationTelemetryEvents(Number.MAX_SAFE_INTEGER, {
    ...options,
    storage,
  });
  await clearPatientReconciliationTelemetryEvents({ ...options, storage });

  return {
    cleared: true,
    removedEvents: inspected.length,
  };
}
