import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Network } from "@/components/icons/hugeicons";
import {
  networkOccupancyQueryOptions,
  networkRevenueQueryOptions,
  networkSatisfactionQueryOptions,
} from "@/lib/server-fns/network";
import { NetworkOccupancyChart } from "@/components/network/NetworkOccupancyChart";
import { NetworkRevenueTable } from "@/components/network/NetworkRevenueTable";
import { NetworkSatisfactionChart } from "@/components/network/NetworkSatisfactionChart";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_platform/network")({
  component: NetworkDashboardPage,
  pendingComponent: ContentSkeleton,
});

function NetworkDashboardPage() {
  const { data: occupancy } = useSuspenseQuery(networkOccupancyQueryOptions());
  const { data: revenue } = useSuspenseQuery(networkRevenueQueryOptions());
  const { data: satisfaction } = useSuspenseQuery(networkSatisfactionQueryOptions());

  return (
    <PageSurface>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Network className="size-4" />
            </span>
            Network Dashboard
          </span>
        }
        description="Multi-hospital network overview"
      />

      {/* Stats grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <NetworkOccupancyChart data={occupancy} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <NetworkRevenueTable data={revenue} />
        <NetworkSatisfactionChart data={satisfaction} />
      </div>
    </PageSurface>
  );
}
