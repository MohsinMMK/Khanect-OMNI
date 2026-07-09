/**
 * Patient-self API wrappers
 *
 * Encore REST fetch wrappers (not tRPC) for patient-facing endpoints.
 * Integrates with secureCache for offline reads.
 */

import { getValidAccessToken } from '../auth/token';
import { getCachedData, setCachedData } from '../../db/secureCache';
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

function cacheKey(scope: string): string {
  const patientId = getPatientId();
  if (!patientId) return `${scope}:anonymous`;
  return `${scope}:${patientId}`;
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

// ---------------------------------------------------------------------------
// Vitals
// ---------------------------------------------------------------------------

export async function getMyVitals(): Promise<Vital[]> {
  const key = cacheKey('vitals');
  const cached = await getCachedData<Vital[]>(key);

  try {
    const raw = await patientFetch('/mobile/patient/vitals');
    const parsed = vitalsListSchema.safeParse(raw);
    if (!parsed.success) {
      console.error('Vitals validation failed', parsed.error);
      return cached ?? [];
    }
    const data = parsed.data.data;
    await setCachedData(key, data);
    return data;
  } catch (err) {
    if (cached) {
      console.warn('getMyVitals: network error, returning cached data', err);
      return cached;
    }
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Lab Results
// ---------------------------------------------------------------------------

export async function getMyLabResults(): Promise<LabResult[]> {
  const key = cacheKey('labs');
  const cached = await getCachedData<LabResult[]>(key);

  try {
    const raw = await patientFetch('/mobile/patient/labs');
    const parsed = labResultsListSchema.safeParse(raw);
    if (!parsed.success) {
      console.error('Lab results validation failed', parsed.error);
      return cached ?? [];
    }
    const data = parsed.data.data;
    await setCachedData(key, data);
    return data;
  } catch (err) {
    if (cached) {
      console.warn('getMyLabResults: network error, returning cached data', err);
      return cached;
    }
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

export async function getMyTimeline(): Promise<TimelineEvent[]> {
  const key = cacheKey('timeline');
  const cached = await getCachedData<TimelineEvent[]>(key);

  try {
    const raw = await patientFetch('/mobile/patient/timeline');
    const parsed = timelineListSchema.safeParse(raw);
    if (!parsed.success) {
      console.error('Timeline validation failed', parsed.error);
      return cached ?? [];
    }
    const data = parsed.data.data;
    await setCachedData(key, data);
    return data;
  } catch (err) {
    if (cached) {
      console.warn('getMyTimeline: network error, returning cached data', err);
      return cached;
    }
    throw err;
  }
}
