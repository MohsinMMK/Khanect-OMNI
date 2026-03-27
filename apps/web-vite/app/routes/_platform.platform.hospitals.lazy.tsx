import { createLazyFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformHospitalsQueryOptions } from '../lib/server-fns/platform'
import { Buildings, Plus, Users } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/platform/hospitals')({
  component: PlatformHospitalsPage,
})

function PlatformHospitalsPage() {
  const { data: hospitals } = useSuspenseQuery(platformHospitalsQueryOptions)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Hospitals</h1>
          <p className="text-muted-foreground mt-1">
            Manage hospitals across all tenants
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Add Hospital
        </button>
      </div>

      {hospitals.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 shadow-sm">
          <div className="flex flex-col items-center justify-center">
            <Buildings className="h-12 w-12 text-muted-foreground/50 mb-4" weight="duotone" />
            <h3 className="text-lg font-semibold">No hospitals</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add the first hospital to the platform.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {hospitals.map((hospital) => (
            <div key={hospital.id} className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-semibold">{hospital.name}</h3>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  hospital.isActive 
                    ? 'bg-primary/10 text-primary' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {hospital.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">@{hospital.slug}</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {hospital.userCount} users
                </div>
                <span className="inline-flex items-center rounded border px-2 py-0.5 text-xs">
                  {hospital.planType}
                </span>
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <span className="text-xs text-muted-foreground">
                  {new Date(hospital.insertedAt).toLocaleDateString()}
                </span>
                <Link
                  to={'/platform/hospitals/$id' as any}
                  params={{ id: hospital.id } as any}
                  search={{} as any}
                  className="text-sm text-primary hover:underline"
                >
                  View details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
