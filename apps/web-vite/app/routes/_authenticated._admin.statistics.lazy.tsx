import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { statisticsOverviewQueryOptions } from '../lib/server-fns/statistics'
import { useTenantContext } from '../hooks/useTenantContext'

export const Route = createLazyFileRoute('/_authenticated/_admin/statistics')({
  component: StatisticsPage,
})

function StatisticsPage() {
  const { tenantId } = useTenantContext()
  const { data } = useSuspenseQuery(statisticsOverviewQueryOptions(tenantId))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Statistics</h1>
        <p className="text-muted-foreground mt-1">
          Hospital operational statistics and KPIs
        </p>
      </div>

      {data.warning && (
        <div className="rounded-lg bg-yellow-50 p-4 text-yellow-800">
          {data.warning}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={data.patientCount}
          trend="+12%"
          trendUp={true}
        />
        <StatCard
          title="Today's Appointments"
          value={data.appointmentsTodayCount}
          trend="+5%"
          trendUp={true}
        />
        <StatCard
          title="Staff on Duty"
          value={data.staffCount}
          trend="0%"
          trendUp={null}
        />
        <StatCard
          title="Monthly Revenue"
          value={data.revenueThisMonth ? `₹${(data.revenueThisMonth / 1000).toFixed(1)}k` : 'N/A'}
          trend="-3%"
          trendUp={false}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Department Overview</h3>
          <p className="text-sm text-muted-foreground">
            Department statistics will be displayed here.
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Recent Activity</h3>
          <p className="text-sm text-muted-foreground">
            Recent hospital activity will be displayed here.
          </p>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  trend,
  trendUp,
}: {
  title: string
  value: string | number
  trend: string
  trendUp: boolean | null
}) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <p className="text-sm text-muted-foreground">{title}</p>
      <div className="flex items-baseline gap-2 mt-2">
        <p className="text-3xl font-bold">{value}</p>
        <span
          className={`text-xs font-medium ${
            trendUp === true
              ? 'text-green-600'
              : trendUp === false
              ? 'text-red-600'
              : 'text-muted-foreground'
          }`}
        >
          {trend}
        </span>
      </div>
    </div>
  )
}
