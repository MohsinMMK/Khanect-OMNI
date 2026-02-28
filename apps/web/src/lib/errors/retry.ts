/**
 * Retry Logic with Exponential Backoff and Circuit Breaker
 * 
 * Provides configurable retry strategies with:
 * - Exponential backoff with jitter
 * - Circuit breaker pattern for failing endpoints
 * - Classification of retryable vs non-retryable errors
 * - Per-endpoint configuration support
 */

import {
  DEFAULT_RETRY_CONFIG,
  DEFAULT_CIRCUIT_BREAKER_CONFIG,
  NON_RETRYABLE_STATUS_CODES,
  RETRYABLE_STATUS_CODES,
} from './types';
import type {
  RetryConfig,
  CircuitBreakerConfig,
  CircuitBreakerState,
  AppError,
  ErrorCategory,
} from './types';
import { generateCorrelationId } from './correlation';

// Circuit breaker storage
const circuitBreakers = new Map<string, CircuitBreakerState>();

/**
 * Check if an error is retryable based on error type and status code
 */
export function isRetryableError(error: unknown): boolean {
  // Check for AppError
  if (isAppError(error)) {
    return error.retryable;
  }
  
  // Check for HTTP status code
  if (error && typeof error === 'object') {
    const statusCode = (error as { status?: number }).status;
    if (statusCode !== undefined) {
      // Non-retryable status codes
      if (NON_RETRYABLE_STATUS_CODES.has(statusCode)) {
        return false;
      }
      // Retryable status codes
      if (RETRYABLE_STATUS_CODES.has(statusCode)) {
        return true;
      }
      // Client errors (4xx) generally not retryable
      if (statusCode >= 400 && statusCode < 500) {
        return false;
      }
      // Server errors (5xx) generally retryable
      if (statusCode >= 500) {
        return true;
      }
    }
  }
  
  // Network errors are retryable
  if (error instanceof TypeError && 
      error.message.includes('fetch')) {
    return true;
  }
  
  // Timeout errors are retryable
  if (error instanceof Error && 
      (error.name === 'TimeoutError' || 
       error.message.toLowerCase().includes('timeout'))) {
    return true;
  }

  // Generic network errors from wrappers are also retryable.
  if (error instanceof Error &&
      error.message.toLowerCase().includes('network')) {
    return true;
  }
  
  // Abort errors are not retryable (user cancelled)
  if (error instanceof Error && 
      (error.name === 'AbortError' || 
       error.message.toLowerCase().includes('aborted'))) {
    return false;
  }
  
  // Default: not retryable for unknown errors
  return false;
}

/**
 * Type guard for AppError
 */
export function isAppError(error: unknown): error is AppError {
  return (
    error !== null &&
    typeof error === 'object' &&
    'code' in error &&
    'severity' in error &&
    'category' in error &&
    'correlationId' in error
  );
}

/**
 * Calculate delay for retry attempt using exponential backoff with jitter
 */
export function calculateRetryDelay(
  attempt: number,
  config: RetryConfig
): number {
  // Calculate exponential delay
  const exponentialDelay = Math.min(
    config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt),
    config.maxDelayMs
  );
  
  if (!config.useJitter) {
    return exponentialDelay;
  }
  
  // Add jitter (±25% of delay)
  const jitter = exponentialDelay * 0.25 * (Math.random() * 2 - 1);
  return Math.max(0, exponentialDelay + jitter);
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get or create circuit breaker state for an endpoint
 */
function getCircuitBreakerState(
  endpoint: string,
  config: CircuitBreakerConfig
): CircuitBreakerState {
  const existing = circuitBreakers.get(endpoint);
  if (existing) {
    return existing;
  }
  
  const initialState: CircuitBreakerState = {
    state: 'closed',
    failureCount: 0,
    successCount: 0,
  };
  circuitBreakers.set(endpoint, initialState);
  return initialState;
}

/**
 * Record a failure in the circuit breaker
 */
function recordFailure(
  endpoint: string,
  config: CircuitBreakerConfig
): void {
  const state = getCircuitBreakerState(endpoint, config);
  const now = Date.now();
  
  // Reset failure count if outside the failure window
  if (state.lastFailureAt && 
      now - state.lastFailureAt > config.failureWindowMs) {
    state.failureCount = 0;
  }
  
  state.failureCount++;
  state.lastFailureAt = now;
  
  // Check if threshold exceeded
  if (state.state === 'closed' && state.failureCount >= config.failureThreshold) {
    state.state = 'open';
    state.openedAt = now;
    state.successCount = 0;
  }
}

/**
 * Record a success in the circuit breaker
 */
function recordSuccess(
  endpoint: string,
  config: CircuitBreakerConfig
): void {
  const state = getCircuitBreakerState(endpoint, config);
  
  if (state.state === 'half-open') {
    state.successCount++;
    if (state.successCount >= config.successThreshold) {
      state.state = 'closed';
      state.failureCount = 0;
      state.successCount = 0;
      state.openedAt = undefined;
    }
  } else if (state.state === 'closed') {
    state.failureCount = 0;
  }
}

/**
 * Check if circuit breaker allows the request
 */
export function isCircuitBreakerOpen(
  endpoint: string,
  config: CircuitBreakerConfig = DEFAULT_CIRCUIT_BREAKER_CONFIG
): boolean {
  const state = getCircuitBreakerState(endpoint, config);
  
  if (state.state === 'open') {
    // Check if cooldown period has passed
    if (state.openedAt && Date.now() - state.openedAt >= config.cooldownMs) {
      // Transition to half-open
      state.state = 'half-open';
      state.successCount = 0;
      return false;
    }
    return true;
  }
  
  return false;
}

/**
 * Get circuit breaker state for an endpoint
 */
export function getCircuitBreakerStatus(
  endpoint: string,
  config: CircuitBreakerConfig = DEFAULT_CIRCUIT_BREAKER_CONFIG
): CircuitBreakerState {
  return getCircuitBreakerState(endpoint, config);
}

/**
 * Reset circuit breaker for an endpoint
 */
export function resetCircuitBreaker(endpoint: string): void {
  circuitBreakers.delete(endpoint);
}

/**
 * Reset all circuit breakers
 */
export function resetAllCircuitBreakers(): void {
  circuitBreakers.clear();
}

/**
 * Options for retryable function execution
 */
export interface RetryableOptions<T> {
  /** Function to execute */
  fn: () => Promise<T>;
  /** Endpoint identifier for circuit breaker */
  endpoint: string;
  /** Retry configuration */
  retryConfig?: Partial<RetryConfig>;
  /** Circuit breaker configuration */
  circuitBreakerConfig?: Partial<CircuitBreakerConfig>;
  /** Callback before each retry */
  onRetry?: (attempt: number, delayMs: number, error: unknown) => void;
  /** Callback on final failure */
  onFailure?: (error: unknown, attempts: number) => void;
  /** Callback on success after retries */
  onSuccessAfterRetry?: (result: T, attempts: number) => void;
  /** Error category for logging */
  errorCategory?: ErrorCategory;
}

/**
 * Execute a function with retry logic and circuit breaker
 */
export async function executeWithRetry<T>(
  options: RetryableOptions<T>
): Promise<T> {
  const {
    fn,
    endpoint,
    retryConfig: customRetryConfig,
    circuitBreakerConfig: customCircuitConfig,
    onRetry,
    onFailure,
    onSuccessAfterRetry,
  } = options;
  
  // Merge configurations
  const retryConfig: RetryConfig = {
    ...DEFAULT_RETRY_CONFIG,
    ...customRetryConfig,
  };
  
  const circuitConfig: CircuitBreakerConfig = {
    ...DEFAULT_CIRCUIT_BREAKER_CONFIG,
    ...customCircuitConfig,
  };
  
  // Check circuit breaker
  if (isCircuitBreakerOpen(endpoint, circuitConfig)) {
    const state = getCircuitBreakerState(endpoint, circuitConfig);
    const error = new Error(
      `Circuit breaker is OPEN for endpoint: ${endpoint}. ` +
      `Retry after cooldown period.`
    ) as Error & { circuitBreakerState: 'open' };
    error.circuitBreakerState = 'open';
    throw error;
  }
  
  let lastError: unknown;
  
  for (let attempt = 0; attempt <= retryConfig.maxRetries; attempt++) {
    try {
      const result = await fn();
      
      // Record success for circuit breaker
      recordSuccess(endpoint, circuitConfig);
      
      // Notify if succeeded after retries
      if (attempt > 0 && onSuccessAfterRetry) {
        onSuccessAfterRetry(result, attempt);
      }
      
      return result;
    } catch (error) {
      lastError = error;
      
      // Don't retry if not retryable
      if (!isRetryableError(error)) {
        recordFailure(endpoint, circuitConfig);
        if (onFailure) {
          onFailure(error, attempt + 1);
        }
        throw error;
      }
      
      // Check if this was the last attempt
      if (attempt >= retryConfig.maxRetries) {
        recordFailure(endpoint, circuitConfig);
        if (onFailure) {
          onFailure(error, attempt + 1);
        }
        throw error;
      }
      
      // Calculate delay and wait
      const delayMs = calculateRetryDelay(attempt, retryConfig);
      
      if (onRetry) {
        onRetry(attempt + 1, delayMs, error);
      }
      
      await sleep(delayMs);
    }
  }
  
  // Should never reach here, but TypeScript requires it
  throw lastError;
}

/**
 * Create a retryable version of a function
 */
export function createRetryableFunction<T extends unknown[], R>(
  fn: (...args: T) => Promise<R>,
  endpoint: string,
  options?: {
    retryConfig?: Partial<RetryConfig>;
    circuitBreakerConfig?: Partial<CircuitBreakerConfig>;
    getEndpoint?: (...args: T) => string;
  }
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    const actualEndpoint = options?.getEndpoint 
      ? options.getEndpoint(...args) 
      : endpoint;
    
    return executeWithRetry({
      fn: () => fn(...args),
      endpoint: actualEndpoint,
      retryConfig: options?.retryConfig,
      circuitBreakerConfig: options?.circuitBreakerConfig,
    });
  };
}

/**
 * Retry decorator for class methods
 */
export function Retryable(
  endpoint: string,
  config?: {
    retryConfig?: Partial<RetryConfig>;
    circuitBreakerConfig?: Partial<CircuitBreakerConfig>;
  }
): MethodDecorator {
  return function (
    _target: object,
    _propertyKey: string | symbol,
    descriptor: PropertyDescriptor
  ): PropertyDescriptor {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: unknown[]): Promise<unknown> {
      return executeWithRetry({
        fn: () => originalMethod.apply(this, args),
        endpoint,
        retryConfig: config?.retryConfig,
        circuitBreakerConfig: config?.circuitBreakerConfig,
      });
    };
    
    return descriptor;
  };
}

/**
 * Create a retry policy with custom configuration
 */
export function createRetryPolicy(config: Partial<RetryConfig>) {
  const mergedConfig: RetryConfig = {
    ...DEFAULT_RETRY_CONFIG,
    ...config,
  };
  
  return {
    config: mergedConfig,
    calculateDelay: (attempt: number) => calculateRetryDelay(attempt, mergedConfig),
    isRetryable: isRetryableError,
    execute: <T>(fn: () => Promise<T>, endpoint: string) => 
      executeWithRetry({ fn, endpoint, retryConfig: mergedConfig }),
  };
}

/**
 * Create a circuit breaker policy
 */
export function createCircuitBreakerPolicy(config: Partial<CircuitBreakerConfig>) {
  const mergedConfig: CircuitBreakerConfig = {
    ...DEFAULT_CIRCUIT_BREAKER_CONFIG,
    ...config,
  };
  
  return {
    config: mergedConfig,
    isOpen: (endpoint: string) => isCircuitBreakerOpen(endpoint, mergedConfig),
    getState: (endpoint: string) => getCircuitBreakerState(endpoint, mergedConfig),
    reset: resetCircuitBreaker,
    resetAll: resetAllCircuitBreakers,
  };
}

/**
 * Get current retry statistics for debugging
 */
export function getRetryStatistics(): {
  circuitBreakers: Record<string, CircuitBreakerState>;
} {
  const breakers: Record<string, CircuitBreakerState> = {};
  circuitBreakers.forEach((state, endpoint) => {
    breakers[endpoint] = state;
  });
  
  return {
    circuitBreakers: breakers,
  };
}
