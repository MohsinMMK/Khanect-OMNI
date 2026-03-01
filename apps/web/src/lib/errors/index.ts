/**
 * Error Handling Module
 * 
 * Centralized error handling for the web application.
 * Provides error boundaries, retry logic, correlation IDs, and message mapping.
 * 
 * @example
 * // Using error boundary
 * import { AppErrorBoundary } from '@/lib/errors';
 * 
 * <AppErrorBoundary>
 *   <MyComponent />
 * </AppErrorBoundary>
 * 
 * @example
 * // Using retry logic
 * import { executeWithRetry } from '@/lib/errors';
 * 
 * const result = await executeWithRetry({
 *   fn: () => fetchData(),
 *   endpoint: '/api/data',
 * });
 * 
 * @example
 * // Using correlation IDs
 * import { getCorrelationId, createCorrelationHeaders } from '@/lib/errors';
 * 
 * const correlationId = getCorrelationId();
 * const headers = createCorrelationHeaders(correlationId);
 * 
 * @example
 * // Creating safe error
 * import { createAppError, maskPII } from '@/lib/errors';
 * 
 * const error = createAppError(originalError);
 * console.log(error.message); // PII-masked message
 */

// Types
export type {
  AppError,
  ApiErrorResponse,
  ErrorBoundaryState,
  ErrorCategory,
  ErrorDisplayProps,
  ErrorLogMetadata,
  ErrorSeverity,
  HttpStatusRange,
  RetryConfig,
  CircuitBreakerConfig,
  CircuitBreakerState,
  CorrelationContext,
  ErrorTranslations,
} from './types';

// Constants
export {
  DEFAULT_RETRY_CONFIG,
  DEFAULT_CIRCUIT_BREAKER_CONFIG,
  NON_RETRYABLE_STATUS_CODES,
  RETRYABLE_STATUS_CODES,
  PII_PATTERNS,
} from './types';

// Error Boundaries
export {
  AppErrorBoundary,
  ApiErrorBoundary,
  ErrorDisplay,
  InlineError,
  SectionErrorBoundary,
  handleAsyncError,
} from './boundary';

// Retry Logic
export {
  executeWithRetry,
  createRetryableFunction,
  createRetryPolicy,
  createCircuitBreakerPolicy,
  isRetryableError,
  isAppError,
  isCircuitBreakerOpen,
  getCircuitBreakerStatus,
  resetCircuitBreaker,
  resetAllCircuitBreakers,
  calculateRetryDelay,
  getRetryStatistics,
  Retryable,
} from './retry';

// Correlation IDs
export {
  generateCorrelationId,
  getShortCorrelationId,
  isValidCorrelationId,
  createCorrelationHeaders,
  extractCorrelationIdFromHeaders,
  createCorrelationContext,
  setCorrelationId,
  getCorrelationId,
  clearCorrelationId,
  withCorrelationId,
  withCorrelationIdAsync,
  augmentFetchWithCorrelation,
  createCorrelationFetch,
  formatCorrelationIdForDisplay,
  logCorrelationContext,
} from './correlation';

// Error Messages & PII Masking
export {
  ERROR_CODE_MESSAGES,
  HTTP_STATUS_MESSAGES,
  ERROR_CATEGORY_TITLES,
  ERROR_SEVERITY_CONFIG,
  ERROR_TRANSLATIONS,
  maskPII,
  maskSensitiveData,
  getErrorMessageForCode,
  getErrorMessageForStatus,
  determineErrorCategory,
  determineErrorSeverity,
  isRetryableByCategory,
  createAppError,
  createAppErrorFromApiResponse,
  createSafeErrorLog,
  getTranslatedErrorMessage,
  getErrorDisplayTitle,
  getSuggestedAction,
} from './messages';
