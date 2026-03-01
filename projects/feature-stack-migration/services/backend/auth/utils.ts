/**
 * Auth Utilities - Phase 11 Implementation
 * Helper functions for auth middleware
 */

/**
 * Generate a correlation ID for request tracing
 */
export function generateCorrelationId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `${timestamp}-${random}`;
}

/**
 * Mask sensitive data for logging
 */
export function maskSensitiveData(data: string): string {
  if (!data || data.length < 8) {
    return "***";
  }
  return `${data.substring(0, 4)}...${data.substring(data.length - 4)}`;
}

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

/**
 * Check if a date is within the clock skew tolerance
 */
export function isWithinClockSkew(
  date: Date,
  toleranceSeconds: number = 300
): boolean {
  const now = Date.now();
  const target = date.getTime();
  const diff = Math.abs(now - target);
  return diff <= toleranceSeconds * 1000;
}
