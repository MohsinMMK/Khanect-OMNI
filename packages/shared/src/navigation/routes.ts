/**
 * Shared route constants for patient and staff mobile apps.
 *
 * These are Expo Router file-based route segments, NOT full URLs.
 * Use `getPatientRoute()` / `getStaffRoute()` to build navigable paths.
 *
 * Every entry MUST correspond to a real screen file in the app — these maps are
 * also the deep-link allowlist (see `deep-link.ts`), so a stale entry becomes a
 * deep link into a non-existent screen.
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
  /** Patients list tab */
  PATIENTS: 'patients',
  /** Tasks list */
  TASKS: 'tasks',
  /** Schedule */
  SCHEDULE: 'schedule',
  /** Alerts */
  ALERTS: 'alerts',
  /** Staff profile */
  PROFILE: 'profile',
  /** Patient detail (from rounds, alerts or scan) — file `app/patient/[id]/index.tsx` */
  PATIENT_DETAIL: 'patient/[id]',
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
 * getStaffRoute('patient/[id]', { id: 'x' })  // '/patient/x'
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
      path = path.replace(`[${key}]`, encodeURIComponent(value));
    }
  }

  // An unresolved `[param]` would navigate to a literal, non-existent path.
  const unresolved = path.match(/\[([^\]]+)\]/);
  if (unresolved) {
    throw new Error(`Missing route param "${unresolved[1]}" for route "${route}"`);
  }

  return path;
}
