import { TRPCError } from '@trpc/server'
import {
  scheduleEventCreateInputSchema,
  scheduleEventsListInputSchema,
  scheduleEventUpdateInputSchema,
} from '@khanect/api-client'
import { authorizeAccess } from '@/lib/auth/openfga'
import { APPOINTMENT_BOOKING_ROLES } from '@/lib/auth/role-capabilities'
import { mapAppointmentRowToScheduleContract } from '@/lib/schedule/mapper'
import { getAppointmentAuthorizationContext } from '@/lib/schedule/authorization'
import {
  createScheduleAppointment,
  listScheduleAppointments,
  parseCreateScheduleAppointment,
  parseScheduleQuery,
  parseUpdateScheduleAppointment,
  updateScheduleAppointment,
} from '@/lib/schedule/service'
import { roleProcedure, router } from '@/server/trpc/trpc'

const scheduleAccessProcedure = roleProcedure(APPOINTMENT_BOOKING_ROLES)

export const scheduleRouter = router({
  events: router({
    list: scheduleAccessProcedure
      .input(scheduleEventsListInputSchema)
      .query(async ({ ctx, input }) => {
        // Build URLSearchParams from input for parseScheduleQuery
        const params = new URLSearchParams()
        if (input.from) params.set('from', input.from)
        if (input.to) params.set('to', input.to)
        if (input.provider_id) params.set('provider_id', input.provider_id)
        if (input.patient_id) params.set('patient_id', input.patient_id)
        if (input.status?.length) params.set('status', input.status.join(','))
        if (input.include_tasks !== undefined) params.set('include_tasks', String(input.include_tasks))
        if (input.limit !== undefined) params.set('limit', String(input.limit))
        if (input.offset !== undefined) params.set('offset', String(input.offset))

        const parsedQuery = parseScheduleQuery(params)
        if (!parsedQuery.success) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: JSON.stringify(parsedQuery.error) })
        }

        const result = await listScheduleAppointments(
          { supabase: ctx.supabase, tenantId: ctx.tenantId, userId: ctx.userId!, role: ctx.role, patientId: ctx.patientId },
          parsedQuery.data
        )

        if (result.error) {
          throw new TRPCError({
            code: result.error.status === 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST',
            message: result.error.message,
          })
        }

        return result.data
      }),

    create: scheduleAccessProcedure
      .input(scheduleEventCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const parsedBody = parseCreateScheduleAppointment(input)
        if (!parsedBody.success) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: JSON.stringify(parsedBody.error) })
        }

        const bookingDecision = await authorizeAccess({
          action: 'appointment.book',
          userId: ctx.userId!,
          tenantId: ctx.tenantId,
          role: ctx.role,
          patientId: parsedBody.data.patient_id,
          isPatientSelf: ctx.patientId === parsedBody.data.patient_id,
        })

        if (!bookingDecision.allowed) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied by authorization policy' })
        }

        const context = { supabase: ctx.supabase, tenantId: ctx.tenantId, userId: ctx.userId!, role: ctx.role, patientId: ctx.patientId }
        const result = await createScheduleAppointment(context, parsedBody.data)

        if (result.kind === 'error') {
          throw new TRPCError({
            code: result.error.status === 409 ? 'CONFLICT' : result.error.status === 400 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
            message: result.error.message,
          })
        }

        if (result.kind === 'conflict') {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Requested slot overlaps an existing appointment',
            cause: result.conflict,
          })
        }

        return { data: mapAppointmentRowToScheduleContract(result.appointment) }
      }),

    update: scheduleAccessProcedure
      .input(scheduleEventUpdateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input
        const parsedBody = parseUpdateScheduleAppointment(updates)
        if (!parsedBody.success) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: JSON.stringify(parsedBody.error) })
        }

        const updateDecision = await authorizeAccess({
          action: 'appointment.update',
          userId: ctx.userId!,
          tenantId: ctx.tenantId,
          role: ctx.role,
          ...(await getAppointmentAuthorizationContext({
            supabase: ctx.supabase,
            tenantId: ctx.tenantId,
            appointmentId: id,
            userId: ctx.userId!,
            selfPatientId: ctx.patientId,
          })),
        })

        if (!updateDecision.allowed) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied by authorization policy' })
        }

        const context = { supabase: ctx.supabase, tenantId: ctx.tenantId, userId: ctx.userId!, role: ctx.role, patientId: ctx.patientId }
        const result = await updateScheduleAppointment(context, id, parsedBody.data)

        if (result.error) {
          throw new TRPCError({
            code: result.error.status === 404 ? 'NOT_FOUND' : result.error.status === 409 ? 'CONFLICT' : 'INTERNAL_SERVER_ERROR',
            message: result.error.message,
          })
        }

        return { data: mapAppointmentRowToScheduleContract(result.data) }
      }),
  }),
})
