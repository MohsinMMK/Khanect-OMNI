export interface ScheduleApiErrorPayload {
  code?: string
  message?: string
  details?: Record<string, unknown>
}

export class ScheduleApiError extends Error {
  status: number
  code: string
  details?: Record<string, unknown>

  constructor({
    status,
    code,
    message,
    details,
  }: {
    status: number
    code: string
    message: string
    details?: Record<string, unknown>
  }) {
    super(message)
    this.name = 'ScheduleApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

interface ScheduleApiResponse<T> {
  data: T
}

export interface CreateScheduleAppointmentPayload {
  patient_id: string
  provider_id: string
  scheduled_at: string
  duration_minutes: number
  status?: 'scheduled' | 'confirmed'
  reason?: string
  notes?: string
}

export interface UpdateScheduleAppointmentPayload {
  scheduled_at?: string
  duration_minutes?: number
  status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  reason?: string
  notes?: string
}

function toScheduleApiError(
  status: number,
  payload: unknown
): ScheduleApiError {
  const defaultMessage = 'Schedule request failed'

  if (typeof payload === 'object' && payload !== null) {
    const maybeError = (payload as { error?: ScheduleApiErrorPayload }).error
    const message = maybeError?.message ?? defaultMessage
    return new ScheduleApiError({
      status,
      code: maybeError?.code ?? 'SCHEDULE_API_ERROR',
      message,
      details: maybeError?.details,
    })
  }

  return new ScheduleApiError({
    status,
    code: 'SCHEDULE_API_ERROR',
    message: defaultMessage,
  })
}

async function scheduleRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw toScheduleApiError(response.status, payload)
  }

  return payload as T
}

export async function createScheduleAppointment(
  payload: CreateScheduleAppointmentPayload
) {
  return scheduleRequest<ScheduleApiResponse<unknown>>('/api/v1/schedule/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateScheduleAppointment(
  appointmentId: string,
  payload: UpdateScheduleAppointmentPayload
) {
  return scheduleRequest<ScheduleApiResponse<unknown>>(
    `/api/v1/schedule/events/${appointmentId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  )
}
