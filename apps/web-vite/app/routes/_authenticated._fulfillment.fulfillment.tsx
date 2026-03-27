import { createFileRoute } from '@tanstack/react-router'
import { fulfillmentBoardQueryOptions } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'

const webRuntime = createWebRuntime()

export const Route = createFileRoute('/_authenticated/_fulfillment/fulfillment')({
  loader: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(
      fulfillmentBoardQueryOptions(webRuntime, context.session.tenant.id)
    )
    return { session }
  },
  component: () => null,
})
