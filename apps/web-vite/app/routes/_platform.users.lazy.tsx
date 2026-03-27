import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformUsersQueryOptions } from '../lib/server-fns/platform'
import { Card, CardContent, CardHeader, CardTitle } from '@khanect/ui/components/ui/card'
import { Button } from '@khanect/ui/components/ui/button'
import { Badge } from '@khanect/ui/components/ui/badge'
import { Input } from '@khanect/ui/components/ui/input'
import { Users, Plus, Search, Building } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/users')({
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
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search users..." className="pl-10" />
      </div>

      {users.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground/50 mb-4" weight="duotone" />
            <h3 className="text-lg font-semibold">No users</h3>
            <p className="text-sm text-muted-foreground mt-1">
              No users have been added yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Users ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                      {user.fullName
                        ? user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                        : user.id.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">
                        {user.fullName || `User ${user.id.slice(0, 8)}`}
                      </p>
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
                      <Badge variant="secondary">Super Admin</Badge>
                    )}
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
