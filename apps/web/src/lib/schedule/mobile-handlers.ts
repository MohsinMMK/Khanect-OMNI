import type { AppointmentStatus, UserRole } from '@khanect/shared'
import { NextRequest, NextResponse } from 'next/server'
import { requireTenantAccess } from '@/lib/auth/require-tenant-access'
import { mapAppointmentRowToScheduleContract } from './mapper'
import {
  createScheduleAppointment,
  listScheduleAppointments,
  parseCreateScheduleAppointment,
  parseScheduleQuery,
  parseUpdateScheduleAppointment,
  updateScheduleAppointment,
} from './service'

const MOBILE_ALLOWED_ROLES = [
  'staff',
  'provider',
  'admin',
  'patient',
] as const satisfies readonly UserRole[]

async function assertAppointmentAccess(
  request: NextRequest,
  appointmentId: string
) {
  const access = await requireTenantAccess(MOBILE_ALLOWED_ROLES)
  if (access.error) {
    return { access: null, response: NextResponse.json(access.error.body, { status: access.error.status }) }
  }

  const { data: appointmentRow, error: appointmentError } = await access.context.supabase
    .from('appointments')
    .select('id, patient_id, provider_id')
    .eq('id', appointmentId)
    .eq('tenant_id', access.context.tenantId)
    .single()

  if (appointmentError || !appointmentRow) {
    return {
      access: null,
      response: NextResponse.json(
        { error: { code: 'APPOINTMENT_NOT_FOUND', message: 'Appointment not found' } },
        { status: 404 }
      ),
    }
  }

  if (access.context.role === 'patient') {
    if (!access.context.patientId || appointmentRow.patient_id !== access.context.patientId) {
      return {
        access: null,
        response: NextResponse.json(
          { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
          { status: 403 }
        ),
      }
    }
  }

  if (
    access.context.role === 'provider' &&
    appointmentRow.provider_id !== access.context.userId
  ) {
    return {
      access: null,
      response: NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
        { status: 403 }
      ),
    }
  }

  return { access: access.context, response: null }
}

export async function handleMobileScheduleGet(request: NextRequest) {
  try {
    const access = await requireTenantAccess(MOBILE_ALLOWED_ROLES)
    if (access.error) {
      return NextResponse.json(access.error.body, { status: access.error.status })
    }

    const parsedQuery = parseScheduleQuery(request.nextUrl.searchParams)
    if (!parsedQuery.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: parsedQuery.error,
          },
        },
        { status: 400 }
      )
    }

    const effectiveQuery = { ...parsedQuery.data }
    if (access.context.role === 'patient') {
      if (!access.context.patientId) {
        return NextResponse.json(
          {
            error: {
              code: 'PATIENT_LINK_REQUIRED',
              message: 'Patient account is not linked to a patient profile',
            },
          },
          { status: 403 }
        )
      }
      effectiveQuery.patient_id = access.context.patientId
      delete effectiveQuery.provider_id
    } else if (access.context.role === 'provider' && !effectiveQuery.provider_id) {
      effectiveQuery.provider_id = access.context.userId
    }

    const scheduleResult = await listScheduleAppointments(access.context, effectiveQuery)
    if (scheduleResult.error) {
      return NextResponse.json(
        {
          error: {
            code: scheduleResult.error.code,
            message: scheduleResult.error.message,
            details: scheduleResult.error.details,
          },
        },
        { status: scheduleResult.error.status }
      )
    }

    return NextResponse.json(scheduleResult.data)
  } catch {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } },
      { status: 500 }
    )
  }
}

export async function handleMobileSchedulePost(request: NextRequest) {
  try {
    const access = await requireTenantAccess(MOBILE_ALLOWED_ROLES)
    if (access.error) {
      return NextResponse.json(access.error.body, { status: access.error.status })
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' } },
        { status: 400 }
      )
    }

    const bodyObject = typeof body === 'object' && body !== null ? body as Record<string, unknown> : {}
    const normalizedBody: unknown =
      access.context.role === 'patient'
        ? {
            ...bodyObject,
            patient_id: access.context.patientId,
          }
        : access.context.role === 'provider'
          ? {
              ...bodyObject,
              provider_id: bodyObject.provider_id ?? access.context.userId,
            }
          : bodyObject

    if (access.context.role === 'patient' && !access.context.patientId) {
      return NextResponse.json(
        {
          error: {
            code: 'PATIENT_LINK_REQUIRED',
            message: 'Patient account is not linked to a patient profile',
          },
        },
        { status: 403 }
      )
    }

    const parsedBody = parseCreateScheduleAppointment(normalizedBody)
    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: parsedBody.error,
          },
        },
        { status: 400 }
      )
    }

    const createResult = await createScheduleAppointment(access.context, parsedBody.data)

    if (createResult.kind === 'error') {
      return NextResponse.json(
        {
          error: {
            code: createResult.error.code,
            message: createResult.error.message,
            details: createResult.error.details,
          },
        },
        { status: createResult.error.status }
      )
    }

    if (createResult.kind === 'conflict') {
      return NextResponse.json(
        {
          error: {
            code: 'APPOINTMENT_CONFLICT',
            message: 'Requested slot overlaps an existing appointment',
            details: createResult.conflict,
          },
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { data: mapAppointmentRowToScheduleContract(createResult.appointment) },
      { status: 201 }
    )
  } catch {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } },
      { status: 500 }
    )
  }
}

export async function handleMobileSchedulePatch(
  request: NextRequest,
  appointmentId: string
) {
  const accessCheck = await assertAppointmentAccess(request, appointmentId)
  if (accessCheck.response) {
    return accessCheck.response
  }

  try {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' } },
        { status: 400 }
      )
    }

    const parsedBody = parseUpdateScheduleAppointment(body)
    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: parsedBody.error,
          },
        },
        { status: 400 }
      )
    }

    if (
      accessCheck.access.role === 'patient' &&
      parsedBody.data.status &&
      parsedBody.data.status !== 'cancelled'
    ) {
      return NextResponse.json(
        {
          error: {
            code: 'FORBIDDEN',
            message: 'Patients can only cancel appointments',
          },
        },
        { status: 403 }
      )
    }

    const updateResult = await updateScheduleAppointment(
      accessCheck.access,
      appointmentId,
      parsedBody.data
    )

    if (updateResult.error) {
      return NextResponse.json(
        {
          error: {
            code: updateResult.error.code,
            message: updateResult.error.message,
            details: updateResult.error.details,
          },
        },
        { status: updateResult.error.status }
      )
    }

    return NextResponse.json({ data: mapAppointmentRowToScheduleContract(updateResult.data) })
  } catch {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } },
      { status: 500 }
    )
  }
}

export async function handleMobileScheduleStatusUpdate(
  request: NextRequest,
  appointmentId: string
) {
  const accessCheck = await assertAppointmentAccess(request, appointmentId)
  if (accessCheck.response) {
    return accessCheck.response
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' } },
      { status: 400 }
    )
  }

  if (typeof body !== 'object' || body === null || typeof (body as { status?: unknown }).status !== 'string') {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'status is required' } },
      { status: 400 }
    )
  }

  const status = (body as { status: string }).status as AppointmentStatus
  if (
    accessCheck.access.role === 'patient' &&
    status !== 'cancelled'
  ) {
    return NextResponse.json(
      {
        error: {
          code: 'FORBIDDEN',
          message: 'Patients can only cancel appointments',
        },
      },
      { status: 403 }
    )
  }

  const updateResult = await updateScheduleAppointment(accessCheck.access, appointmentId, {
    status,
  })

  if (updateResult.error) {
    return NextResponse.json(
      {
        error: {
          code: updateResult.error.code,
          message: updateResult.error.message,
          details: updateResult.error.details,
        },
      },
      { status: updateResult.error.status }
    )
  }

  return NextResponse.json({ data: mapAppointmentRowToScheduleContract(updateResult.data) })
}
