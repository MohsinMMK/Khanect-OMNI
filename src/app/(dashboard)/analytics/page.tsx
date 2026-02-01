import { Suspense } from "react"
import { AppShell } from "@/components/layout/AppShell"
import { AnalyticsLayout } from "@/components/layout/AnalyticsLayout"
import { DateRangeFilter } from "@/components/dashboard/analytics/DateRangeFilter"
import { ExportTools } from "@/components/dashboard/analytics/ExportTools"
import { Skeleton } from "@/components/ui/skeleton"
import { MetricCard } from "@/components/dashboard/analytics/MetricCard"
import { 
  OccupancyTrendChart, 
  DepartmentDistributionChart, 
  FinancialComparisonChart 
} from "@/components/dashboard/analytics/AnalyticsCharts"

export default function AnalyticsPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              Analytics & Insights
            </h1>
            <p className="text-neutral-500">
              Monitor key performance indicators and hospital trends.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DateRangeFilter />
            <div className="h-6 w-px bg-neutral-300 mx-2 hidden sm:block" />
            <ExportTools />
          </div>
        </header>

        <AnalyticsLayout>
             {/* Key Metrics */}
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard title="Total Revenue" value="$425.2k" trend={12} />
                <MetricCard title="Avg Occupancy" value="78%" trend={-2} />
                <MetricCard title="Patient Visits" value="1,240" trend={8} />
                <MetricCard title="Avg Wait Time" value="14m" trend={-15} trendLabel="improvement" />
             </div>

             {/* Main Chart Grid */}
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-6">
                <div className="lg:col-span-4">
                    <OccupancyTrendChart 
                       title="Occupancy Trends" 
                       description="Daily bed utilization over the last 14 days" 
                       className="h-full"
                    />
                </div>
                <div className="lg:col-span-3">
                    <DepartmentDistributionChart 
                       title="Admissions by Dept" 
                       description="Distribution of patient admissions"
                       className="h-full"
                    />
                </div>
             </div>

             <div className="mt-6">
                <FinancialComparisonChart 
                    title="Financial Performance" 
                    description="Revenue vs Expenses (YTD)"
                    className="w-full"
                />
             </div>
        </AnalyticsLayout>
      </div>
    </AppShell>
  )
}
