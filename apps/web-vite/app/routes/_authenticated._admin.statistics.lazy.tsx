import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createLazyFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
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

export const Route = createLazyFileRoute("/_authenticated/_admin/statistics")({
  component: StatisticsPage,
  pendingComponent: ContentSkeleton,
});

export function StatisticsPage() {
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
        <Card>
          <CardHeader>
            <CardTitle>Statistics & Reports</CardTitle>
            <CardDescription>A tenant-wide reporting workspace for operational personas, department activity, finance, and compliance.</CardDescription>
          </CardHeader>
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

  return (
    <StatisticsReportsDashboard
      data={reportData}
      filters={filters}
      exportHistory={exportHistory}
      onFiltersChange={setFilters}
      onRefresh={() => setFilters((current) => ({ ...current }))}
      onExport={() => void handleExport()}
      isExporting={isExporting}
    />
  );
}
