import {
  abdmAuditListInputSchema,
  abdmConsentGetInputSchema,
  abdmConsentGrantInputSchema,
  abdmConsentRequestInputSchema,
  abdmConsentRevokeInputSchema,
  abdmHealthRecordsDiscoverInputSchema,
  abdmHealthRecordsFetchInputSchema,
} from '@khanect/api-client'
import { forwardToLegacyApi } from '@/server/trpc/legacy-proxy'
import { roleProcedure, router, tenantProcedure } from '@/server/trpc/trpc'

const clinicalAbdmProcedure = roleProcedure(['staff', 'provider', 'admin'])
const adminProcedure = roleProcedure(['admin'])

export const abdmRouter = router({
  audit: router({
    list: adminProcedure
      .input(abdmAuditListInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'abdm.audit.list',
          method: 'GET',
          headers: ctx.headers,
          query: input,
        })
      }),
  }),

  consent: router({
    request: clinicalAbdmProcedure
      .input(abdmConsentRequestInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'abdm.consent.request',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),

    get: tenantProcedure.input(abdmConsentGetInputSchema).query(async ({ ctx, input }) => {
      return forwardToLegacyApi({
        route: 'abdm.consent.get',
        method: 'GET',
        headers: ctx.headers,
        params: { id: input.id },
      })
    }),

    grant: tenantProcedure
      .input(abdmConsentGrantInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'abdm.consent.grant',
          method: 'POST',
          headers: ctx.headers,
          params: { id: input.id },
        })
      }),

    revoke: tenantProcedure
      .input(abdmConsentRevokeInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'abdm.consent.revoke',
          method: 'POST',
          headers: ctx.headers,
          params: { id: input.id },
          body: { reason: input.reason },
        })
      }),
  }),

  healthRecords: router({
    discover: clinicalAbdmProcedure
      .input(abdmHealthRecordsDiscoverInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'abdm.healthRecords.discover',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),

    fetch: clinicalAbdmProcedure
      .input(abdmHealthRecordsFetchInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'abdm.healthRecords.fetch',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),
  }),
})
