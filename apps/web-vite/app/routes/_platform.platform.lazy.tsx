import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { platformOverviewQueryOptions } from '../lib/server-fns/platform'
import { PlatformHospitalsTable } from '../components/tables/platform-hospitals-table'
import { Buildings, Users, Building, TrendUp } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/platform')({
  component: PlatformOverviewPage,
})

function PlatformOverviewPage() {
  const { data: stats } = useSuspenseQuery(platformOverviewQueryOptions)

  const statCards = [
    {
      title: 'Total Hospitals',
      value: stats.totalHospitals,
      icon: Buildings,
      description: 'Across all tenants',
    },
    {
      title: 'Active Hospitals',
      value: stats.activeHospitals,
      icon: Building,
      description: 'Currently operational',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      description: 'Non-admin users',
    },
    {
      title: 'New This Month',
      value: stats.newThisMonth,
      icon: TrendUp,
      description: 'Hospitals added',
    },
  ]

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Overview</h1>
        <p className="text-muted-foreground mt-1">
          Cross-tenant statistics and system health
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">{stat.title}</p>
              <stat.icon className="h-4 w-4 text-muted-foreground" weight="duotone" />
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <PlatformHospitalsTable variant="summary" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-base font-semibold mb-4">Quick Actions</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Manage hospitals and users across the platform
          </p>
          <div className="flex gap-4">
            <a href="/platform/hospitals" className="text-sm text-primary hover:underline">
              View Hospitals →
            </a>
            <a href="/platform/users" className="text-sm text-primary hover:underline">
              View Users →
            </a>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-base font-semibold mb-4">System Status</h3>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-sm">All systems operational</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Platform running normally across all regions
          </p>
        </div>
      </div>
    </div>
  )
}
