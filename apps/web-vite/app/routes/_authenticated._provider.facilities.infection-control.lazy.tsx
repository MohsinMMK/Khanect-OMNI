import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  FacilitiesOperationsWorklist,
  StatusPill,
  formatFacilitiesDate,
  type FacilitiesOperationsColumn,
} from "@/components/facilities/FacilitiesOperationsWorklist";
import {
  facilitiesInfectionControlQueryOptions,
  type FacilitiesInfectionControl,
} from "@/lib/server-fns/facilities";

export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/infection-control")({
  component: InfectionControlRoute,
});

function InfectionControlRoute() {
  const query = useQuery(facilitiesInfectionControlQueryOptions());

  return (
    <FacilitiesOperationsWorklist
      title="Infection control"
      description="Review isolation cleaning, cleaning agents, swab results, and room readiness."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No infection control records found for this tenant."
    />
  );
}

const columns: FacilitiesOperationsColumn<FacilitiesInfectionControl>[] = [
  { key: "room_number", label: "Room", render: (item) => <span className="font-medium">{item.room_number}</span> },
  { key: "isolation_type", label: "Isolation", render: (item) => item.isolation_type },
  { key: "cleaning_agent", label: "Agent", render: (item) => item.cleaning_agent ?? "-" },
  { key: "cleaning_date", label: "Cleaned", render: (item) => formatFacilitiesDate(item.cleaning_date) },
  { key: "swab_result", label: "Swab", render: (item) => item.swab_result ?? "-" },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
