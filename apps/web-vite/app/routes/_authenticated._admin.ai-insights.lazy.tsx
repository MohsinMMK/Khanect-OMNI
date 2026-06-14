import { Suspense } from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowsClockwise } from "@/components/icons/hugeicons";
import { useQueryClient } from "@tanstack/react-query";
import {
  bedOccupancyForecastQueryOptions,
  revenueLeakageQueryOptions,
  voiceEscalationMetricsQueryOptions,
} from "@/lib/server-fns/analytics";
import { BedOccupancyForecastPanel } from "@/components/analytics/BedOccupancyForecast";
import { RevenueLeakagePanel } from "@/components/analytics/RevenueLeakagePanel";
import { VoiceEscalationMetricsPanel } from "@/components/analytics/VoiceEscalationMetrics";
import { Button, Skeleton } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/ai-insights")({
  component: AIInsightsPage,
  pendingComponent: ContentSkeleton,
});

function AIInsightsPage() {
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: bedOccupancyForecastQueryOptions.queryKey });
    queryClient.invalidateQueries({ queryKey: revenueLeakageQueryOptions.queryKey });
    queryClient.invalidateQueries({ queryKey: voiceEscalationMetricsQueryOptions.queryKey });
  };

  return (
    <PageSurface>
      <PageHeader
        title="AI Insights"
        description="Predictive analytics and operational intelligence"
        actions={
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleRefresh}>
            <ArrowsClockwise data-icon="inline-start" />
            Refresh
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-80 rounded-4xl lg:col-span-2" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-36 rounded-4xl" />
              <Skeleton className="h-36 rounded-4xl" />
            </div>
          </div>
        }
      >
        <AIInsightsPanels />
      </Suspense>
    </PageSurface>
  );
}

function AIInsightsPanels() {
  const { data: forecast } = useSuspenseQuery(bedOccupancyForecastQueryOptions);
  const { data: revenueLeakage } = useSuspenseQuery(revenueLeakageQueryOptions);
  const { data: voiceMetrics } = useSuspenseQuery(voiceEscalationMetricsQueryOptions);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <BedOccupancyForecastPanel data={forecast} />
      </div>

      <div className="flex flex-col gap-4">
        <RevenueLeakagePanel data={revenueLeakage} />
        <VoiceEscalationMetricsPanel data={voiceMetrics} />
      </div>
    </div>
  );
}
