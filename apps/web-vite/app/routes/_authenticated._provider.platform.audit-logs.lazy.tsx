import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PlatformOperationsWorklist,
  StatusPill,
  formatPlatformDate,
  type PlatformOperationsColumn,
} from "@/components/platform/PlatformOperationsWorklist";
import {
  platformAuditLogsQueryOptions,
  type PlatformAuditLog,
} from "@/lib/server-fns/platform-operations";

export const Route = createLazyFileRoute("/_authenticated/_provider/platform/audit-logs")({
  component: AuditLogsRoute,
});

function AuditLogsRoute() {
  const query = useQuery(platformAuditLogsQueryOptions());

  return (
    <PlatformOperationsWorklist
      title="Audit logs"
      description="Review platform actions, resources, outcomes, source IP, and error messages."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No platform audit logs found for this tenant."
    />
  );
}

const columns: PlatformOperationsColumn<PlatformAuditLog>[] = [
  { key: "action", label: "Action", render: (item) => <span className="font-medium">{item.action}</span> },
  { key: "resource_type", label: "Resource", render: (item) => item.resource_type ?? "-" },
  { key: "resource_id", label: "Resource ID", render: (item) => item.resource_id ?? "-" },
  { key: "ip_address", label: "IP", render: (item) => item.ip_address ?? "-" },
  { key: "success", label: "Outcome", render: (item) => <StatusPill value={item.success === false ? "failed" : "success"} /> },
  { key: "created_at", label: "Created", render: (item) => formatPlatformDate(item.created_at) },
];
