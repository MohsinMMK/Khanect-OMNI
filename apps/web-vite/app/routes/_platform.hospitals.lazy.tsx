import { createLazyFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformHospitalsQueryOptions } from '../lib/server-fns/platform'
import { Card, CardContent, CardHeader, CardTitle } from '@khanect/ui/components/ui/card'
import { Button } from '@khanect/ui/components/ui/button'
import { Badge } from '@khanect/ui/components/ui/badge'
import { Buildings, Plus, Users } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/hospitals')({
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
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Hospital
        </Button>
      </div>

      {hospitals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Buildings className="h-12 w-12 text-muted-foreground/50 mb-4" weight="duotone" />
            <h3 className="text-lg font-semibold">No hospitals</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add the first hospital to the platform.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {hospitals.map((hospital) => (
            <Card key={hospital.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{hospital.name}</CardTitle>
                  <Badge variant={hospital.isActive ? 'default' : 'secondary'}>
                    {hospital.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">@{hospital.slug}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {hospital.userCount} users
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {hospital.planType}
                  </Badge>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(hospital.insertedAt).toLocaleDateString()}
                  </span>
                  <Link
                    to="/platform/hospitals/$id"
                    params={{ id: hospital.id }}
                    className="text-sm text-primary hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
