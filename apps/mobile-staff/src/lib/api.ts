import { supabase } from './supabase';
import { useAuthStore } from '../stores/authStore';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1/mobile';

export interface Task {
  id: string;
  tenant_id: string;
  assigned_to: string;
  created_by: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  due_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  phone?: string;
  email?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  blood_group?: string;
  allergies?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientDetail extends Patient {
  appointments: Array<{
    id: string;
    scheduled_at: string;
    status: string;
    reason?: string;
    notes?: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    due_at?: string;
  }>;
  currentBed?: {
    id: string;
    bed_number: string;
    ward_id: string;
    status: string;
  } | null;
}

export interface WardSummary {
  id: string;
  name: string;
  beds: Array<{
    id: string;
    bed_number: string;
    status: string;
    ward_id: string;
    patient_id?: string;
  }>;
  occupied: number;
  available: number;
}

export interface ScanResult {
  patient: Patient;
  currentBed?: {
    id: string;
    bed_number: string;
    ward_id: string;
  } | null;
}

export interface Alert {
  id: string;
  type: string;
  severity: string;
  title: string;
  description: string;
  createdAt: string;
  entityId: string;
  entityType: string;
}

export type ScheduleEventKind = 'appointment' | 'task';

export interface ScheduleEvent {
  id: string;
  kind: ScheduleEventKind;
  starts_at: string;
  ends_at: string;
  status: string;
  title: string;
  notes?: string;
  patient_id?: string;
  provider_id?: string;
  assignee_id?: string;
}

async function getAccessToken(): Promise<string> {
  const storeSession = useAuthStore.getState().session;
  if (storeSession?.access_token) {
    return storeSession.access_token;
  }

  const { data } = await supabase.auth.getSession();
  if (!data.session?.access_token) {
    throw new Error('Authentication required');
  }

  useAuthStore.getState().setSession(data.session);
  return data.session.access_token;
}

function buildHeaders(accessToken: string, options?: RequestInit): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
    ...options?.headers,
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error((data as any).error?.message || 'API request failed');
  }

  return data as T;
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const token = await getAccessToken();
  let response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: buildHeaders(token, options),
  });

  if (response.status === 401) {
    const refreshed = await useAuthStore.getState().refreshSession();
    if (refreshed?.access_token) {
      response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: buildHeaders(refreshed.access_token, options),
      });
    } else {
      useAuthStore.getState().signOut().catch(() => {});
    }
  }

  return parseResponse<T>(response);
}

export async function fetchTasks(params?: { status?: string; priority?: string }): Promise<{ tasks: Task[]; total: number }> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.priority) searchParams.set('priority', params.priority);
  
  const query = searchParams.toString();
  const result = await fetchApi<{ data: Task[]; total: number }>(`/tasks${query ? `?${query}` : ''}`);
  return { tasks: result.data, total: result.total };
}

export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const result = await fetchApi<{ data: Task }>(`/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return result.data;
}

export async function fetchPatient(patientId: string): Promise<PatientDetail> {
  const result = await fetchApi<{ data: PatientDetail }>(`/patients/${patientId}`);
  return result.data;
}

export async function fetchPatients(params?: { ward_id?: string }): Promise<{ patients: Patient[]; total: number }> {
  const searchParams = new URLSearchParams();
  if (params?.ward_id) searchParams.set('ward_id', params.ward_id);
  
  const query = searchParams.toString();
  const result = await fetchApi<{ data: Patient[]; total: number }>(`/patients${query ? `?${query}` : ''}`);
  return { patients: result.data, total: result.total };
}

export async function fetchWards(): Promise<{
  wards: WardSummary[];
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
}> {
  return fetchApi<{
    data: WardSummary[];
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
  }>('/wards').then(result => ({
    wards: result.data,
    totalBeds: result.totalBeds,
    occupiedBeds: result.occupiedBeds,
    availableBeds: result.availableBeds,
  }));
}

export async function scanBarcode(barcodeData: string): Promise<ScanResult> {
  const result = await fetchApi<{ data: ScanResult }>('/scan', {
    method: 'POST',
    body: JSON.stringify({ barcode: barcodeData }),
  });
  return result.data;
}

export async function fetchAlerts(): Promise<{ alerts: Alert[]; total: number }> {
  const result = await fetchApi<{ data: Alert[]; total: number }>('/alerts');
  return { alerts: result.data, total: result.total };
}

export async function fetchScheduleEvents(params?: {
  from?: string;
  to?: string;
  provider_id?: string;
  include_tasks?: boolean;
}): Promise<{ events: ScheduleEvent[]; total: number }> {
  const searchParams = new URLSearchParams();
  if (params?.from) searchParams.set('from', params.from);
  if (params?.to) searchParams.set('to', params.to);
  if (params?.provider_id) searchParams.set('provider_id', params.provider_id);
  if (params?.include_tasks !== undefined) {
    searchParams.set('include_tasks', String(params.include_tasks));
  }

  const query = searchParams.toString();
  const result = await fetchApi<{ data: ScheduleEvent[]; total: number }>(
    `/schedule/events${query ? `?${query}` : ''}`
  );
  return { events: result.data ?? [], total: result.total ?? 0 };
}
