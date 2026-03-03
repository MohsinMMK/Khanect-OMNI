import {
  scheduleEventCreateInputSchema,
  scheduleEventsListInputSchema,
  scheduleEventUpdateInputSchema,
} from '@khanect/api-client'
import { APPOINTMENT_BOOKING_ROLES } from '@/lib/auth/role-capabilities'
import { forwardToLegacyApi } from '@/server/trpc/legacy-proxy'
import { roleProcedure, router } from '@/server/trpc/trpc'

const scheduleAccessProcedure = roleProcedure(APPOINTMENT_BOOKING_ROLES)

export const scheduleRouter = router({
  events: router({
    list: scheduleAccessProcedure
      .input(scheduleEventsListInputSchema)
      .query(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'schedule.events.list',
          method: 'GET',
          headers: ctx.headers,
          query: {
            ...input,
            status: input.status?.join(','),
          },
        })
      }),

    create: scheduleAccessProcedure
      .input(scheduleEventCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        return forwardToLegacyApi({
          route: 'schedule.events.create',
          method: 'POST',
          headers: ctx.headers,
          body: input,
        })
      }),

    update: scheduleAccessProcedure
      .input(scheduleEventUpdateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { id, ...updates } = input
        return forwardToLegacyApi({
          route: 'schedule.events.update',
          method: 'PATCH',
          headers: ctx.headers,
          params: { id },
          body: updates,
        })
      }),
  }),
})
