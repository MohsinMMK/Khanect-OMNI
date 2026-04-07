import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createLazyFileRoute } from "@tanstack/react-router";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, buttonVariants } from "@khanect/ui";
import { StatisticsReportsDashboard, type StatisticsReportFilters } from "../components/statistics/StatisticsReportsDashboard";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  exportStatisticsReportServerFn,
  reportHistoryQueryOptions,
  statisticsKeys,
  statisticsOverviewQueryOptions,
} from "../lib/server-fns/statistics";
import { downloadStatisticsFile } from "../lib/statistics/export";
import { buildStatisticsReportData } from "../lib/statistics/reporting-view-model";

export const Route = createLazyFileRoute("/_authenticated/_admin/analytics")({
  component: AnalyticsPage,
  pendingComponent: ContentSkeleton,
});

export function AnalyticsPage() {
  const { data } = useQuery({
    ...statisticsOverviewQueryOptions,
    enabled: typeof window !== 'undefined',
  });
  const { data: exportHistory = [] } = useQuery(reportHistoryQueryOptions);
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<StatisticsReportFilters>({
    dateRange: "30d",
    persona: "all",
    department: "All departments",
  });
  const [isExporting, setIsExporting] = useState(false);

  // Handle loading state
  if (!data) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">Insight-led reporting for administrators who want the strongest movements, risks, and opportunities before drilling into the full statistics workspace.</p>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">Loading...</h3>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const reportData = buildStatisticsReportData(data, filters);
  async function handleExport() {
    setIsExporting(true);

    try {
      const result = await exportStatisticsReportServerFn({ data: filters });
      downloadStatisticsFile(result.csv, result.filename);
      await queryClient.invalidateQueries({ queryKey: statisticsKeys.history() });
    } finally {
      setIsExporting(false);
    }
  }
  const insightCards = useMemo(
    () => [
      {
        title: "Collection rate",
        value: `${data.financial.collectionRate}%`,
        detail: `${data.financial.overdueInvoiceCount} overdue invoices need review.`,
      },
      {
        title: "Operational risk",
        value: data.compliance.critical.toString(),
        detail: "Critical compliance items active in the current tenant slice.",
      },
      {
        title: "Service pressure",
        value: data.overview.openTaskCount.toString(),
        detail: `${data.overview.fulfillmentQueueCount} items currently in the fulfillment queue.`,
      },
    ],
    [data],
  );

  return (
    <div className="flex flex-col gap-6 p-6">
      <Card className="overflow-hidden border-border/70 bg-gradient-to-br from-card via-background to-muted/30">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Executive view</Badge>
              <Badge variant="outline">Shared reporting contract</Badge>
            </div>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-3xl tracking-tight">Analytics</CardTitle>
              <CardDescription className="max-w-3xl text-sm">
                Insight-led reporting for administrators who want the strongest movements, risks, and opportunities before drilling into the full statistics workspace.
              </CardDescription>
            </div>
          </div>

          <Link to="/statistics" className={buttonVariants({ variant: "outline" })}>
            Open Detailed Reports
          </Link>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {insightCards.map((card) => (
            <div key={card.title} className="rounded-2xl border border-border/60 bg-background/80 px-4 py-4">
              <p className="text-sm text-muted-foreground">{card.title}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight">{card.value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{card.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <StatisticsReportsDashboard
        data={reportData}
        filters={filters}
        exportHistory={exportHistory}
        onFiltersChange={setFilters}
        onExport={() => void handleExport()}
        isExporting={isExporting}
        title="Analytics Deep Dive"
        description="Use the same tenant-safe reporting feed to inspect trend movement, persona performance, and operational pressure without switching contexts."
      />
    </div>
  );
}
