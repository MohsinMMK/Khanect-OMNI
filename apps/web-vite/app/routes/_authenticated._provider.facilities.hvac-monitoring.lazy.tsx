import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  FacilitiesOperationsWorklist,
  StatusPill,
  formatFacilitiesDate,
  type FacilitiesOperationsColumn,
} from "@/components/facilities/FacilitiesOperationsWorklist";
import {
  facilitiesHvacMonitoringQueryOptions,
  type FacilitiesHvacMonitoring,
} from "@/lib/server-fns/facilities";

export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/hvac-monitoring")({
  component: HvacMonitoringRoute,
});

function HvacMonitoringRoute() {
  const query = useQuery(facilitiesHvacMonitoringQueryOptions());

  return (
    <FacilitiesOperationsWorklist
      title="HVAC monitoring"
      description="Review zone temperature, humidity, AQI, filter condition, and service dates."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No HVAC monitoring records found for this tenant."
    />
  );
}

const columns: FacilitiesOperationsColumn<FacilitiesHvacMonitoring>[] = [
  { key: "zone_name", label: "Zone", render: (item) => <span className="font-medium">{item.zone_name}</span> },
  { key: "temperature", label: "Temp", align: "right", render: (item) => formatMetric(item.temperature, "C") },
  { key: "humidity", label: "Humidity", align: "right", render: (item) => formatMetric(item.humidity, "%") },
  { key: "air_quality_index", label: "AQI", align: "right", render: (item) => item.air_quality_index ?? "-" },
  { key: "filter_status", label: "Filter", render: (item) => item.filter_status ?? "-" },
  { key: "next_service_due", label: "Next service", render: (item) => formatFacilitiesDate(item.next_service_due) },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];

function formatMetric(value: number | undefined, suffix: string) {
  return typeof value === "number" ? `${value}${suffix}` : "-";
}
