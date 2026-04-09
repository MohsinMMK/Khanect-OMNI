/**
 * Observability exports - Error handling, logging, and performance monitoring.
 *
 * @example
 * import { ErrorBoundary, createLogger, observeWebVitals } from '@/lib/observability'
 */

// Error handling
export { ErrorBoundary, RouteErrorComponent, useErrorHandler } from "./error-boundary";

// Logging
export {
  createLogger,
  logger,
  logAuthorization,
  logSecurity,
  type LogLevel,
  type LogContext,
  type LogEntry,
} from "./logging";

// Performance
export {
  mark,
  measure,
  clearMarks,
  markNavigationStart,
  markNavigationEnd,
  getNavigationTimings,
  getAverageNavigationTime,
  observeWebVitals,
  getWebVitalsMetrics,
  createPerformanceReporter,
  withPerformanceTracking,
  type NavigationTiming,
  type WebVitalsMetrics,
} from "./performance";
