import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PlatformOperationsWorklist,
  StatusPill,
  formatPlatformDate,
  type PlatformOperationsColumn,
} from "@/components/platform/PlatformOperationsWorklist";
import {
  platformServiceHealthQueryOptions,
  type PlatformServiceHealth,
} from "@/lib/server-fns/platform-operations";

export const Route = createLazyFileRoute("/_authenticated/_provider/platform/service-health")({
  component: ServiceHealthRoute,
});

function ServiceHealthRoute() {
  const query = useQuery(platformServiceHealthQueryOptions());

  return (
    <PlatformOperationsWorklist
      title="Service health"
      description="Review service status, uptime, response time, incident count, and last check."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No platform service health records found for this tenant."
    />
  );
}

const columns: PlatformOperationsColumn<PlatformServiceHealth>[] = [
  { key: "service_name", label: "Service", render: (item) => <span className="font-medium">{item.service_name}</span> },
  { key: "service_version", label: "Version", render: (item) => item.service_version ?? "-" },
  { key: "uptime_percentage", label: "Uptime", align: "right", render: (item) => formatPercent(item.uptime_percentage) },
  { key: "avg_response_time_ms", label: "Avg response", align: "right", render: (item) => formatMs(item.avg_response_time_ms) },
  { key: "incident_count", label: "Incidents", align: "right", render: (item) => item.incident_count },
  { key: "last_checked_at", label: "Last checked", render: (item) => formatPlatformDate(item.last_checked_at) },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];

function formatPercent(value?: number) {
  return typeof value === "number" ? `${value.toFixed(2)}%` : "-";
}

function formatMs(value?: number) {
  return typeof value === "number" ? `${value} ms` : "-";
}
