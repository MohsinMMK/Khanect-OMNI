import { NextRequest, NextResponse } from 'next/server'
import { authorizeAccess } from '@/lib/auth/openfga'
import { requireTenantAccess } from '@/lib/auth/require-tenant-access'
import { APPOINTMENT_BOOKING_ROLES } from '@/lib/auth/role-capabilities'
import { mapAppointmentRowToScheduleContract } from './mapper'
import { getAppointmentAuthorizationContext } from './authorization'
import {
  createScheduleAppointment,
  listScheduleAppointments,
  parseCreateScheduleAppointment,
  parseScheduleQuery,
  parseUpdateScheduleAppointment,
  updateScheduleAppointment,
} from './service'

const SCHEDULE_ALLOWED_ROLES = APPOINTMENT_BOOKING_ROLES

export async function handleScheduleGet(request: NextRequest) {
  try {
    const access = await requireTenantAccess(SCHEDULE_ALLOWED_ROLES)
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

    const scheduleResult = await listScheduleAppointments(access.context, parsedQuery.data)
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

export async function handleSchedulePost(request: NextRequest) {
  try {
    const access = await requireTenantAccess(SCHEDULE_ALLOWED_ROLES)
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

    const parsedBody = parseCreateScheduleAppointment(body)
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

export async function handleSchedulePatch(
  request: NextRequest,
  appointmentId: string
) {
  try {
    const access = await requireTenantAccess(SCHEDULE_ALLOWED_ROLES)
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

    const updateDecision = await authorizeAccess({
      action: 'appointment.update',
      userId: access.context.userId,
      tenantId: access.context.tenantId,
      role: access.context.role,
      ...(await getAppointmentAuthorizationContext({
        supabase: access.context.supabase,
        tenantId: access.context.tenantId,
        appointmentId,
        userId: access.context.userId,
        selfPatientId: access.context.patientId,
      })),
    })

    if (!updateDecision.allowed) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Access denied by authorization policy' } },
        { status: 403 }
      )
    }

    const updateResult = await updateScheduleAppointment(
      access.context,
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
