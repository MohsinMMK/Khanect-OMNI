import { createFileRoute } from '@tanstack/react-router'
import { platformOverviewQueryOptions } from '../lib/server-fns/platform'

export const Route = createFileRoute('/_platform/')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(platformOverviewQueryOptions)
  },
  component: () => null, // Lazy loaded via .lazy.tsx
})
