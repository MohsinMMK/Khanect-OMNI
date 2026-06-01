import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowsClockwise, Brain } from "@/components/icons/hugeicons";
import { useQueryClient } from "@tanstack/react-query";
import {
  bedOccupancyForecastQueryOptions,
  revenueLeakageQueryOptions,
  voiceEscalationMetricsQueryOptions,
} from "@/lib/server-fns/analytics";
import { BedOccupancyForecastPanel } from "@/components/analytics/BedOccupancyForecast";
import { RevenueLeakagePanel } from "@/components/analytics/RevenueLeakagePanel";
import { VoiceEscalationMetricsPanel } from "@/components/analytics/VoiceEscalationMetrics";
import { Button } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_admin/ai-insights")({
  component: AIInsightsPage,
  pendingComponent: ContentSkeleton,
});

function AIInsightsPage() {
  const queryClient = useQueryClient();
  const { data: forecast } = useSuspenseQuery(bedOccupancyForecastQueryOptions);
  const { data: revenueLeakage } = useSuspenseQuery(revenueLeakageQueryOptions);
  const { data: voiceMetrics } = useSuspenseQuery(voiceEscalationMetricsQueryOptions);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: bedOccupancyForecastQueryOptions.queryKey });
    queryClient.invalidateQueries({ queryKey: revenueLeakageQueryOptions.queryKey });
    queryClient.invalidateQueries({ queryKey: voiceEscalationMetricsQueryOptions.queryKey });
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Brain className="size-4" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">AI Insights</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Predictive analytics and operational intelligence
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={handleRefresh}>
          <ArrowsClockwise data-icon="inline-start" />
          Refresh
        </Button>
      </div>

      {/* Analytics Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Bed occupancy forecast - takes 2 columns on large screens */}
        <div className="lg:col-span-2">
          <BedOccupancyForecastPanel data={forecast} />
        </div>

        {/* Revenue leakage + Voice metrics stacked */}
        <div className="flex flex-col gap-4">
          <RevenueLeakagePanel data={revenueLeakage} />
          <VoiceEscalationMetricsPanel data={voiceMetrics} />
        </div>
      </div>
    </div>
  );
}
