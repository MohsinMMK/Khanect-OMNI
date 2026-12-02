export type RawRecord = Record<string, unknown>;

export function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function toTimestamp(value: string | undefined): number {
  if (!value) {
    return 0;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function createQueueId(): string {
  return `sync_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// ---------------------------------------------------------------------------
// In-memory cache registry
// ---------------------------------------------------------------------------

const repositoryCacheResetters = new Set<() => void>();

/**
 * Register a repository's in-memory cache (and its "hydrated" flag) so that
 * End Shift can drop it together with the WatermelonDB contents. Without this,
 * PHI and the previous user's queued writes would survive in memory after the
 * database is wiped.
 */
export function registerRepositoryCache(reset: () => void): void {
  repositoryCacheResetters.add(reset);
}

/** Clear every registered repository cache and force re-hydration on next access. */
export function resetRepositoryCaches(): void {
  for (const reset of repositoryCacheResetters) {
    reset();
  }
}
