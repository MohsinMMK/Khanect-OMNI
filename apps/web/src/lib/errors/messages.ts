/**
 * Error Message Mapping and PII Masking
 * 
 * Maps backend error codes to user-friendly messages with:
 * - PII masking in error messages
 * - Localization support structure
 * - Backend error code mapping
 * - Safe error logging
 */

import { PII_PATTERNS } from './types';
import type { AppError, ErrorCategory, ErrorSeverity, ApiErrorResponse } from './types';
import { generateCorrelationId, getCorrelationId } from './correlation';

/**
 * Backend error code to user-friendly message mapping
 */
export const ERROR_CODE_MESSAGES: Record<string, string> = {
  // Authentication errors
  'AUTH_001': 'Your session has expired. Please sign in again.',
  'AUTH_002': 'Invalid credentials. Please check your email and password.',
  'AUTH_003': 'Account is locked. Please contact support.',
  'AUTH_004': 'Too many login attempts. Please try again later.',
  'AUTH_005': 'Two-factor authentication required.',
  'AUTH_006': 'Invalid or expired verification code.',
  
  // Authorization errors
  'AUTHZ_001': 'You do not have permission to perform this action.',
  'AUTHZ_002': 'Access denied for this resource.',
  'AUTHZ_003': 'Tenant access required.',
  'AUTHZ_004': 'Role upgrade required for this feature.',
  
  // Validation errors
  'VAL_001': 'Please check your input and try again.',
  'VAL_002': 'Required field is missing.',
  'VAL_003': 'Invalid format. Please check your input.',
  'VAL_004': 'Value is too long.',
  'VAL_005': 'Value is too short.',
  'VAL_006': 'Invalid date format.',
  'VAL_007': 'Invalid email address.',
  'VAL_008': 'Invalid phone number.',
  
  // Patient-related errors
  'PAT_001': 'Patient record not found.',
  'PAT_002': 'Patient already exists with this information.',
  'PAT_003': 'Unable to update patient record.',
  'PAT_004': 'Patient record is locked for editing.',
  
  // Appointment errors
  'APT_001': 'Appointment slot is no longer available.',
  'APT_002': 'Cannot schedule appointment in the past.',
  'APT_003': 'Provider is not available at this time.',
  'APT_004': 'Appointment conflict detected.',
  'APT_005': 'Cancellation window has expired.',
  
  // Billing errors
  'BILL_001': 'Invoice not found.',
  'BILL_002': 'Payment processing failed.',
  'BILL_003': 'Insurance information is invalid.',
  'BILL_004': 'Payment amount exceeds balance.',
  
  // Document errors
  'DOC_001': 'Document not found.',
  'DOC_002': 'File type not supported.',
  'DOC_003': 'File size exceeds limit.',
  'DOC_004': 'Document upload failed.',
  
  // ABDM errors
  'ABDM_001': 'Health ID not found.',
  'ABDM_002': 'Consent request failed.',
  'ABDM_003': 'Health records fetch failed.',
  'ABDM_004': 'ABDM service temporarily unavailable.',
  
  // Rate limiting
  'RATE_001': 'Too many requests. Please slow down.',
  'RATE_002': 'Daily API limit exceeded.',
  
  // General errors
  'ERR_001': 'An unexpected error occurred. Please try again.',
  'ERR_002': 'Service temporarily unavailable. Please try again later.',
  'ERR_003': 'Request timeout. Please check your connection.',
  'ERR_004': 'Network error. Please check your internet connection.',
  'ERR_005': 'Data conflict detected. Please refresh and try again.',
};

/**
 * HTTP status code to error message mapping
 */
export const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: 'The request was invalid. Please check your input.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  405: 'This action is not allowed.',
  408: 'Request timed out. Please try again.',
  409: 'A conflict occurred. Please refresh and try again.',
  410: 'This resource is no longer available.',
  413: 'The request is too large.',
  422: 'Unable to process the request. Please check your input.',
  429: 'Too many requests. Please slow down.',
  500: 'An internal server error occurred. Please try again later.',
  502: 'Service temporarily unavailable. Please try again later.',
  503: 'Service temporarily unavailable. Please try again later.',
  504: 'Gateway timeout. Please try again later.',
};

/**
 * Error category titles for display
 */
export const ERROR_CATEGORY_TITLES: Record<ErrorCategory, string> = {
  api: 'Connection Error',
  auth: 'Authentication Error',
  validation: 'Validation Error',
  render: 'Application Error',
  runtime: 'System Error',
  business: 'Business Rule Error',
  timeout: 'Timeout Error',
  unknown: 'Unexpected Error',
};

/**
 * Error severity display configuration
 */
export const ERROR_SEVERITY_CONFIG: Record<ErrorSeverity, { 
  icon: string; 
  color: string;
  title: string;
}> = {
  critical: {
    icon: 'AlertOctagon',
    color: 'text-red-600',
    title: 'Critical Error',
  },
  error: {
    icon: 'AlertCircle',
    color: 'text-red-500',
    title: 'Error',
  },
  warning: {
    icon: 'AlertTriangle',
    color: 'text-amber-500',
    title: 'Warning',
  },
  info: {
    icon: 'Info',
    color: 'text-blue-500',
    title: 'Information',
  },
};

/**
 * Mask PII in a string
 */
export function maskPII(text: string): string {
  let masked = text;
  
  // Mask email addresses
  masked = masked.replace(PII_PATTERNS.email, '[EMAIL_MASKED]');
  
  // Mask phone numbers
  masked = masked.replace(PII_PATTERNS.phone, '[PHONE_MASKED]');
  
  // Mask credit card numbers
  masked = masked.replace(PII_PATTERNS.creditCard, '[CARD_MASKED]');
  
  // Mask SSNs
  masked = masked.replace(PII_PATTERNS.ssn, '[SSN_MASKED]');
  
  // Mask API keys
  masked = masked.replace(PII_PATTERNS.apiKey, '[KEY_MASKED]');
  
  // Mask JWT tokens
  masked = masked.replace(PII_PATTERNS.jwt, '[TOKEN_MASKED]');
  
  // Mask UUIDs (keep last 4 characters for debugging)
  masked = masked.replace(PII_PATTERNS.uuid, (match) => {
    return `[ID_...${match.slice(-4)}]`;
  });
  
  return masked;
}

/**
 * Mask sensitive fields in an object
 */
export function maskSensitiveData(
  data: Record<string, unknown>,
  sensitiveFields: string[] = ['password', 'token', 'secret', 'key', 'ssn', 'email', 'phone']
): Record<string, unknown> {
  const masked: Record<string, unknown> = { ...data };
  
  for (const key of Object.keys(masked)) {
    const lowerKey = key.toLowerCase();
    
    // Check if field should be masked
    if (sensitiveFields.some(field => lowerKey.includes(field))) {
      masked[key] = '[MASKED]';
    } else if (typeof masked[key] === 'string') {
      // Apply PII masking to string values
      masked[key] = maskPII(masked[key] as string);
    } else if (typeof masked[key] === 'object' && masked[key] !== null && !(masked[key] instanceof Date)) {
      // Recursively mask nested objects
      masked[key] = maskSensitiveData(
        masked[key] as Record<string, unknown>,
        sensitiveFields
      );
    }
  }
  
  return masked;
}

/**
 * Get user-friendly error message from backend error code
 */
export function getErrorMessageForCode(code: string): string {
  return ERROR_CODE_MESSAGES[code] || ERROR_CODE_MESSAGES['ERR_001'];
}

/**
 * Get user-friendly error message from HTTP status code
 */
export function getErrorMessageForStatus(status: number): string {
  return HTTP_STATUS_MESSAGES[status] || ERROR_CODE_MESSAGES['ERR_001'];
}

/**
 * Determine error category from error object
 */
export function determineErrorCategory(error: unknown): ErrorCategory {
  if (!error) return 'unknown';
  
  // Check for HTTP status
  if (error && typeof error === 'object') {
    const status = (error as { status?: number }).status;
    if (status !== undefined) {
      if (status === 401 || status === 403) return 'auth';
      if (status === 400 || status === 422) return 'validation';
      if (status >= 500) return 'api';
      if (status === 408) return 'timeout';
      return 'api';
    }
  }
  
  // Check error name/message
  if (error instanceof Error) {
    const name = error.name.toLowerCase();
    const message = error.message.toLowerCase();
    
    if (name.includes('auth') || message.includes('unauthorized') || message.includes('forbidden')) {
      return 'auth';
    }
    if (name.includes('valid') || message.includes('invalid')) {
      return 'validation';
    }
    if (name.includes('timeout') || message.includes('timeout')) {
      return 'timeout';
    }
    if (name.includes('render') || name.includes('component')) {
      return 'render';
    }
    if (name.includes('reference') || name.includes('type') || name.includes('syntax')) {
      return 'runtime';
    }
  }
  
  return 'unknown';
}

/**
 * Determine error severity from error object
 */
export function determineErrorSeverity(error: unknown): ErrorSeverity {
  if (!error) return 'error';
  
  if (error && typeof error === 'object') {
    const status = (error as { status?: number }).status;
    if (status !== undefined) {
      if (status >= 500) return 'error';
      if (status === 401 || status === 403) return 'warning';
      if (status >= 400) return 'warning';
    }
  }
  
  if (error instanceof Error) {
    const name = error.name.toLowerCase();
    if (name.includes('critical') || name.includes('fatal')) {
      return 'critical';
    }
  }
  
  return 'error';
}

/**
 * Check if error is retryable based on category and status
 */
export function isRetryableByCategory(category: ErrorCategory, status?: number): boolean {
  // Auth and validation errors are never retryable
  if (category === 'auth' || category === 'validation') {
    return false;
  }
  
  // Timeout and API errors are retryable
  if (category === 'timeout' || category === 'api') {
    return true;
  }
  
  // Check status code
  if (status) {
    if (status >= 500 || status === 408 || status === 429) {
      return true;
    }
  }
  
  return false;
}

/**
 * Create a standardized AppError from any error type
 */
export function createAppError(
  error: unknown,
  overrides?: Partial<Omit<AppError, 'originalError'>>
): AppError {
  const correlationId = getCorrelationId();
  const category = overrides?.category || determineErrorCategory(error);
  const severity = overrides?.severity || determineErrorSeverity(error);
  const statusCode = error && typeof error === 'object' 
    ? (error as { status?: number }).status 
    : undefined;
  
  // Get message from various sources
  let message = ERROR_CODE_MESSAGES['ERR_001'];
  
  if (overrides?.message) {
    message = overrides.message;
  } else if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code: string }).code;
    message = getErrorMessageForCode(code);
  } else if (statusCode && HTTP_STATUS_MESSAGES[statusCode]) {
    message = HTTP_STATUS_MESSAGES[statusCode];
  } else if (error instanceof Error) {
    message = maskPII(error.message);
  }
  
  // Determine if retryable
  const retryable = overrides?.retryable !== undefined 
    ? overrides.retryable 
    : isRetryableByCategory(category, statusCode);
  
  return {
    code: overrides?.code || 'ERR_UNKNOWN',
    message,
    severity,
    category,
    correlationId,
    timestamp: new Date().toISOString(),
    statusCode,
    originalError: error,
    context: overrides?.context ? maskSensitiveData(overrides.context) : undefined,
    retryable,
    retryCount: overrides?.retryCount || 0,
    circuitBreakerState: overrides?.circuitBreakerState,
  };
}

/**
 * Create AppError from API error response
 */
export function createAppErrorFromApiResponse(
  response: ApiErrorResponse,
  overrides?: Partial<Omit<AppError, 'originalError'>>
): AppError {
  const baseError = {
    status: response.status,
    code: response.code,
    message: response.message,
  };
  
  return createAppError(baseError, {
    ...overrides,
    code: response.code,
    statusCode: response.status,
  });
}

/**
 * Create a safe error log entry (PII-free)
 */
export function createSafeErrorLog(error: AppError): Record<string, unknown> {
  return {
    code: error.code,
    category: error.category,
    severity: error.severity,
    correlationId: error.correlationId,
    timestamp: error.timestamp,
    statusCode: error.statusCode,
    retryable: error.retryable,
    retryCount: error.retryCount,
    circuitBreakerState: error.circuitBreakerState,
    // Only include masked context
    context: error.context ? maskSensitiveData(error.context) : undefined,
  };
}

/**
 * Localization structure for error messages
 * 
 * To add a new language:
 * 1. Create a new translation object
 * 2. Add it to ERROR_TRANSLATIONS
 */
export const ERROR_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: ERROR_CODE_MESSAGES,
  // Add more languages here
  // hi: { ... }, // Hindi
  // ta: { ... }, // Tamil
  // te: { ... }, // Telugu
};

/**
 * Get translated error message
 */
export function getTranslatedErrorMessage(
  code: string,
  locale: string = 'en'
): string {
  const translations = ERROR_TRANSLATIONS[locale] || ERROR_TRANSLATIONS.en;
  return translations[code] || translations['ERR_001'] || ERROR_CODE_MESSAGES['ERR_001'];
}

/**
 * Get error display title based on category and severity
 */
export function getErrorDisplayTitle(category: ErrorCategory, severity: ErrorSeverity): string {
  if (severity === 'critical') {
    return ERROR_SEVERITY_CONFIG.critical.title;
  }
  return ERROR_CATEGORY_TITLES[category] || 'Error';
}

/**
 * Get suggested action for error
 */
export function getSuggestedAction(error: AppError): string {
  switch (error.category) {
    case 'auth':
      if (error.statusCode === 401) {
        return 'Please sign in again to continue.';
      }
      return 'Contact your administrator if you need access.';
      
    case 'validation':
      return 'Please review your input and try again.';
      
    case 'timeout':
      return 'Please check your connection and try again.';
      
    case 'api':
      if (error.retryable) {
        return 'Please try again in a moment.';
      }
      return 'If the problem persists, please contact support.';
      
    case 'render':
      return 'Please refresh the page to continue.';
      
    default:
      if (error.retryable) {
        return 'Please try again.';
      }
      return 'If the problem persists, please contact support.';
  }
}
