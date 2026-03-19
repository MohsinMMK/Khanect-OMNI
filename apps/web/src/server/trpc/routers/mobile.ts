import { TRPCError } from '@trpc/server'
import {
  mobileAlertsListInputSchema,
  mobilePatientCreateInputSchema,
  mobilePatientGetInputSchema,
  mobilePatientClinicalSummaryInputSchema,
  mobilePatientBillingSummaryInputSchema,
  mobilePatientsListInputSchema,
  mobilePushRegisterInputSchema,
  mobilePushUnregisterInputSchema,
  mobileScanLookupInputSchema,
  mobileSyncDeltaInputSchema,
  mobileTaskGetInputSchema,
  mobileTasksListInputSchema,
  mobileTaskUpdateInputSchema,
  mobileUploadInitInputSchema,
  mobileUploadStatusInputSchema,
  mobileWardsListInputSchema,
  scheduleEventCreateInputSchema,
  scheduleEventsListInputSchema,
  scheduleEventSetStatusInputSchema,
  scheduleEventUpdateInputSchema,
} from '@khanect/api-client'
import {
  PATIENT_REGISTRATION_ROLES,
  PATIENT_READ_ROLES,
  REPORT_AND_SCAN_UPLOAD_ROLES,
} from '@/lib/auth/role-capabilities'
import { authorizeAccess } from '@/lib/auth/openfga'
import { listTasks, getTask, updateTask } from '@/lib/mobile/tasks/service'
import { listWards } from '@/lib/mobile/wards/service'
import { listAlerts } from '@/lib/mobile/alerts/service'
import { lookupScan } from '@/lib/mobile/scan/service'
import {
  listPatients,
  getPatient,
  getPatientClinicalSummary,
  createPatient,
} from '@/lib/mobile/patients/service'
import { getPatientBillingSummary } from '@/lib/mobile/billing/service'
import {
  listScheduleEvents,
  createScheduleEvent,
  updateScheduleEvent,
  setScheduleEventStatus,
} from '@/lib/mobile/schedule/service'
import {
  MOBILE_SCHEDULE_MUTATION_ROLES,
  MOBILE_SCHEDULE_VIEW_ROLES,
} from '@/lib/schedule/authorization'
import { registerPushToken, unregisterPushToken } from '@/lib/notifications/push'
import { getDeltaSync } from '@/lib/mobile/sync/delta-sync'
import {
  createUploadSession,
  getUploadSession,
} from '@/lib/mobile/upload/chunked-upload'
import { roleProcedure, router, tenantProcedure } from '@/server/trpc/trpc'

const clinicalRoleProcedure = roleProcedure(['staff', 'provider', 'admin'])
const patientReadProcedure = roleProcedure(PATIENT_READ_ROLES)
const patientSelfProcedure = roleProcedure(['patient'])
const patientRegistrationProcedure = roleProcedure(PATIENT_REGISTRATION_ROLES)
const reportUploadProcedure = roleProcedure(REPORT_AND_SCAN_UPLOAD_ROLES)
const mobileScheduleViewProcedure = roleProcedure(MOBILE_SCHEDULE_VIEW_ROLES)
const mobileScheduleMutationProcedure = roleProcedure(MOBILE_SCHEDULE_MUTATION_ROLES)

function toTRPCError(err: unknown): TRPCError {
  const message = err instanceof Error ? err.message : 'An unexpected error occurred'
  if (message.startsWith('FORBIDDEN:')) {
    return new TRPCError({ code: 'FORBIDDEN', message: message.slice(10) })
  }
  if (message.startsWith('VALIDATION_ERROR:')) {
    return new TRPCError({ code: 'BAD_REQUEST', message: message.slice(17) })
  }
  if (message.startsWith('APPOINTMENT_CONFLICT:')) {
    return new TRPCError({ code: 'CONFLICT', message: message.slice(21) })
  }
  if (
    message.includes('not found') ||
    message.startsWith('APPOINTMENT_NOT_FOUND:') ||
    message.startsWith('PATIENT_NOT_FOUND:')
  ) {
    return new TRPCError({ code: 'NOT_FOUND', message })
  }
  return new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message })
}

export const mobileRouter = router({
  tasks: router({
    list: clinicalRoleProcedure
      .input(mobileTasksListInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          const tenantId = ctx.tenantId!
          const userId = ctx.userId!
          return await listTasks(ctx.supabase, tenantId, userId, input)
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    get: tenantProcedure.input(mobileTaskGetInputSchema).query(async ({ ctx, input }) => {
      try {
        return await getTask(ctx.supabase, ctx.tenantId!, input.id)
      } catch (err) {
        throw toTRPCError(err)
      }
    }),

    update: tenantProcedure
      .input(mobileTaskUpdateInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const { id, ...updates } = input
          return await updateTask(ctx.supabase, ctx.tenantId!, id, updates)
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  patients: router({
    list: patientReadProcedure
      .input(mobilePatientsListInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          return await listPatients(ctx.supabase, ctx.tenantId!, ctx.userId!, ctx.role!, input)
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    get: patientReadProcedure
      .input(mobilePatientGetInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          return await getPatient(
            ctx.supabase,
            ctx.tenantId!,
            ctx.userId!,
            ctx.role!,
            ctx.patientId,
            input.id
          )
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    clinicalSummary: patientSelfProcedure
      .input(mobilePatientClinicalSummaryInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          return await getPatientClinicalSummary(
            ctx.supabase,
            ctx.tenantId!,
            ctx.userId!,
            ctx.role!,
            ctx.patientId,
            input.id
          )
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    billingSummary: patientSelfProcedure
      .input(mobilePatientBillingSummaryInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          return await getPatientBillingSummary(
            ctx.supabase,
            ctx.tenantId!,
            ctx.userId!,
            ctx.role!,
            ctx.patientId,
            input.id
          )
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    create: patientRegistrationProcedure
      .input(mobilePatientCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          return await createPatient(
            ctx.supabase,
            ctx.tenantId!,
            ctx.userId!,
            ctx.role!,
            input as Record<string, unknown>
          )
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  wards: router({
    list: clinicalRoleProcedure
      .input(mobileWardsListInputSchema)
      .query(async ({ ctx }) => {
        try {
          return await listWards(ctx.supabase, ctx.tenantId!)
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  alerts: router({
    list: clinicalRoleProcedure
      .input(mobileAlertsListInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          return await listAlerts(ctx.supabase, ctx.tenantId!, input)
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  scan: router({
    lookup: patientReadProcedure
      .input(mobileScanLookupInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          return await lookupScan(
            ctx.supabase,
            ctx.tenantId!,
            ctx.userId!,
            ctx.role!,
            ctx.patientId ?? undefined,
            input
          )
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  schedule: router({
    events: router({
      list: mobileScheduleViewProcedure
        .input(scheduleEventsListInputSchema)
        .query(async ({ ctx, input }) => {
          try {
            return await listScheduleEvents(
              ctx.supabase,
              ctx.tenantId!,
              ctx.userId!,
              ctx.role!,
              ctx.patientId,
              input as Record<string, unknown>
            )
          } catch (err) {
            throw toTRPCError(err)
          }
        }),

      create: mobileScheduleMutationProcedure
        .input(scheduleEventCreateInputSchema)
        .mutation(async ({ ctx, input }) => {
          try {
            return await createScheduleEvent(
              ctx.supabase,
              ctx.tenantId!,
              ctx.userId!,
              ctx.role!,
              ctx.patientId,
              input as Record<string, unknown>
            )
          } catch (err) {
            throw toTRPCError(err)
          }
        }),

      update: mobileScheduleMutationProcedure
        .input(scheduleEventUpdateInputSchema)
        .mutation(async ({ ctx, input }) => {
          try {
            const { id, ...updates } = input
            return await updateScheduleEvent(
              ctx.supabase,
              ctx.tenantId!,
              ctx.userId!,
              ctx.role!,
              ctx.patientId,
              id,
              updates as Record<string, unknown>
            )
          } catch (err) {
            throw toTRPCError(err)
          }
        }),

      setStatus: mobileScheduleMutationProcedure
        .input(scheduleEventSetStatusInputSchema)
        .mutation(async ({ ctx, input }) => {
          try {
            return await setScheduleEventStatus(
              ctx.supabase,
              ctx.tenantId!,
              ctx.userId!,
              ctx.role!,
              ctx.patientId,
              input.id,
              input.status
            )
          } catch (err) {
            throw toTRPCError(err)
          }
        }),
    }),
  }),

  sync: router({
    delta: tenantProcedure
      .input(mobileSyncDeltaInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          return await getDeltaSync(ctx.tenantId!, input)
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  upload: router({
    init: reportUploadProcedure
      .input(mobileUploadInitInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const uploadDecision = await authorizeAccess({
            action: 'report.upload',
            userId: ctx.userId!,
            tenantId: ctx.tenantId!,
            role: ctx.role,
          })
          if (!uploadDecision.allowed) {
            throw new Error('FORBIDDEN:Access denied by authorization policy')
          }
          const session = await createUploadSession(ctx.tenantId!, ctx.userId!, input)
          return { data: session }
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    status: reportUploadProcedure
      .input(mobileUploadStatusInputSchema)
      .query(async ({ ctx, input }) => {
        try {
          const session = await getUploadSession(input.id, ctx.userId!)
          if (!session) throw new Error('Upload session not found')
          return { data: session }
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),

  push: router({
    register: tenantProcedure
      .input(mobilePushRegisterInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          await registerPushToken(
            ctx.userId!,
            ctx.tenantId!,
            input.token,
            input.platform,
            input.device_info
          )
          return { success: true }
        } catch (err) {
          throw toTRPCError(err)
        }
      }),

    unregister: tenantProcedure
      .input(mobilePushUnregisterInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          await unregisterPushToken(ctx.userId!, input.token)
          return { success: true }
        } catch (err) {
          throw toTRPCError(err)
        }
      }),
  }),
})
