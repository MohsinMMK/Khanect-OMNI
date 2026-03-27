import { createFileRoute } from '@tanstack/react-router'
import { billingListQueryOptions } from '../lib/server-fns/billing'

export const Route = createFileRoute('/_authenticated/_admin/billing')({
  loader: async ({ context }) => {
    const tenantId = context.tenantId as string
    await context.queryClient.ensureQueryData(billingListQueryOptions(tenantId))
  },
  component: () => null,
})
