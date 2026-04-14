/**
 * Circuit breaker for OpenFGA client calls.
 */

export type CircuitBreakerState = "closed" | "open" | "half-open";

const FAILURE_THRESHOLD = 5;
const FAILURE_WINDOW_MS = 60_000;
const OPEN_DURATION_MS = 30_000;

let state: CircuitBreakerState = "closed";
let failures: number[] = [];
let openedAt: number | null = null;
let halfOpenTestAllowed = false;

function pruneOldFailures(now: number): void {
  const cutoff = now - FAILURE_WINDOW_MS;
  failures = failures.filter((t) => t >= cutoff);
}

function transitionToOpen(now: number): void {
  state = "open";
  openedAt = now;
  halfOpenTestAllowed = false;
}

function transitionToHalfOpen(): void {
  state = "half-open";
  halfOpenTestAllowed = true;
}

function transitionToClosed(): void {
  state = "closed";
  failures = [];
  openedAt = null;
  halfOpenTestAllowed = false;
}

/**
 * Check whether the circuit breaker is currently open.
 * Automatically transitions open → half-open after the open duration.
 */
export function isCircuitBreakerOpen(): boolean {
  const now = Date.now();

  if (state === "open") {
    if (openedAt !== null && now - openedAt >= OPEN_DURATION_MS) {
      transitionToHalfOpen();
      // Consume the single test request slot for this call
      halfOpenTestAllowed = false;
      return false;
    }
    return true;
  }

  if (state === "half-open") {
    if (halfOpenTestAllowed) {
      halfOpenTestAllowed = false;
      return false;
    }
    // Additional requests while a test is in flight are rejected
    return true;
  }

  return false;
}

/**
 * Record a successful OpenFGA call.
 */
export function recordOpenFgaSuccess(): void {
  if (state === "half-open") {
    transitionToClosed();
    return;
  }
  // In closed state, clear failures to reset the count
  if (state === "closed") {
    failures = [];
  }
}

/**
 * Record a failed OpenFGA call.
 */
export function recordOpenFgaFailure(): void {
  const now = Date.now();

  if (state === "half-open") {
    transitionToOpen(now);
    return;
  }

  if (state === "closed") {
    pruneOldFailures(now);
    failures.push(now);
    if (failures.length >= FAILURE_THRESHOLD) {
      transitionToOpen(now);
    }
  }
}

/**
 * Get the current circuit breaker state.
 */
export function getCircuitBreakerState(): CircuitBreakerState {
  // Trigger auto-transition if open duration has elapsed
  isCircuitBreakerOpen();
  return state;
}

/**
 * Reset the circuit breaker to closed state.
 * Intended for testing and manual recovery.
 */
export function resetCircuitBreaker(): void {
  transitionToClosed();
}
