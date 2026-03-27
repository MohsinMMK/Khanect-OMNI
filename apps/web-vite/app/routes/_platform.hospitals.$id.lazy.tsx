import { createLazyFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformHospitalDetailQueryOptions } from '../../lib/server-fns/platform'
import { Card, CardContent, CardHeader, CardTitle } from '@khanect/ui/components/ui/card'
import { Button } from '@khanect/ui/components/ui/button'
import { Badge } from '@khanect/ui/components/ui/badge'
import { ArrowLeft, Buildings, Users, Pencil, Power } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/hospitals/$id')({
  component: PlatformHospitalDetailPage,
})

function PlatformHospitalDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { data: hospital } = useSuspenseQuery(
    platformHospitalDetailQueryOptions(id),
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate({ to: '/platform/hospitals' })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {hospital.name}
              </h1>
              <Badge variant={hospital.isActive ? 'default' : 'secondary'}>
                {hospital.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="text-muted-foreground">@{hospital.slug}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Power className="h-4 w-4" />
            {hospital.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button className="gap-2">
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Plan Type</CardTitle>
            <Buildings className="h-4 w-4 text-muted-foreground" weight="duotone" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{hospital.planType}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" weight="duotone" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hospital.userCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Created</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">
              {new Date(hospital.insertedAt).toLocaleDateString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hospital Users</CardTitle>
        </CardHeader>
        <CardContent>
          {hospital.users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No users assigned</p>
          ) : (
            <div className="divide-y">
              {hospital.users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="font-medium">
                      {user.fullName || `User ${user.id.slice(0, 8)}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {user.role || 'No role'}
                    </p>
                  </div>
                  {user.isSuperAdmin && (
                    <Badge variant="secondary">Super Admin</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
