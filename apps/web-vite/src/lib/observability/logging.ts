/**
 * Structured logging utilities for the web-vite app.
 *
 * Provides DPDP-compliant logging that sanitizes PII/PHI before output.
 * All patient data and sensitive information is automatically removed.
 *
 * @example
 * import { createLogger } from '@/lib/observability/logging'
 *
 * const logger = createLogger('PatientForm')
 * logger.info('Patient updated', { patientId: '...' }) // Sanitized
 * logger.error('Update failed', error)
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  tenantId?: string;
  userId?: string;
  [key: string]: unknown;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context: LogContext;
  errorId?: string;
}

// Patterns that might indicate PII/PHI
const SENSITIVE_PATTERNS = [
  // Email addresses
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  // Phone numbers (Indian format)
  /\+91[-\s]?\d{10}/g,
  /\d{10}/g,
  // Aadhaar numbers
  /\d{4}[-\s]?\d{4}[-\s]?\d{4}/g,
  // ABHA IDs
  /[\d-]{14,}/g,
];

// Keys that should never be logged
const SENSITIVE_KEYS = new Set([
  "password",
  "token",
  "accessToken",
  "refreshToken",
  "secret",
  "apiKey",
  "authorization",
  "cookie",
  "ssn",
  "aadhaar",
  "abha",
  "phone",
  "email",
  "address",
  "dob",
  "dateOfBirth",
  "diagnosis",
  "medication",
  "allergies",
  "vitals",
  "symptoms",
  "notes",
  "medicalHistory",
]);

/**
 * Sanitize a value to remove PII/PHI before logging.
 */
function sanitizeValue(value: unknown, key?: string): unknown {
  // If key is sensitive, redact entirely
  if (key && SENSITIVE_KEYS.has(key.toLowerCase())) {
    return "[REDACTED]";
  }

  // Handle strings
  if (typeof value === "string") {
    let sanitized = value;
    // Apply pattern-based sanitization
    for (const pattern of SENSITIVE_PATTERNS) {
      sanitized = sanitized.replace(pattern, "[REDACTED]");
    }
    return sanitized;
  }

  // Handle objects recursively
  if (typeof value === "object" && value !== null) {
    if (Array.isArray(value)) {
      return value.map((item, index) => sanitizeValue(item, String(index)));
    }
    const sanitized: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      sanitized[k] = sanitizeValue(v, k);
    }
    return sanitized;
  }

  return value;
}

/**
 * Generate a unique error ID for tracking.
 */
function generateErrorId(): string {
  return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get current timestamp in ISO format.
 */
function getTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Output a log entry.
 * In development: pretty-print to console
 * In production: output structured JSON
 */
function outputLog(entry: LogEntry): void {
  const isDev = import.meta.env.DEV;

  if (isDev) {
    // Pretty print in development
    const colors = {
      debug: "\x1b[90m", // gray
      info: "\x1b[36m", // cyan
      warn: "\x1b[33m", // yellow
      error: "\x1b[31m", // red
      reset: "\x1b[0m",
    };

    const color = colors[entry.level];
    const contextStr = Object.keys(entry.context).length
      ? JSON.stringify(entry.context, null, 2)
      : "";

    console.log(
      `${color}[${entry.level.toUpperCase()}]${colors.reset} ${entry.timestamp} ${entry.message}`,
    );
    if (contextStr) {
      console.log("  Context:", contextStr);
    }
    if (entry.errorId) {
      console.log(`  Error ID: ${entry.errorId}`);
    }
  } else {
    // Structured JSON in production
    console.log(JSON.stringify(entry));
  }
}

/**
 * Create a logger instance with a specific context prefix.
 */
export function createLogger(contextPrefix: string) {
  function log(level: LogLevel, message: string, context: LogContext = {}): void {
    const sanitizedContext = sanitizeValue(context) as LogContext;

    const entry: LogEntry = {
      timestamp: getTimestamp(),
      level,
      message: `[${contextPrefix}] ${message}`,
      context: sanitizedContext,
    };

    outputLog(entry);
  }

  return {
    debug: (message: string, context?: LogContext) => log("debug", message, context),
    info: (message: string, context?: LogContext) => log("info", message, context),
    warn: (message: string, context?: LogContext) => log("warn", message, context),
    error: (message: string, error?: Error, context?: LogContext) => {
      const errorId = generateErrorId();
      const errorContext: LogContext = {
        ...context,
        errorId,
        errorName: error?.name,
        errorMessage: error?.message ? (sanitizeValue(error.message) as string) : undefined,
        stack: import.meta.env.DEV ? error?.stack : undefined, // Only include stack in dev
      };
      log("error", message, errorContext);
      return errorId;
    },
  };
}

/**
 * Default logger instance for general use.
 */
export const logger = createLogger("app");

/**
 * Log an authorization event (DPDP compliant).
 */
export function logAuthorization(params: {
  userId: string;
  tenantId: string;
  action: string;
  resource: string;
  decision: "allowed" | "denied";
  mode: string;
  source: string;
  durationMs?: number;
}): void {
  const entry: LogEntry = {
    timestamp: getTimestamp(),
    level: params.decision === "denied" ? "warn" : "info",
    message: `[authz] ${params.action} on ${params.resource}: ${params.decision}`,
    context: {
      type: "openfga_authorization",
      userId: params.userId,
      tenantId: params.tenantId,
      action: params.action,
      resource: params.resource,
      decision: params.decision,
      mode: params.mode,
      source: params.source,
      durationMs: params.durationMs,
    },
  };

  outputLog(entry);
}

/**
 * Log a security event (always logged at warn level or higher).
 */
export function logSecurity(event: string, context: LogContext): void {
  const entry: LogEntry = {
    timestamp: getTimestamp(),
    level: "warn",
    message: `[security] ${event}`,
    context: {
      ...(sanitizeValue(context) as LogContext),
      type: "security_event",
    },
  };

  outputLog(entry);
}
