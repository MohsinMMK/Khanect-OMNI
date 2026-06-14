import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  PlatformOperationsWorklist,
  StatusPill,
  type PlatformOperationsColumn,
} from "@/components/platform/PlatformOperationsWorklist";
import {
  platformFeatureFlagsQueryOptions,
  type PlatformFeatureFlag,
} from "@/lib/server-fns/platform-operations";

export const Route = createLazyFileRoute("/_authenticated/_provider/platform/feature-flags")({
  component: FeatureFlagsRoute,
});

function FeatureFlagsRoute() {
  const query = useQuery(platformFeatureFlagsQueryOptions());

  return (
    <PlatformOperationsWorklist
      title="Feature flags"
      description="Review feature keys, default values, rollout percentage, enabled state, and status."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No feature flags found for this tenant."
    />
  );
}

const columns: PlatformOperationsColumn<PlatformFeatureFlag>[] = [
  { key: "flag_name", label: "Flag", render: (item) => <span className="font-medium">{item.flag_name}</span> },
  { key: "flag_key", label: "Key", render: (item) => item.flag_key },
  { key: "default_value", label: "Default", render: (item) => item.default_value ?? "-" },
  { key: "rollout_percentage", label: "Rollout", align: "right", render: (item) => `${item.rollout_percentage}%` },
  { key: "enabled", label: "Enabled", render: (item) => (item.enabled ? "Yes" : "No") },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
