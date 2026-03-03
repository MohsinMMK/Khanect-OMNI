import {
  mobileAlertsListInputSchema,
  mobilePatientCreateInputSchema,
  mobilePatientGetInputSchema,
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
  APPOINTMENT_BOOKING_ROLES,
  PATIENT_REGISTRATION_ROLES,
  PATIENT_READ_ROLES,
  REPORT_AND_SCAN_UPLOAD_ROLES,
} from '@/lib/auth/role-capabilities'
import { forwardToLegacyApi } from '@/server/trpc/legacy-proxy'
import { roleProcedure, router, tenantProcedure } from '@/server/trpc/trpc'

const clinicalRoleProcedure = roleProcedure(['staff', 'provider', 'admin'])
const patientReadProcedure = roleProcedure(PATIENT_READ_ROLES)
const patientRegistrationProcedure = roleProcedure(PATIENT_REGISTRATION_ROLES)
const reportUploadProcedure = roleProcedure(REPORT_AND_SCAN_UPLOAD_ROLES)
const mobileScheduleProcedure = roleProcedure([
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
])

export const mobileRouter = router({
  tasks: router({
    list: clinicalRoleProcedure
      .input(mobileTasksListInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.tasks.list',
          method: 'GET',
          headers: ctx.headers,
          query: {
            ...input,
            status: input.status?.join(','),
            priority: input.priority?.join(','),
          },
        })
      }),

    get: tenantProcedure.input(mobileTaskGetInputSchema).query(async ({ ctx, input }) => {
      return forwardToLegacyApi({
        route: 'mobile.tasks.get',
        method: 'GET',
        headers: ctx.headers,
        params: { id: input.id },
      })
    }),

    update: tenantProcedure
      .input(mobileTaskUpdateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input
        return forwardToLegacyApi({
          route: 'mobile.tasks.update',
          method: 'PATCH',
          headers: ctx.headers,
          params: { id },
          body: updates,
        })
      }),
  }),

  patients: router({
    list: patientReadProcedure
      .input(mobilePatientsListInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.patients.list',
          method: 'GET',
          headers: ctx.headers,
          query: input,
        })
      }),

    get: patientReadProcedure
      .input(mobilePatientGetInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.patients.get',
          method: 'GET',
          headers: ctx.headers,
          params: { id: input.id },
        })
      }),

    create: patientRegistrationProcedure
      .input(mobilePatientCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.patients.create',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),
  }),

  wards: router({
    list: clinicalRoleProcedure
      .input(mobileWardsListInputSchema)
      .query(async ({ ctx }) => {
        return forwardToLegacyApi({
          route: 'mobile.wards.list',
          method: 'GET',
          headers: ctx.headers,
        })
      }),
  }),

  alerts: router({
    list: clinicalRoleProcedure
      .input(mobileAlertsListInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.alerts.list',
          method: 'GET',
          headers: ctx.headers,
          query: input,
        })
      }),
  }),

  scan: router({
    lookup: patientReadProcedure
      .input(mobileScanLookupInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.scan.lookup',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),
  }),

  schedule: router({
    events: router({
      list: mobileScheduleProcedure
      .input(scheduleEventsListInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.schedule.events.list',
          method: 'GET',
          headers: ctx.headers,
          query: {
              ...input,
              status: input.status?.join(','),
            },
          })
        }),

      create: mobileScheduleProcedure
      .input(scheduleEventCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.schedule.events.create',
          method: 'POST',
          headers: ctx.headers,
          body: input,
          })
        }),

      update: mobileScheduleProcedure
        .input(scheduleEventUpdateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input
        return forwardToLegacyApi({
          route: 'mobile.schedule.events.update',
          method: 'PATCH',
          headers: ctx.headers,
          params: { id },
          body: updates,
        })
      }),

      setStatus: mobileScheduleProcedure
      .input(scheduleEventSetStatusInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.schedule.events.setStatus',
          method: 'POST',
          headers: ctx.headers,
          params: { id: input.id },
          body: { status: input.status },
        })
      }),
    }),
  }),

  sync: router({
    delta: tenantProcedure
      .input(mobileSyncDeltaInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.sync.delta',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),
  }),

  upload: router({
    init: reportUploadProcedure
      .input(mobileUploadInitInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.upload.init',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),

    status: reportUploadProcedure
      .input(mobileUploadStatusInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.upload.status',
          method: 'GET',
          headers: ctx.headers,
          params: { id: input.id },
        })
      }),
  }),

  push: router({
    register: tenantProcedure
      .input(mobilePushRegisterInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.push.register',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),

    unregister: tenantProcedure
      .input(mobilePushUnregisterInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'mobile.push.unregister',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),
  }),
})
