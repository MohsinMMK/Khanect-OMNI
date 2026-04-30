/**
 * Performance monitoring utilities for the web-vite app.
 *
 * Tracks route navigation timing and Web Vitals metrics.
 * Non-blocking and safe to call in any environment.
 *
 * @example
 * import { markNavigation, measureNavigation } from '@/lib/observability/performance'
 *
 * markNavigation('start')
 * // ... navigation logic
 * measureNavigation('start', 'end', '/dashboard')
 */

export interface PerformanceMarker {
  name: string;
  startTime: number;
}

export interface NavigationTiming {
  path: string;
  durationMs: number;
  startTime: number;
  endTime: number;
}

// In-memory storage for navigation timings (in production, send to analytics)
const navigationTimings: NavigationTiming[] = [];

/**
 * Check if we're in a browser environment with performance API.
 */
function hasPerformanceAPI(): boolean {
  return typeof window !== "undefined" && "performance" in window;
}

/**
 * Mark a point in time for performance measurement.
 */
export function mark(name: string): void {
  if (!hasPerformanceAPI()) return;

  try {
    performance.mark(name);
  } catch {
    // Silently fail if performance API not available
  }
}

/**
 * Measure duration between two marks.
 */
export function measure(name: string, startMark: string, endMark?: string): number | null {
  if (!hasPerformanceAPI()) return null;

  try {
    const measure = performance.measure(name, startMark, endMark);
    return measure.duration;
  } catch {
    return null;
  }
}

/**
 * Clear all performance marks.
 */
export function clearMarks(): void {
  if (!hasPerformanceAPI()) return;

  try {
    performance.clearMarks();
    performance.clearMeasures();
  } catch {
    // Silently fail
  }
}

/**
 * Mark the start of a navigation.
 */
export function markNavigationStart(path: string): string {
  const markName = `nav-start-${path}-${Date.now()}`;
  mark(markName);
  return markName;
}

/**
 * Mark the end of a navigation and record the timing.
 */
export function markNavigationEnd(startMarkName: string, path: string): NavigationTiming | null {
  const endMarkName = `nav-end-${path}-${Date.now()}`;
  mark(endMarkName);

  const duration = measure(`nav-${path}`, startMarkName, endMarkName);

  if (duration === null) return null;

  const timing: NavigationTiming = {
    path,
    durationMs: Math.round(duration),
    startTime: performance.getEntriesByName(startMarkName)[0]?.startTime ?? 0,
    endTime: performance.getEntriesByName(endMarkName)[0]?.startTime ?? 0,
  };

  // Store for reporting
  navigationTimings.push(timing);

  // Log slow navigations (> 1 second)
  if (timing.durationMs > 1000 && import.meta.env.DEV) {
    console.warn(`[performance] Slow navigation to ${path}: ${timing.durationMs}ms`);
  }

  return timing;
}

/**
 * Get all recorded navigation timings.
 */
export function getNavigationTimings(): NavigationTiming[] {
  return [...navigationTimings];
}

/**
 * Get average navigation time for a specific path.
 */
export function getAverageNavigationTime(path: string): number | null {
  const timings = navigationTimings.filter((t) => t.path === path);
  if (timings.length === 0) return null;

  const total = timings.reduce((sum, t) => sum + t.durationMs, 0);
  return Math.round(total / timings.length);
}

/**
 * Web Vitals metrics tracking.
 */
export interface WebVitalsMetrics {
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  fcp?: number; // First Contentful Paint
  ttfb?: number; // Time to First Byte
}

let webVitalsMetrics: WebVitalsMetrics = {};

/**
 * Observe Web Vitals metrics.
 * Call this once on app initialization.
 */
export function observeWebVitals(): void {
  if (!hasPerformanceAPI()) return;

  // Observe Largest Contentful Paint
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      if (lastEntry) {
        webVitalsMetrics.lcp = Math.round(lastEntry.startTime);
      }
    });
    lcpObserver.observe({ entryTypes: ["largest-contentful-paint"] });
  } catch {
    // LCP not supported
  }

  // Observe First Input Delay
  try {
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.entryType === "first-input") {
          const fidEntry = entry as PerformanceEventTiming;
          webVitalsMetrics.fid = Math.round(fidEntry.processingStart - fidEntry.startTime);
        }
      });
    });
    fidObserver.observe({ entryTypes: ["first-input"] });
  } catch {
    // FID not supported
  }

  // Observe Layout Shifts for CLS
  try {
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (!(entry as any).hadRecentInput) {
          clsValue += (entry as any).value;
        }
      });
      webVitalsMetrics.cls = Math.round(clsValue * 1000) / 1000;
    });
    clsObserver.observe({ entryTypes: ["layout-shift"] });
  } catch {
    // CLS not supported
  }

  // Get First Contentful Paint
  try {
    const paintEntries = performance.getEntriesByType("paint");
    const fcpEntry = paintEntries.find((entry) => entry.name === "first-contentful-paint");
    if (fcpEntry) {
      webVitalsMetrics.fcp = Math.round(fcpEntry.startTime);
    }
  } catch {
    // FCP not supported
  }

  // Get Time to First Byte
  try {
    const navigationEntries = performance.getEntriesByType("navigation");
    if (navigationEntries.length > 0) {
      const navEntry = navigationEntries[0] as PerformanceNavigationTiming;
      webVitalsMetrics.ttfb = Math.round(navEntry.responseStart);
    }
  } catch {
    // Navigation timing not supported
  }
}

/**
 * Get current Web Vitals metrics.
 */
export function getWebVitalsMetrics(): WebVitalsMetrics {
  return { ...webVitalsMetrics };
}

/**
 * Create a performance reporter that sends metrics to an endpoint.
 */
export function createPerformanceReporter(endpoint: string) {
  return {
    reportNavigation: (timing: NavigationTiming) => {
      // In production, send to analytics endpoint
      if (import.meta.env.PROD) {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "navigation",
            ...timing,
            timestamp: new Date().toISOString(),
          }),
          // Use keepalive to ensure the request completes even if page unloads
          keepalive: true,
        }).catch(() => {
          // Silently fail - don't block on analytics
        });
      }
    },
    reportWebVitals: (metrics: WebVitalsMetrics) => {
      if (import.meta.env.PROD && Object.keys(metrics).length > 0) {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "web-vitals",
            ...metrics,
            timestamp: new Date().toISOString(),
          }),
          keepalive: true,
        }).catch(() => {
          // Silently fail
        });
      }
    },
  };
}

/**
 * Higher-order function to wrap a function with performance tracking.
 */
export function withPerformanceTracking<T extends (...args: unknown[]) => unknown>(
  fn: T,
  name: string,
): T {
  return ((...args: unknown[]) => {
    const startMark = `${name}-start-${Date.now()}`;
    const endMark = `${name}-end-${Date.now()}`;

    mark(startMark);
    const result = fn(...args);

    // Handle both sync and async functions
    if (result instanceof Promise) {
      return result.finally(() => {
        mark(endMark);
        const duration = measure(name, startMark, endMark);
        if (duration !== null && duration > 100 && import.meta.env.DEV) {
          console.warn(`[performance] Slow function ${name}: ${Math.round(duration)}ms`);
        }
      }) as ReturnType<T>;
    } else {
      mark(endMark);
      const duration = measure(name, startMark, endMark);
      if (duration !== null && duration > 100 && import.meta.env.DEV) {
        console.warn(`[performance] Slow function ${name}: ${Math.round(duration)}ms`);
      }
      return result as ReturnType<T>;
    }
  }) as T;
}
