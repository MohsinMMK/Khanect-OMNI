/**
 * API Functions
 * 
 * Aligned with Auth Gateway for Phase 11.
 * Uses authenticated client for all API calls with automatic token injection,
 * refresh handling, and 401 logout management.
 */

import { api, TokenError } from './api/client';

// Export types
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

/**
 * Check if an error is an authentication error
 */
export function isAuthError(error: unknown): boolean {
  return error instanceof TokenError && 
    (error.code === 'TOKEN_EXPIRED' || 
     error.code === 'UNAUTHORIZED' || 
     error.code === 'REFRESH_FAILED');
}

// API Response wrapper types
interface TasksResponse {
  data: Task[];
  total: number;
}

interface TaskResponse {
  data: Task;
}

interface PatientDetailResponse {
  data: PatientDetail;
}

interface PatientsResponse {
  data: Patient[];
  total: number;
}

interface WardsResponse {
  data: WardSummary[];
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
}

interface ScanResultResponse {
  data: ScanResult;
}

interface AlertsResponse {
  data: Alert[];
  total: number;
}

interface ScheduleEventsResponse {
  data: ScheduleEvent[];
  total: number;
}

/**
 * Fetch tasks with filters
 */
export async function fetchTasks(params?: { status?: string; priority?: string }): Promise<{ tasks: Task[]; total: number }> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.priority) searchParams.set('priority', params.priority);
  
  const query = searchParams.toString();
  const result = await api.get<TasksResponse>(`/tasks${query ? `?${query}` : ''}`);
  return { tasks: result.data.data, total: result.data.total };
}

/**
 * Update task status
 */
export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const result = await api.patch<TaskResponse>(`/tasks/${taskId}`, { status });
  return result.data.data;
}

/**
 * Fetch patient details
 */
export async function fetchPatient(patientId: string): Promise<PatientDetail> {
  const result = await api.get<PatientDetailResponse>(`/patients/${patientId}`);
  return result.data.data;
}

/**
 * Fetch patients list
 */
export async function fetchPatients(params?: { ward_id?: string }): Promise<{ patients: Patient[]; total: number }> {
  const searchParams = new URLSearchParams();
  if (params?.ward_id) searchParams.set('ward_id', params.ward_id);
  
  const query = searchParams.toString();
  const result = await api.get<PatientsResponse>(`/patients${query ? `?${query}` : ''}`);
  return { patients: result.data.data, total: result.data.total };
}

/**
 * Fetch wards with bed occupancy
 */
export async function fetchWards(): Promise<{
  wards: WardSummary[];
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
}> {
  const result = await api.get<WardsResponse>('/wards');
  return {
    wards: result.data.data,
    totalBeds: result.data.totalBeds,
    occupiedBeds: result.data.occupiedBeds,
    availableBeds: result.data.availableBeds,
  };
}

/**
 * Scan barcode and get patient info
 */
export async function scanBarcode(barcodeData: string): Promise<ScanResult> {
  const result = await api.post<ScanResultResponse>('/scan', { barcode: barcodeData });
  return result.data.data;
}

/**
 * Fetch alerts
 */
export async function fetchAlerts(): Promise<{ alerts: Alert[]; total: number }> {
  const result = await api.get<AlertsResponse>('/alerts');
  return { alerts: result.data.data, total: result.data.total };
}

/**
 * Fetch schedule events
 */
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
  const result = await api.get<ScheduleEventsResponse>(`/schedule/events${query ? `?${query}` : ''}`);
  return { events: result.data.data ?? [], total: result.data.total ?? 0 };
}

// Re-export TokenError and other utilities
export { TokenError } from './api/client';
