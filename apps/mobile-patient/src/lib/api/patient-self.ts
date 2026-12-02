/**
 * Patient-self API wrappers
 *
 * Encore REST fetch wrappers (not tRPC) for patient-facing endpoints.
 * Integrates with secureCache for offline reads.
 */

import { getValidAccessToken } from '../auth/token';
import { buildPhiCacheKey, getCachedData, setCachedData, type PhiCacheScope } from '../../db/secureCache';
import { useAuthStore } from '../../stores/authStore';
import {
  vitalsListSchema,
  labResultsListSchema,
  timelineListSchema,
} from './schemas';
import { parseMobileError, MobileApiError } from './error-parser';
import { queueOfflineError } from '../error/offline-queue';

const API_BASE = (() => {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env && env.length > 0) return env;
  // Expo sets __DEV__ true in development builds
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    return 'http://localhost:4000';
  }
  return 'https://api.khanect.com';
})();

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Vital {
  id: string;
  patient_id: string;
  recorded_at: string;
  temperature_c?: number | null;
  pulse_bpm?: number | null;
  systolic_bp?: number | null;
  diastolic_bp?: number | null;
  oxygen_saturation_pct?: number | null;
  respiratory_rate_bpm?: number | null;
  notes?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface LabResult {
  id: string;
  patient_id: string;
  resulted_at: string;
  test_name: string;
  status: string;
  result_value?: string | null;
  reference_range?: string | null;
  reference_range_min?: number | null;
  reference_range_max?: number | null;
  unit?: string | null;
  interpretation?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TimelineEvent {
  kind: string;
  occurred_at: string;
  title: string;
  subtitle?: string | null;
  entity_id: string;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function getPatientId(): string | null {
  return useAuthStore.getState().patientId;
}

async function patientFetch(path: string): Promise<unknown> {
  const token = await getValidAccessToken();
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const parsedErr = parseMobileError(body);
    await queueOfflineError({
      type: 'api',
      message: parsedErr.code || 'UNKNOWN',
      endpoint: url,
    });
    throw new MobileApiError(parsedErr);
  }

  return res.json();
}

/** Shape shared by the `{ data: T[] }` list schemas in ./schemas. */
interface ListResponseSchema<T> {
  safeParse(raw: unknown): { success: true; data: { data: T[] } } | { success: false; error: unknown };
}

/**
 * Fetch a patient-self list endpoint with a short-lived SecureStore cache.
 * Falls back to cached data when the request fails or the response is invalid.
 * Nothing is cached when the patient id is unknown.
 */
async function fetchPatientListWithCache<T>(
  scope: PhiCacheScope,
  path: string,
  schema: ListResponseSchema<T>,
  label: string,
): Promise<T[]> {
  const key = buildPhiCacheKey(scope, getPatientId());
  const cached = key ? await getCachedData<T[]>(key) : null;

  try {
    const raw = await patientFetch(path);
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      console.error(`${label} validation failed`, parsed.error);
      return cached ?? [];
    }
    const data = parsed.data.data;
    if (key) {
      await setCachedData(key, data);
    }
    return data;
  } catch (err) {
    if (cached) {
      console.warn(`${label}: network error, returning cached data`, err);
      return cached;
    }
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Vitals
// ---------------------------------------------------------------------------

export function getMyVitals(): Promise<Vital[]> {
  return fetchPatientListWithCache<Vital>('vitals', '/mobile/patient/vitals', vitalsListSchema, 'Vitals');
}

// ---------------------------------------------------------------------------
// Lab Results
// ---------------------------------------------------------------------------

export function getMyLabResults(): Promise<LabResult[]> {
  return fetchPatientListWithCache<LabResult>('labs', '/mobile/patient/labs', labResultsListSchema, 'Lab results');
}

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

export function getMyTimeline(): Promise<TimelineEvent[]> {
  return fetchPatientListWithCache<TimelineEvent>('timeline', '/mobile/patient/timeline', timelineListSchema, 'Timeline');
}
