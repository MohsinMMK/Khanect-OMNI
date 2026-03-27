import { createFileRoute } from '@tanstack/react-router'
import { patientsListQueryOptions } from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'

// Singleton runtime for route loaders
const webRuntime = createWebRuntime()

export const Route = createFileRoute('/_authenticated/_provider/provider/patients')({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    await context.queryClient.ensureQueryData(
      patientsListQueryOptions(webRuntime)
    )
  },
  // Lazy component lives in companion file
})
