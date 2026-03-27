import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { statisticsOverviewQueryOptions } from '../lib/server-fns/statistics'
import { useTenantContext } from '../hooks/useTenantContext'

export const Route = createLazyFileRoute('/_authenticated/_admin/analytics')({
  component: AnalyticsPage,
})

function AnalyticsPage() {
  const { tenantId } = useTenantContext()
  const { data } = useSuspenseQuery(statisticsOverviewQueryOptions(tenantId))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Hospital performance metrics and insights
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
          description="Registered patients"
        />
        <StatCard
          title="Appointments Today"
          value={data.appointmentsTodayCount}
          description="Scheduled appointments"
        />
        <StatCard
          title="Staff Members"
          value={data.staffCount}
          description="Active staff"
        />
        <StatCard
          title="Revenue This Month"
          value={data.revenueThisMonth ? `₹${data.revenueThisMonth.toFixed(2)}` : 'N/A'}
          description={data.revenueThisMonth ? 'Total revenue' : 'No data available'}
        />
      </div>

      <div className="rounded-xl border bg-card p-8 shadow-sm">
        <div className="flex flex-col items-center justify-center text-center">
          <h3 className="text-lg font-semibold mb-2">Advanced Analytics</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Detailed analytics dashboards with charts, trends, and reports will be available here.
          </p>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, description }: { title: string; value: string | number; description: string }) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
    </div>
  )
}
