/**
 * Error Handling Types
 * 
 * Standardized error types for consistent error handling across the web shell.
 * Supports PII masking, correlation IDs, and retry classification.
 */

/**
 * Error severity levels for categorizing error impact
 */
export type ErrorSeverity = 'critical' | 'error' | 'warning' | 'info';

/**
 * Error categories for classification
 */
export type ErrorCategory = 
  | 'api'           // API/network errors
  | 'auth'          // Authentication/authorization errors
  | 'validation'    // Input validation errors
  | 'render'        // React rendering errors
  | 'runtime'       // Runtime JavaScript errors
  | 'business'      // Business logic errors
  | 'timeout'       // Timeout errors
  | 'unknown';      // Uncategorized errors

/**
 * HTTP status code ranges
 */
export type HttpStatusRange = '1xx' | '2xx' | '3xx' | '4xx' | '5xx' | 'unknown';

/**
 * Base error interface with standardized properties
 */
export interface AppError {
  /** Unique error code for programmatic handling */
  code: string;
  /** Human-readable error message (PII-safe) */
  message: string;
  /** Error severity level */
  severity: ErrorSeverity;
  /** Error category */
  category: ErrorCategory;
  /** Correlation ID for request tracing */
  correlationId: string;
  /** Timestamp when error occurred */
  timestamp: string;
  /** HTTP status code (for API errors) */
  statusCode?: number;
  /** Original error (for debugging, not logged to avoid PII) */
  originalError?: unknown;
  /** Additional context (PII-safe only) */
  context?: Record<string, unknown>;
  /** Whether this error is retryable */
  retryable: boolean;
  /** Number of retry attempts made */
  retryCount?: number;
  /** Circuit breaker state if applicable */
  circuitBreakerState?: 'open' | 'half-open' | 'closed';
}

/**
 * API error response from backend
 */
export interface ApiErrorResponse {
  /** Backend error code */
  code: string;
  /** Error message */
  message: string;
  /** Additional error details */
  details?: Record<string, unknown>;
  /** HTTP status code */
  status: number;
  /** Request path */
  path?: string;
  /** Timestamp */
  timestamp?: string;
}

/**
 * Error boundary error state
 */
export interface ErrorBoundaryState {
  /** Whether an error has been caught */
  hasError: boolean;
  /** The caught error */
  error: AppError | null;
  /** Error digest from Next.js */
  digest?: string;
}

/**
 * Retry configuration options
 */
export interface RetryConfig {
  /** Maximum number of retry attempts */
  maxRetries: number;
  /** Initial delay in milliseconds */
  initialDelayMs: number;
  /** Maximum delay in milliseconds */
  maxDelayMs: number;
  /** Backoff multiplier */
  backoffMultiplier: number;
  /** Whether to use jitter */
  useJitter: boolean;
}

/**
 * Circuit breaker configuration
 */
export interface CircuitBreakerConfig {
  /** Failure threshold before opening circuit */
  failureThreshold: number;
  /** Time window for failure count in milliseconds */
  failureWindowMs: number;
  /** Cooldown period before half-open in milliseconds */
  cooldownMs: number;
  /** Success threshold to close circuit in half-open state */
  successThreshold: number;
}

/**
 * Circuit breaker state
 */
export interface CircuitBreakerState {
  /** Current state */
  state: 'closed' | 'open' | 'half-open';
  /** Number of consecutive failures */
  failureCount: number;
  /** Timestamp when circuit opened */
  openedAt?: number;
  /** Number of consecutive successes in half-open state */
  successCount: number;
  /** Last failure timestamp */
  lastFailureAt?: number;
}

/**
 * Correlation ID context
 */
export interface CorrelationContext {
  /** The correlation ID */
  id: string;
  /** Parent correlation ID for nested operations */
  parentId?: string;
  /** Operation name */
  operation: string;
  /** Start timestamp */
  startedAt: string;
  /** Additional tags */
  tags?: Record<string, string>;
}

/**
 * Localization structure for error messages
 */
export interface ErrorTranslations {
  [key: string]: string;
}

/**
 * Error logging metadata (PII-safe)
 */
export interface ErrorLogMetadata {
  correlationId: string;
  code: string;
  category: ErrorCategory;
  severity: ErrorSeverity;
  statusCode?: number;
  timestamp: string;
  userAgent?: string;
  url?: string;
  method?: string;
  retryCount?: number;
}

/**
 * User-facing error display props
 */
export interface ErrorDisplayProps {
  /** Error to display */
  error: AppError;
  /** Whether to show retry button */
  showRetry?: boolean;
  /** Retry callback */
  onRetry?: () => void;
  /** Whether to show home button */
  showHome?: boolean;
  /** Custom title override */
  title?: string;
  /** Compact mode for inline display */
  compact?: boolean;
}

/**
 * PII field patterns for masking
 */
export const PII_PATTERNS = {
  // Email addresses
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  // Phone numbers (various formats)
  phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
  // Credit card numbers (basic pattern)
  creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
  // SSN/ID numbers
  ssn: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
  // API keys/tokens
  apiKey: /\b[a-zA-Z0-9]{32,}\b/g,
  // JWT tokens
  jwt: /eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g,
  // UUIDs (may contain sensitive IDs)
  uuid: /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
} as const;

/**
 * Default retry configuration
 */
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
  useJitter: true,
};

/**
 * Default circuit breaker configuration
 */
export const DEFAULT_CIRCUIT_BREAKER_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  failureWindowMs: 60000, // 1 minute
  cooldownMs: 30000,      // 30 seconds
  successThreshold: 2,
};

/**
 * Non-retryable HTTP status codes
 */
export const NON_RETRYABLE_STATUS_CODES = new Set([
  400, // Bad Request
  401, // Unauthorized
  403, // Forbidden
  404, // Not Found
  405, // Method Not Allowed
  406, // Not Acceptable
  409, // Conflict (usually requires user action)
  410, // Gone
  422, // Unprocessable Entity
]);

/**
 * Retryable HTTP status codes
 */
export const RETRYABLE_STATUS_CODES = new Set([
  408, // Request Timeout
  429, // Too Many Requests
  500, // Internal Server Error
  502, // Bad Gateway
  503, // Service Unavailable
  504, // Gateway Timeout
]);
