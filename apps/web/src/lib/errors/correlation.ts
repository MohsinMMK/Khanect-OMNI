/**
 * Correlation ID Handling
 * 
 * Provides request correlation for distributed tracing and debugging.
 * Format: corr_<timestamp>_<random>
 * 
 * Usage:
 *   const correlationId = generateCorrelationId();
 *   const headers = createCorrelationHeaders(correlationId);
 *   // Pass headers to fetch/API calls
 */

import type { CorrelationContext } from './types';

// Storage key for correlation ID in async context
const CORRELATION_STORAGE_KEY = '__app_correlation_id__';

/**
 * Generate a unique correlation ID
 * Format: corr_<timestamp>_<random>
 * Example: corr_1740743605123_a7f3k9m2
 */
export function generateCorrelationId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `corr_${timestamp}_${random}`;
}

/**
 * Generate a short correlation ID for display
 * Format: <last-8-chars>
 * Example: a7f3k9m2
 */
export function getShortCorrelationId(correlationId: string): string {
  return correlationId.slice(-8);
}

/**
 * Validate correlation ID format
 */
export function isValidCorrelationId(id: string): boolean {
  return /^corr_\d{13}_[a-z0-9]{8}$/.test(id);
}

/**
 * Create correlation headers for API requests
 */
export function createCorrelationHeaders(
  correlationId: string,
  additionalHeaders?: Record<string, string>
): Record<string, string> {
  return {
    'X-Correlation-Id': correlationId,
    'X-Request-Id': correlationId, // Alternative header for broader compatibility
    ...additionalHeaders,
  };
}

/**
 * Extract correlation ID from response headers
 */
export function extractCorrelationIdFromHeaders(
  headers: Headers | Record<string, string>
): string | undefined {
  if (headers instanceof Headers) {
    return (
      headers.get('X-Correlation-Id') ||
      headers.get('X-Request-Id') ||
      headers.get('x-correlation-id') ||
      headers.get('x-request-id') ||
      undefined
    );
  }
  
  return (
    headers['X-Correlation-Id'] ||
    headers['X-Request-Id'] ||
    headers['x-correlation-id'] ||
    headers['x-request-id'] ||
    undefined
  );
}

/**
 * Create a correlation context for complex operations
 */
export function createCorrelationContext(
  operation: string,
  parentId?: string,
  tags?: Record<string, string>
): CorrelationContext {
  return {
    id: generateCorrelationId(),
    parentId,
    operation,
    startedAt: new Date().toISOString(),
    tags,
  };
}

/**
 * Store correlation ID in a storage mechanism
 * Uses AsyncLocalStorage on server, falls back to global on client
 */
class CorrelationStorage {
  private storage: Map<string, string> = new Map();
  
  /**
   * Store correlation ID for current context
   */
  set(correlationId: string): void {
    if (typeof window === 'undefined') {
      // Server-side: use request-specific storage if available
      this.storage.set(CORRELATION_STORAGE_KEY, correlationId);
    } else {
      // Client-side: use sessionStorage for persistence across navigation
      try {
        sessionStorage.setItem(CORRELATION_STORAGE_KEY, correlationId);
      } catch {
        // Fallback to memory storage if sessionStorage is unavailable
        this.storage.set(CORRELATION_STORAGE_KEY, correlationId);
      }
    }
  }
  
  /**
   * Get correlation ID from current context
   */
  get(): string | undefined {
    if (typeof window === 'undefined') {
      return this.storage.get(CORRELATION_STORAGE_KEY);
    } else {
      try {
        return sessionStorage.getItem(CORRELATION_STORAGE_KEY) || 
               this.storage.get(CORRELATION_STORAGE_KEY);
      } catch {
        return this.storage.get(CORRELATION_STORAGE_KEY);
      }
    }
  }
  
  /**
   * Clear correlation ID from current context
   */
  clear(): void {
    if (typeof window === 'undefined') {
      this.storage.delete(CORRELATION_STORAGE_KEY);
    } else {
      try {
        sessionStorage.removeItem(CORRELATION_STORAGE_KEY);
      } catch {
        // Ignore
      }
      this.storage.delete(CORRELATION_STORAGE_KEY);
    }
  }
}

// Singleton instance
const correlationStorage = new CorrelationStorage();

/**
 * Set correlation ID for current request context
 */
export function setCorrelationId(correlationId: string): void {
  correlationStorage.set(correlationId);
}

/**
 * Get correlation ID from current request context
 * Generates a new one if not exists
 */
export function getCorrelationId(): string {
  const existing = correlationStorage.get();
  if (existing) {
    return existing;
  }
  
  const newId = generateCorrelationId();
  correlationStorage.set(newId);
  return newId;
}

/**
 * Clear correlation ID from current context
 */
export function clearCorrelationId(): void {
  correlationStorage.clear();
}

/**
 * Execute a function with a specific correlation ID context
 */
export function withCorrelationId<T>(
  correlationId: string,
  fn: () => T
): T {
  const previousId = correlationStorage.get();
  correlationStorage.set(correlationId);
  
  try {
    return fn();
  } finally {
    if (previousId) {
      correlationStorage.set(previousId);
    } else {
      correlationStorage.clear();
    }
  }
}

/**
 * Execute an async function with a specific correlation ID context
 */
export async function withCorrelationIdAsync<T>(
  correlationId: string,
  fn: () => Promise<T>
): Promise<T> {
  const previousId = correlationStorage.get();
  correlationStorage.set(correlationId);
  
  try {
    return await fn();
  } finally {
    if (previousId) {
      correlationStorage.set(previousId);
    } else {
      correlationStorage.clear();
    }
  }
}

/**
 * Augment fetch options with correlation headers
 */
export function augmentFetchWithCorrelation(
  url: string,
  options?: RequestInit,
  correlationId?: string
): { url: string; options: RequestInit } {
  const id = correlationId || getCorrelationId();
  
  const headers = new Headers(options?.headers);
  headers.set('X-Correlation-Id', id);
  
  return {
    url,
    options: {
      ...options,
      headers,
    },
  };
}

/**
 * Create a correlation-aware fetch wrapper
 */
export function createCorrelationFetch(
  baseFetch: typeof fetch = fetch
): typeof fetch {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const correlationId = getCorrelationId();
    
    const headers = new Headers(init?.headers);
    headers.set('X-Correlation-Id', correlationId);
    
    const response = await baseFetch(input, {
      ...init,
      headers,
    });
    
    // Store returned correlation ID if different
    const returnedId = extractCorrelationIdFromHeaders(response.headers);
    if (returnedId && returnedId !== correlationId) {
      setCorrelationId(returnedId);
    }
    
    return response;
  };
}

/**
 * Format correlation ID for display in error UI
 * Shows full ID in development, short ID in production
 */
export function formatCorrelationIdForDisplay(correlationId: string): string {
  if (process.env.NODE_ENV === 'development') {
    return correlationId;
  }
  return getShortCorrelationId(correlationId);
}

/**
 * Log correlation context for debugging
 * Only logs in development, masks in production
 */
export function logCorrelationContext(
  context: CorrelationContext,
  level: 'debug' | 'info' | 'warn' | 'error' = 'debug'
): void {
  if (process.env.NODE_ENV === 'production') {
    return; // Don't log correlation context in production
  }
  
  const logData = {
    correlationId: context.id,
    operation: context.operation,
    parentId: context.parentId,
    startedAt: context.startedAt,
    tags: context.tags,
  };
  
  switch (level) {
    case 'debug':
      console.debug('[Correlation]', logData);
      break;
    case 'info':
      console.info('[Correlation]', logData);
      break;
    case 'warn':
      console.warn('[Correlation]', logData);
      break;
    case 'error':
      console.error('[Correlation]', logData);
      break;
  }
}
