import type { AppointmentStatus } from '@khanect/shared'
import { NextRequest, NextResponse } from 'next/server'
import { authorizeAccess } from '@/lib/auth/openfga'
import { requireTenantAccess } from '@/lib/auth/require-tenant-access'
import {
  APPOINTMENT_BOOKING_ROLES,
  isPatientRole,
  isProviderRole,
} from '@/lib/auth/role-capabilities'
import { mapAppointmentRowToScheduleContract } from './mapper'
import {
  createScheduleAppointment,
  listScheduleAppointments,
  parseCreateScheduleAppointment,
  parseScheduleQuery,
  parseUpdateScheduleAppointment,
  updateScheduleAppointment,
} from './service'

const MOBILE_SCHEDULE_VIEW_ROLES = [
  ...APPOINTMENT_BOOKING_ROLES,
  'patient',
  'fulfillment',
  'service',
  'pharmacy',
  'diagnostic',
  'lab',
  'facilities',
  'housekeeping',
  'maintenance',
  'security',
  'ambulance',
] as const

const MOBILE_SCHEDULE_MUTATION_ROLES = [
  ...APPOINTMENT_BOOKING_ROLES,
  'patient',
] as const

async function assertAppointmentAccess(
  request: NextRequest,
  appointmentId: string
) {
  const access = await requireTenantAccess(MOBILE_SCHEDULE_MUTATION_ROLES)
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

  if (isPatientRole(access.context.role)) {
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

  if (isProviderRole(access.context.role) && appointmentRow.provider_id !== access.context.userId) {
    return {
      access: null,
      response: NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
        { status: 403 }
      ),
    }
  }

  const updateDecision = await authorizeAccess({
    action: 'appointment.update',
    userId: access.context.userId,
    tenantId: access.context.tenantId,
    role: access.context.role,
    appointmentId,
    patientId: appointmentRow.patient_id ?? undefined,
    isPatientSelf: access.context.patientId === appointmentRow.patient_id,
    isAssignedProvider: appointmentRow.provider_id === access.context.userId,
  })

  if (!updateDecision.allowed) {
    return {
      access: null,
      response: NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      ),
    }
  }

  return { access: access.context, response: null }
}

export async function handleMobileScheduleGet(request: NextRequest) {
  try {
    const access = await requireTenantAccess(MOBILE_SCHEDULE_VIEW_ROLES)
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
    if (isPatientRole(access.context.role)) {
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
    } else if (isProviderRole(access.context.role) && !effectiveQuery.provider_id) {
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
    const access = await requireTenantAccess(MOBILE_SCHEDULE_MUTATION_ROLES)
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
      isPatientRole(access.context.role)
        ? {
            ...bodyObject,
            patient_id: access.context.patientId,
          }
        : isProviderRole(access.context.role)
          ? {
              ...bodyObject,
              provider_id: bodyObject.provider_id ?? access.context.userId,
            }
          : bodyObject

    if (isPatientRole(access.context.role) && !access.context.patientId) {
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

    const bookingDecision = await authorizeAccess({
      action: 'appointment.book',
      userId: access.context.userId,
      tenantId: access.context.tenantId,
      role: access.context.role,
      patientId: parsedBody.data.patient_id,
      isPatientSelf: access.context.patientId === parsedBody.data.patient_id,
      isAssignedProvider: parsedBody.data.provider_id === access.context.userId,
    })

    if (!bookingDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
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
      isPatientRole(accessCheck.access.role) &&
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
    isPatientRole(accessCheck.access.role) &&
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
