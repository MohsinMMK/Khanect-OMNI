/**
 * App constants shared across all platforms
 */

/**
 * User roles
 */
export const USER_ROLES = {
  ADMIN: 'admin' as const,
  PROVIDER: 'provider' as const,
  STAFF: 'staff' as const,
  PATIENT: 'patient' as const,
};

/**
 * Appointment statuses
 */
export const APPOINTMENT_STATUSES = {
  SCHEDULED: 'scheduled' as const,
  CONFIRMED: 'confirmed' as const,
  COMPLETED: 'completed' as const,
  CANCELLED: 'cancelled' as const,
  NO_SHOW: 'no_show' as const,
};

/**
 * Task priorities
 */
export const TASK_PRIORITIES = {
  LOW: 'low' as const,
  MEDIUM: 'medium' as const,
  HIGH: 'high' as const,
  URGENT: 'urgent' as const,
};

/**
 * Task statuses
 */
export const TASK_STATUSES = {
  PENDING: 'pending' as const,
  IN_PROGRESS: 'in_progress' as const,
  COMPLETED: 'completed' as const,
  CANCELLED: 'cancelled' as const,
};

/**
 * Bed statuses
 */
export const BED_STATUSES = {
  AVAILABLE: 'available' as const,
  OCCUPIED: 'occupied' as const,
  MAINTENANCE: 'maintenance' as const,
  RESERVED: 'reserved' as const,
};

/**
 * Pagination defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

/**
 * Date/Time formats
 */
export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  DISPLAY_WITH_TIME: 'MMM d, yyyy h:mm a',
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
  DATE_ONLY: 'yyyy-MM-dd',
};

/**
 * Storage keys
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'khanect_auth_token',
  REFRESH_TOKEN: 'khanect_refresh_token',
  USER_DATA: 'khanect_user_data',
  TENANT_DATA: 'khanect_tenant_data',
  THEME: 'khanect_theme',
  LANGUAGE: 'khanect_language',
};

/**
 * API endpoints
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    LOGOUT: '/api/v1/auth/logout',
    REFRESH: '/api/v1/auth/refresh',
    REGISTER: '/api/v1/auth/register',
    ME: '/api/v1/auth/me',
  },
  PATIENTS: {
    LIST: '/api/v1/patients',
    DETAIL: (id: string) => `/api/v1/patients/${id}`,
    APPOINTMENTS: (id: string) => `/api/v1/patients/${id}/appointments`,
  },
  APPOINTMENTS: {
    LIST: '/api/v1/appointments',
    DETAIL: (id: string) => `/api/v1/appointments/${id}`,
  },
  TASKS: {
    LIST: '/api/v1/tasks',
    DETAIL: (id: string) => `/api/v1/tasks/${id}`,
  },
};

/**
 * Error codes
 */
export const ERROR_CODES = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  TENANT_MISMATCH: 'TENANT_MISMATCH',
};
