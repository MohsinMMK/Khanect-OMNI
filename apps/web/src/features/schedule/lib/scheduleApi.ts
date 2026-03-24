import { getWebTrpcClient } from '@/lib/trpc/client'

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

export function toScheduleApiError(error: unknown): ScheduleApiError {
  if (error instanceof ScheduleApiError) {
    return error
  }

  const defaultMessage = error instanceof Error ? error.message : 'Schedule request failed'
  const raw = error as {
    data?: { httpStatus?: number; code?: string }
    shape?: { data?: { httpStatus?: number; code?: string } }
    message?: string
  }
  const status = raw?.data?.httpStatus ?? raw?.shape?.data?.httpStatus ?? 500
  const trpcCode = raw?.data?.code ?? raw?.shape?.data?.code ?? 'INTERNAL_SERVER_ERROR'

  return new ScheduleApiError({
    status,
    code: status === 409 ? 'APPOINTMENT_CONFLICT' : trpcCode,
    message: raw?.message ?? defaultMessage,
  })
}

export async function createScheduleAppointment(
  payload: CreateScheduleAppointmentPayload
) {
  try {
    const trpc = getWebTrpcClient()
    return await trpc.schedule.events.create.mutate(payload)
  } catch (error) {
    throw toScheduleApiError(error)
  }
}

export async function updateScheduleAppointment(
  appointmentId: string,
  payload: UpdateScheduleAppointmentPayload
) {
  try {
    const trpc = getWebTrpcClient()
    return await trpc.schedule.events.update.mutate({
      id: appointmentId,
      ...payload,
    })
  } catch (error) {
    throw toScheduleApiError(error)
  }
}
