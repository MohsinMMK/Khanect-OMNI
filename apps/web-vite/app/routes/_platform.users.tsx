import { createFileRoute } from '@tanstack/react-router'
import { platformUsersQueryOptions } from '../lib/server-fns/platform'

export const Route = createFileRoute('/_platform/users')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(platformUsersQueryOptions)
  },
  component: () => null, // Lazy loaded via .lazy.tsx
})
