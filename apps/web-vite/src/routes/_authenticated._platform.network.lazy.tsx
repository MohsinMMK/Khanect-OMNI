import { createLazyFileRoute } from "@tanstack/react-router"
import { ContentSkeleton } from "../components/shell/ContentSkeleton"
import { useSuspenseQuery } from "@tanstack/react-query"
import { Network } from "@/components/icons/phosphor"
import {
  networkOccupancyQueryOptions,
  networkRevenueQueryOptions,
  networkSatisfactionQueryOptions,
} from "@/lib/server-fns/network"
import { NetworkOccupancyChart } from "@/components/network/NetworkOccupancyChart"
import { NetworkRevenueTable } from "@/components/network/NetworkRevenueTable"
import { NetworkSatisfactionChart } from "@/components/network/NetworkSatisfactionChart"

export const Route = createLazyFileRoute("/_authenticated/_platform/network")({
  component: NetworkDashboardPage,
  pendingComponent: ContentSkeleton,
})

function NetworkDashboardPage() {
  const { data: occupancy } = useSuspenseQuery(networkOccupancyQueryOptions)
  const { data: revenue } = useSuspenseQuery(networkRevenueQueryOptions)
  const { data: satisfaction } = useSuspenseQuery(networkSatisfactionQueryOptions)

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Network className="size-4" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Network Dashboard</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Multi-hospital network overview
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <NetworkOccupancyChart data={occupancy} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <NetworkRevenueTable data={revenue} />
        <NetworkSatisfactionChart data={satisfaction} />
      </div>
    </div>
  )
}
