import { createFileRoute } from '@tanstack/react-router'
import { statisticsOverviewQueryOptions } from '../lib/server-fns/statistics'

export const Route = createFileRoute('/_authenticated/_admin/statistics')({
  loader: async ({ context }) => {
    const tenantId = context.tenantId as string
    await context.queryClient.ensureQueryData(statisticsOverviewQueryOptions(tenantId))
  },
  component: () => null,
})
