import { describe, it, expect, beforeEach, vi } from "vite-plus/test";
import {
  isCircuitBreakerOpen,
  recordOpenFgaSuccess,
  recordOpenFgaFailure,
  getCircuitBreakerState,
  resetCircuitBreaker,
} from "../circuit-breaker";

describe("circuit breaker", () => {
  beforeEach(() => {
    resetCircuitBreaker();
    vi.useRealTimers();
  });

  it("starts in closed state", () => {
    expect(getCircuitBreakerState()).toBe("closed");
    expect(isCircuitBreakerOpen()).toBe(false);
  });

  it("transitions to open after 5 failures", () => {
    for (let i = 0; i < 5; i++) {
      recordOpenFgaFailure();
    }
    expect(getCircuitBreakerState()).toBe("open");
    expect(isCircuitBreakerOpen()).toBe(true);
  });

  it("stays closed with fewer than 5 failures", () => {
    for (let i = 0; i < 4; i++) {
      recordOpenFgaFailure();
    }
    expect(getCircuitBreakerState()).toBe("closed");
    expect(isCircuitBreakerOpen()).toBe(false);
  });

  it("resets failure count on success in closed state", () => {
    for (let i = 0; i < 4; i++) {
      recordOpenFgaFailure();
    }
    recordOpenFgaSuccess();
    // Still closed; another failure should not immediately open
    recordOpenFgaFailure();
    expect(getCircuitBreakerState()).toBe("closed");
    expect(isCircuitBreakerOpen()).toBe(false);
  });

  it("transitions open → half-open after 30 seconds", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    for (let i = 0; i < 5; i++) {
      recordOpenFgaFailure();
    }
    expect(getCircuitBreakerState()).toBe("open");

    vi.setSystemTime(30_000);
    expect(isCircuitBreakerOpen()).toBe(false);
    expect(getCircuitBreakerState()).toBe("half-open");

    vi.useRealTimers();
  });

  it("allows exactly 1 test request in half-open state", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    for (let i = 0; i < 5; i++) {
      recordOpenFgaFailure();
    }
    vi.setSystemTime(30_000);

    // First call consumes the test request slot
    expect(isCircuitBreakerOpen()).toBe(false);
    // Subsequent calls are rejected until the test completes
    expect(isCircuitBreakerOpen()).toBe(true);
    expect(getCircuitBreakerState()).toBe("half-open");

    vi.useRealTimers();
  });

  it("transitions half-open → closed on success", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    for (let i = 0; i < 5; i++) {
      recordOpenFgaFailure();
    }
    vi.setSystemTime(30_000);

    expect(isCircuitBreakerOpen()).toBe(false);
    recordOpenFgaSuccess();
    expect(getCircuitBreakerState()).toBe("closed");
    expect(isCircuitBreakerOpen()).toBe(false);

    vi.useRealTimers();
  });

  it("transitions half-open → open on failure", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    for (let i = 0; i < 5; i++) {
      recordOpenFgaFailure();
    }
    vi.setSystemTime(30_000);

    expect(isCircuitBreakerOpen()).toBe(false);
    recordOpenFgaFailure();
    expect(getCircuitBreakerState()).toBe("open");
    expect(isCircuitBreakerOpen()).toBe(true);

    vi.useRealTimers();
  });

  it("prunes failures older than 60 seconds", () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);

    // Stay below the threshold so we remain in closed state
    for (let i = 0; i < 4; i++) {
      recordOpenFgaFailure();
    }
    expect(getCircuitBreakerState()).toBe("closed");

    // Move past the 60-second failure window
    vi.setSystemTime(60_001);

    // Should still be closed because old failures are pruned
    expect(getCircuitBreakerState()).toBe("closed");
    expect(isCircuitBreakerOpen()).toBe(false);

    // A fresh failure should not immediately open (only 1 failure in window)
    recordOpenFgaFailure();
    expect(getCircuitBreakerState()).toBe("closed");
    expect(isCircuitBreakerOpen()).toBe(false);

    vi.useRealTimers();
  });
});
