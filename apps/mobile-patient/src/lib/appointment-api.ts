import { buildAuthHeaders } from './auth/token'

const API_BASE = (() => {
  const env = process.env.EXPO_PUBLIC_API_URL
  if (env && env.length > 0) return env
  return 'http://localhost:3000'
})()

export class AppointmentApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number
  ) {
    super(message)
    this.name = 'AppointmentApiError'
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = res.statusText
    let code = 'UNKNOWN'
    try {
      const body = await res.json()
      if (body.message) message = body.message
      if (body.code) code = body.code
    } catch {
      // ignore parse failure
    }
    throw new AppointmentApiError(message, code, res.status)
  }
  return res.json() as Promise<T>
}

async function getHeaders(): Promise<Record<string, string>> {
  const auth = await buildAuthHeaders()
  return {
    'Content-Type': 'application/json',
    ...auth,
  }
}

export interface Appointment {
  id: string
  tenant_id: string
  patient_id: string
  provider_id: string
  scheduled_at: string
  duration_minutes: number
  ends_at: string
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  reason?: string | null
  notes?: string | null
  is_recurring: boolean
  series_id?: string | null
  checked_in_at?: string | null
  department_id?: string | null
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
}

export interface AppointmentListResponse {
  data: Appointment[]
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface TimeSlot {
  start_time: string
  end_time: string
  is_available: boolean
  reason?: string
}

export interface AvailabilityResponse {
  provider_id: string
  date: string
  slots: TimeSlot[]
  working_hours?: {
    start: string
    end: string
  }
}

export interface ListCriteria {
  patientId?: string
  providerId?: string
  status?: string[]
  from?: string
  to?: string
  page?: number
  limit?: number
}

export async function listAppointments(
  criteria: ListCriteria = {}
): Promise<AppointmentListResponse> {
  const params = new URLSearchParams()
  if (criteria.patientId) params.set('patient_id', criteria.patientId)
  if (criteria.providerId) params.set('provider_id', criteria.providerId)
  if (criteria.status?.length) criteria.status.forEach(s => params.append('status', s))
  if (criteria.from) params.set('from', criteria.from)
  if (criteria.to) params.set('to', criteria.to)
  if (criteria.page != null) params.set('page', String(criteria.page))
  if (criteria.limit != null) params.set('limit', String(criteria.limit))

  const query = params.toString()
  const url = `${API_BASE}/appointments${query ? `?${query}` : ''}`

  const res = await fetch(url, {
    method: 'GET',
    headers: await getHeaders(),
  })

  return handleResponse<AppointmentListResponse>(res)
}

export async function getAppointment(id: string): Promise<Appointment> {
  const res = await fetch(`${API_BASE}/appointments/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: await getHeaders(),
  })

  return handleResponse<Appointment>(res)
}

export async function createAppointment(input: {
  patientId: string
  providerId: string
  scheduledAt: string
  durationMinutes: number
  reason?: string
  notes?: string
}): Promise<Appointment> {
  const body = {
    patient_id: input.patientId,
    provider_id: input.providerId,
    scheduled_at: input.scheduledAt,
    duration_minutes: input.durationMinutes,
    reason: input.reason,
    notes: input.notes,
  }

  const res = await fetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify(body),
  })

  return handleResponse<Appointment>(res)
}

export async function cancelAppointment(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/appointments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: await getHeaders(),
  })

  if (!res.ok) {
    let message = res.statusText
    let code = 'UNKNOWN'
    try {
      const body = await res.json()
      if (body.message) message = body.message
      if (body.code) code = body.code
    } catch {
      // ignore
    }
    throw new AppointmentApiError(message, code, res.status)
  }
}

export async function rescheduleAppointment(
  id: string,
  updates: {
    scheduledAt?: string
    providerId?: string
    durationMinutes?: number
    reason?: string
    notes?: string
  }
): Promise<Appointment> {
  const body: Record<string, unknown> = {}
  if (updates.scheduledAt !== undefined) body.scheduled_at = updates.scheduledAt
  if (updates.providerId !== undefined) body.provider_id = updates.providerId
  if (updates.durationMinutes !== undefined) body.duration_minutes = updates.durationMinutes
  if (updates.reason !== undefined) body.reason = updates.reason
  if (updates.notes !== undefined) body.notes = updates.notes

  const res = await fetch(`${API_BASE}/appointments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: await getHeaders(),
    body: JSON.stringify(body),
  })

  return handleResponse<Appointment>(res)
}

export async function checkInAppointment(id: string): Promise<Appointment> {
  const res = await fetch(`${API_BASE}/appointments/${encodeURIComponent(id)}/check-in`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({}),
  })

  return handleResponse<Appointment>(res)
}

export async function getProviderSlots(
  providerId: string,
  date: string
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams()
  params.set('id', providerId)
  params.set('date', date)

  const res = await fetch(
    `${API_BASE}/availability/providers?${params.toString()}`,
    {
      method: 'GET',
      headers: await getHeaders(),
    }
  )

  return handleResponse<AvailabilityResponse>(res)
}
