import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PlatformOperationsWorklist,
  StatusPill,
  formatPlatformDate,
  type PlatformOperationsColumn,
} from "@/components/platform/PlatformOperationsWorklist";
import {
  platformRateLimitsQueryOptions,
  type PlatformRateLimit,
} from "@/lib/server-fns/platform-operations";

export const Route = createLazyFileRoute("/_authenticated/_provider/platform/rate-limits")({
  component: RateLimitsRoute,
});

function RateLimitsRoute() {
  const query = useQuery(platformRateLimitsQueryOptions());

  return (
    <PlatformOperationsWorklist
      title="Rate limits"
      description="Review request windows, burst size, scope, current usage, and reset time."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No rate limit records found for this tenant."
    />
  );
}

const columns: PlatformOperationsColumn<PlatformRateLimit>[] = [
  { key: "limit_name", label: "Limit", render: (item) => <span className="font-medium">{item.limit_name}</span> },
  { key: "limit_type", label: "Type", render: (item) => item.limit_type ?? "-" },
  { key: "max_requests", label: "Max", align: "right", render: (item) => item.max_requests },
  { key: "window_seconds", label: "Window", align: "right", render: (item) => `${item.window_seconds}s` },
  { key: "burst_size", label: "Burst", align: "right", render: (item) => item.burst_size },
  { key: "current_usage", label: "Usage", align: "right", render: (item) => item.current_usage },
  { key: "reset_at", label: "Reset", render: (item) => formatPlatformDate(item.reset_at) },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
