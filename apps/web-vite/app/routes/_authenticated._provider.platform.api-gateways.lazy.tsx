import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PlatformOperationsWorklist,
  StatusPill,
  type PlatformOperationsColumn,
} from "@/components/platform/PlatformOperationsWorklist";
import {
  platformAPIGatewaysQueryOptions,
  type PlatformAPIGateway,
} from "@/lib/server-fns/platform-operations";

export const Route = createLazyFileRoute("/_authenticated/_provider/platform/api-gateways")({
  component: ApiGatewaysRoute,
});

function ApiGatewaysRoute() {
  const query = useQuery(platformAPIGatewaysQueryOptions());

  return (
    <PlatformOperationsWorklist
      title="API gateways"
      description="Review gateway versions, endpoints, auth type, rate limits, timeout, and retry settings."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No API gateway records found for this tenant."
    />
  );
}

const columns: PlatformOperationsColumn<PlatformAPIGateway>[] = [
  { key: "gateway_name", label: "Gateway", render: (item) => <span className="font-medium">{item.gateway_name}</span> },
  { key: "gateway_version", label: "Version", render: (item) => item.gateway_version ?? "-" },
  { key: "auth_type", label: "Auth", render: (item) => item.auth_type ?? "-" },
  { key: "rate_limit_requests", label: "Rate limit", align: "right", render: (item) => `${item.rate_limit_requests}/${item.rate_limit_window_seconds}s` },
  { key: "timeout_seconds", label: "Timeout", align: "right", render: (item) => `${item.timeout_seconds}s` },
  { key: "retry_count", label: "Retries", align: "right", render: (item) => item.retry_count },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
