import { createFileRoute } from '@tanstack/react-router'
import { documentsListQueryOptions } from '../lib/server-fns/documents'

export const Route = createFileRoute('/_authenticated/_admin/documents')({
  loader: async ({ context }) => {
    const tenantId = context.tenantId as string
    await context.queryClient.ensureQueryData(documentsListQueryOptions(tenantId))
  },
  component: () => null,
})
