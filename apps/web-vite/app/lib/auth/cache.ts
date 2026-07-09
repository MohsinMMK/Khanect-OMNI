/**
 * In-memory LRU cache for OpenFGA authorization decisions.
 */

import type { AuthorizationDecision } from "./types";

interface CacheEntry {
  decision: AuthorizationDecision;
  expiresAt: number;
}

const MAX_ENTRIES = 1000;

const cache = new Map<string, CacheEntry>();
let hits = 0;
let misses = 0;

/**
 * Build a cache key from authorization check parameters.
 * Include `mode` whenever available so shadow and enforce decisions never share a key.
 */
export function buildCacheKey(options: {
  userId: string;
  tenantId: string;
  action: string;
  resource: { type: string; id: string };
  patientId?: string;
  appointmentId?: string;
  mode?: string;
}): string {
  const parts = [
    options.userId,
    options.tenantId,
    options.action,
    `${options.resource.type}:${options.resource.id}`,
  ];
  if (options.patientId) parts.push(`patient:${options.patientId}`);
  if (options.appointmentId) parts.push(`appointment:${options.appointmentId}`);
  if (options.mode) parts.push(`mode:${options.mode}`);
  return parts.join(":");
}

/**
 * Get a cached decision if it exists and has not expired.
 */
export function getCachedDecision(key: string): AuthorizationDecision | undefined {
  const entry = cache.get(key);
  if (!entry) {
    misses++;
    return undefined;
  }
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    misses++;
    return undefined;
  }
  hits++;
  return entry.decision;
}

/**
 * Store a decision in the cache with a TTL.
 * Evicts the oldest entry if max size is exceeded.
 */
export function setCachedDecision(
  key: string,
  decision: AuthorizationDecision,
  ttlMs: number,
): void {
  if (cache.size >= MAX_ENTRIES && !cache.has(key)) {
    const firstKey = cache.keys().next().value;
    if (firstKey !== undefined) {
      cache.delete(firstKey);
    }
  }
  cache.set(key, { decision, expiresAt: Date.now() + ttlMs });
}

/**
 * Clear all cached entries.
 */
export function clearAuthCache(): void {
  cache.clear();
  hits = 0;
  misses = 0;
}

/**
 * Get cache statistics.
 */
export function getAuthCacheStats(): { size: number; hits: number; misses: number } {
  return { size: cache.size, hits, misses };
}
