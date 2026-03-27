import { createFileRoute, ErrorComponent } from '@tanstack/react-router'
import * as v from 'valibot'
import { platformHospitalDetailQueryOptions } from '../../lib/server-fns/platform'

// UUID validation schema for $id param
const HospitalParamsSchema = v.object({
  id: v.string([v.uuid()]),
})

export const Route = createFileRoute('/_platform/hospitals/$id')({
  params: {
    parse: (params) => v.parse(HospitalParamsSchema, params),
  },
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      platformHospitalDetailQueryOptions(params.id),
    )
  },
  errorComponent: HospitalErrorComponent,
  component: () => null, // Lazy loaded via .lazy.tsx
})

function HospitalErrorComponent({ error }: { error: Error }) {
  return (
    <div className="p-6">
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
        <h2 className="text-base font-semibold text-destructive mb-2">
          Failed to load hospital
        </h2>
        <p className="text-sm text-muted-foreground">
          {error.message || 'An unexpected error occurred'}
        </p>
      </div>
    </div>
  )
}
