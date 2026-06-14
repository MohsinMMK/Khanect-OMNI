import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PlatformOperationsWorklist,
  StatusPill,
  formatPlatformDate,
  type PlatformOperationsColumn,
} from "@/components/platform/PlatformOperationsWorklist";
import {
  platformWebhooksQueryOptions,
  type SafePlatformWebhook,
} from "@/lib/server-fns/platform-operations";

export const Route = createLazyFileRoute("/_authenticated/_provider/platform/webhooks")({
  component: WebhooksRoute,
});

function WebhooksRoute() {
  const query = useQuery(platformWebhooksQueryOptions());

  return (
    <PlatformOperationsWorklist
      title="Webhooks"
      description="Review event routing, delivery method, retry policy, timeout, and delivery counts."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No webhooks found for this tenant."
    />
  );
}

const columns: PlatformOperationsColumn<SafePlatformWebhook>[] = [
  { key: "webhook_name", label: "Webhook", render: (item) => <span className="font-medium">{item.webhook_name}</span> },
  { key: "event_type", label: "Event", render: (item) => item.event_type },
  { key: "http_method", label: "Method", render: (item) => item.http_method ?? "POST" },
  { key: "max_retries", label: "Retries", align: "right", render: (item) => item.max_retries },
  { key: "timeout_seconds", label: "Timeout", align: "right", render: (item) => `${item.timeout_seconds}s` },
  { key: "success_count", label: "Success", align: "right", render: (item) => item.success_count },
  { key: "failure_count", label: "Failed", align: "right", render: (item) => item.failure_count },
  { key: "last_triggered_at", label: "Last triggered", render: (item) => formatPlatformDate(item.last_triggered_at) },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
