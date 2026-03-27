import { createFileRoute } from '@tanstack/react-router'
import { platformHospitalsQueryOptions } from '../lib/server-fns/platform'

export const Route = createFileRoute('/_platform/hospitals')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(platformHospitalsQueryOptions)
  },
  component: () => null, // Lazy loaded via .lazy.tsx
})
