import { createFileRoute } from '@tanstack/react-router'
import { complianceListQueryOptions } from '../lib/server-fns/compliance'

export const Route = createFileRoute('/_authenticated/_admin/compliance')({
  loader: async ({ context }) => {
    const tenantId = context.tenantId as string
    await context.queryClient.ensureQueryData(complianceListQueryOptions(tenantId))
  },
  component: () => null,
})
