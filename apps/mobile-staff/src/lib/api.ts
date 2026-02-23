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

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'API request failed');
  }

  return data;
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
