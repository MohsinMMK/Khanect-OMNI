import { createLazyFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformHospitalDetailQueryOptions } from '../lib/server-fns/platform'
import { ArrowLeft, Buildings, Users, Pencil, Power } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/platform/hospitals/$id')({
  component: PlatformHospitalDetailPage,
})

function PlatformHospitalDetailPage() {
  const { id } = Route.useParams() as { id: string }
  const navigate = useNavigate()
  const { data: hospital } = useSuspenseQuery(platformHospitalDetailQueryOptions(id))

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate({ to: '/platform/hospitals' as any, search: {} as any } as any)}
            className="inline-flex items-center justify-center rounded-lg border p-2 hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{hospital.name}</h1>
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                hospital.isActive 
                  ? 'bg-primary/10 text-primary' 
                  : 'bg-muted text-muted-foreground'
              }`}>
                {hospital.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-muted-foreground">@{hospital.slug}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted">
            <Power className="h-4 w-4" />
            {hospital.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium">Plan Type</p>
            <Buildings className="h-4 w-4 text-muted-foreground" weight="duotone" />
          </div>
          <div className="text-2xl font-bold capitalize">{hospital.planType}</div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium">Users</p>
            <Users className="h-4 w-4 text-muted-foreground" weight="duotone" />
          </div>
          <div className="text-2xl font-bold">{hospital.userCount}</div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium">Created</p>
          </div>
          <div className="text-lg font-semibold">
            {new Date(hospital.insertedAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-6 border-b">
          <h3 className="text-base font-semibold">Hospital Users</h3>
        </div>
        <div className="p-6">
          {hospital.users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No users assigned</p>
          ) : (
            <div className="divide-y">
              {hospital.users.map((user: { id: string; fullName: string | null; role: string | null; isSuperAdmin: boolean }) => (
                <div key={user.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{user.fullName || `User ${user.id.slice(0, 8)}`}</p>
                    <p className="text-sm text-muted-foreground">{user.role || 'No role'}</p>
                  </div>
                  {user.isSuperAdmin && (
                    <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                      Super Admin
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
