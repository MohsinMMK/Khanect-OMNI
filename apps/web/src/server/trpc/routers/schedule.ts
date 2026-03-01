import {
  scheduleEventCreateInputSchema,
  scheduleEventsListInputSchema,
  scheduleEventUpdateInputSchema,
} from '@khanect/api-client'
import { forwardToLegacyApi } from '@/server/trpc/legacy-proxy'
import { roleProcedure, router } from '@/server/trpc/trpc'

const scheduleAccessProcedure = roleProcedure(['staff', 'provider', 'admin'])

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
