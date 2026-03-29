/**
 * Shared route constants for patient and staff mobile apps.
 *
 * These are Expo Router file-based route segments, NOT full URLs.
 * Use `getPatientRoute()` / `getStaffRoute()` to build navigable paths.
 */

// ---------------------------------------------------------------------------
// Patient Routes
// ---------------------------------------------------------------------------

export const PATIENT_ROUTES = {
  /** Home tab (default) */
  HOME: 'index',
  /** Appointments list */
  APPOINTMENTS: 'appointments',
  /** Single appointment detail */
  APPOINTMENT_DETAIL: 'appointments/[id]',
  /** Health records list */
  RECORDS: 'records',
  /** Single record detail */
  RECORD_DETAIL: 'records/[id]',
  /** Care hub (messages, voice, AI, emergency) */
  CARE: 'care',
  /** User profile */
  PROFILE: 'profile',
} as const;

/** Union of all patient route segment strings */
export type PatientRouteName =
  (typeof PATIENT_ROUTES)[keyof typeof PATIENT_ROUTES];

// ---------------------------------------------------------------------------
// Staff Routes
// ---------------------------------------------------------------------------

export const STAFF_ROUTES = {
  /** Rounds tab (default) */
  ROUNDS: 'index',
  /** Tasks list */
  TASKS: 'tasks',
  /** Single task detail */
  TASK_DETAIL: 'tasks/[id]',
  /** Schedule */
  SCHEDULE: 'schedule',
  /** Alerts */
  ALERTS: 'alerts',
  /** Staff profile */
  PROFILE: 'profile',
  /** Patient detail (from rounds or search) */
  PATIENT_DETAIL: 'patients/[id]',
} as const;

/** Union of all staff route segment strings */
export type StaffRouteName =
  (typeof STAFF_ROUTES)[keyof typeof STAFF_ROUTES];

// ---------------------------------------------------------------------------
// Route Sets (for validation lookups)
// ---------------------------------------------------------------------------

const PATIENT_ROUTE_SET: ReadonlySet<string> = new Set(
  Object.values(PATIENT_ROUTES)
);

const STAFF_ROUTE_SET: ReadonlySet<string> = new Set(
  Object.values(STAFF_ROUTES)
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Route parameters — simple `[key]` placeholders to concrete values. */
export type RouteParams = Record<string, string>;

/**
 * Build a navigable path from a patient route segment and optional params.
 *
 * @example
 * getPatientRoute('appointments')            // '/appointments'
 * getPatientRoute('appointments/[id]', { id: 'abc' }) // '/appointments/abc'
 * getPatientRoute('index')                   // '/'
 */
export function getPatientRoute(
  route: PatientRouteName,
  params?: RouteParams
): string {
  return buildPath(route, params);
}

/**
 * Build a navigable path from a staff route segment and optional params.
 *
 * @example
 * getStaffRoute('tasks')                     // '/tasks'
 * getStaffRoute('patients/[id]', { id: 'x' }) // '/patients/x'
 * getStaffRoute('index')                     // '/'
 */
export function getStaffRoute(
  route: StaffRouteName,
  params?: RouteParams
): string {
  return buildPath(route, params);
}

/**
 * Check whether a string is a known patient route segment.
 */
export function isValidPatientRoute(route: string): route is PatientRouteName {
  return PATIENT_ROUTE_SET.has(route);
}

/**
 * Check whether a string is a known staff route segment.
 */
export function isValidStaffRoute(route: string): route is StaffRouteName {
  return STAFF_ROUTE_SET.has(route);
}

// ---------------------------------------------------------------------------
// Internal
// ---------------------------------------------------------------------------

function buildPath(route: string, params?: RouteParams): string {
  if (route === 'index') return '/';

  let path = `/${route}`;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      path = path.replace(`[${key}]`, value);
    }
  }
  return path;
}
