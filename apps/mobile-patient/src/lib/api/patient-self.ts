/**
 * Patient-self API wrappers
 *
 * Encore REST fetch wrappers (not tRPC) for patient-facing endpoints.
 * Integrates with secureCache for offline reads.
 */

import { getValidAccessToken } from '../auth/token';
import { getCachedData, setCachedData } from '../../db/secureCache';
import { useAuthStore } from '../../stores/authStore';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || '';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Vital {
  id: string;
  patient_id: string;
  recorded_at: string;
  temperature_c?: number;
  pulse_bpm?: number;
  systolic_bp?: number;
  diastolic_bp?: number;
  oxygen_saturation_pct?: number;
  respiratory_rate_bpm?: number;
  notes?: string;
}

export interface LabResult {
  id: string;
  test_name: string;
  result_value: string;
  reference_range?: string;
  reference_range_min?: number;
  reference_range_max?: number;
  unit?: string;
  interpretation?: string;
  resulted_at: string;
}

export interface TimelineEvent {
  kind: 'appointment' | 'vital' | 'lab';
  entity_id: string;
  occurred_at: string;
  title: string;
  subtitle: string;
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

async function patientFetch<T>(path: string): Promise<T> {
  const token = await getValidAccessToken();
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => 'Unknown error');
    throw new Error(`Patient API error ${res.status}: ${body}`);
  }

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Vitals
// ---------------------------------------------------------------------------

export async function getMyVitals(): Promise<Vital[]> {
  const key = cacheKey('vitals');
  const cached = await getCachedData<Vital[]>(key);

  try {
    const res = await patientFetch<{ data: Vital[] }>('/mobile/patients/me/vitals');
    const data = res.data ?? [];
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
    const res = await patientFetch<{ data: LabResult[] }>('/mobile/patients/me/labs');
    const data = res.data ?? [];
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
    const res = await patientFetch<{ data: TimelineEvent[] }>('/mobile/patients/me/timeline');
    const data = res.data ?? [];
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
