import { AppShell } from "@/components/shared/layout/AppShell"
import { AnalyticsLayout } from "@/components/shared/layout/AnalyticsLayout"
import { DateRangeFilter } from "@/features/dashboard/components/analytics/DateRangeFilter"
import { ExportTools } from "@/features/dashboard/components/analytics/ExportTools"
import { MetricCard } from "@/features/dashboard/components/analytics/MetricCard"
import { 
  OccupancyTrendChart, 
  DepartmentDistributionChart, 
  FinancialComparisonChart 
} from "@/features/dashboard/components/analytics/AnalyticsCharts"

export default function AnalyticsPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Analytics & Insights
            </h1>
            <p className="text-muted-foreground">
              Monitor key performance indicators and hospital trends.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DateRangeFilter />
            <div className="h-6 w-px bg-border mx-2 hidden sm:block" />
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
