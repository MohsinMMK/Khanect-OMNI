import {
  abdmAuditListInputSchema,
  abdmConsentGetInputSchema,
  abdmConsentGrantInputSchema,
  abdmConsentRequestInputSchema,
  abdmConsentRevokeInputSchema,
  abdmHealthRecordsDiscoverInputSchema,
  abdmHealthRecordsFetchInputSchema,
} from '@khanect/api-client'
import { TRPCError } from '@trpc/server'
import { getAuditTrail } from '@/lib/compliance/audit/audit-logger'
import {
  requestConsent,
  grantConsent,
  revokeConsent,
} from '@/lib/compliance/consent/consent-manager'
import {
  discoverHealthRecords,
  fetchHealthRecords,
} from '@/lib/abdm/adapter'
import { roleProcedure, router, tenantProcedure } from '@/server/trpc/trpc'

const clinicalAbdmProcedure = roleProcedure(['staff', 'provider', 'admin'])
const adminProcedure = roleProcedure(['admin'])

export const abdmRouter = router({
  audit: router({
    list: adminProcedure
      .input(abdmAuditListInputSchema)
      .query(async ({ ctx, input }) => {
        const { patient_id, event_type, date_from, date_to, limit } = input
        const logs = await getAuditTrail(ctx.tenantId, {
          patient_id,
          event_type,
          date_from,
          date_to,
          limit,
        })
        return { logs }
      }),
  }),

  consent: router({
    request: clinicalAbdmProcedure
      .input(abdmConsentRequestInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const consent = await requestConsent(ctx.tenantId, ctx.userId!, input)
          return { success: true, consent_id: consent.id }
        } catch (err) {
          if (err instanceof Error && err.message === 'Patient not found') {
            throw new TRPCError({ code: 'NOT_FOUND', message: 'Patient not found' })
          }
          throw err
        }
      }),

    get: tenantProcedure.input(abdmConsentGetInputSchema).query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from('consent_artifacts')
        .select('*')
        .eq('id', input.id)
        .eq('tenant_id', ctx.tenantId)
        .or(`patient_id.eq.${ctx.userId},requester_id.eq.${ctx.userId}`)
        .single()
      if (error || !data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Consent not found' })
      }
      return { data }
    }),

    grant: tenantProcedure
      .input(abdmConsentGrantInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const consent = await grantConsent(input.id, ctx.userId!)
          return { success: true, consent }
        } catch (err) {
          if (err instanceof Error) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: err.message })
          }
          throw err
        }
      }),

    revoke: tenantProcedure
      .input(abdmConsentRevokeInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const consent = await revokeConsent(input.id, ctx.userId!, input.reason)
          return { success: true, consent }
        } catch (err) {
          if (err instanceof Error) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: err.message })
          }
          throw err
        }
      }),
  }),

  healthRecords: router({
    discover: clinicalAbdmProcedure
      .input(abdmHealthRecordsDiscoverInputSchema)
      .mutation(async ({ ctx, input }) => {
        const result = await discoverHealthRecords(ctx.tenantId, input)
        return { data: result, error: null }
      }),

    fetch: clinicalAbdmProcedure
      .input(abdmHealthRecordsFetchInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const result = await fetchHealthRecords(ctx.tenantId, ctx.userId!, input)
          return { data: result, error: null }
        } catch (err) {
          if (err instanceof Error && err.message === 'Invalid or expired consent') {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Invalid or expired consent' })
          }
          throw err
        }
      }),
  }),
})
