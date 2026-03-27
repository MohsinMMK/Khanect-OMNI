import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformUsersQueryOptions } from '../lib/server-fns/platform'
import { Users, Plus, MagnifyingGlass, Building } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/platform/users')({
  component: PlatformUsersPage,
})

function PlatformUsersPage() {
  const { data: users } = useSuspenseQuery(platformUsersQueryOptions)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-muted-foreground mt-1">
            Manage users across all tenants
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input 
          type="text"
          placeholder="Search users..." 
          className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm"
        />
      </div>

      {users.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 shadow-sm">
          <div className="flex flex-col items-center justify-center">
            <Users className="h-12 w-12 text-muted-foreground/50 mb-4" weight="duotone" />
            <h3 className="text-lg font-semibold">No users</h3>
            <p className="text-sm text-muted-foreground mt-1">
              No users have been added yet.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="p-6 border-b">
            <h3 className="text-base font-semibold">All Users ({users.length})</h3>
          </div>
          <div className="p-6">
            <div className="divide-y">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                      {user.fullName
                        ? user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                        : user.id.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{user.fullName || `User ${user.id.slice(0, 8)}`}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{user.role || 'No role'}</span>
                        {user.tenantId && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <Building className="h-3 w-3" />
                              {user.tenantId.slice(0, 8)}...
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {user.isSuperAdmin && (
                      <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                        Super Admin
                      </span>
                    )}
                    <button className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted">
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
