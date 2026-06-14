import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  FacilitiesOperationsWorklist,
  StatusPill,
  type FacilitiesOperationsColumn,
} from "@/components/facilities/FacilitiesOperationsWorklist";
import {
  facilitiesHousekeepingRosterQueryOptions,
  type FacilitiesHousekeepingRoster,
} from "@/lib/server-fns/facilities";

export const Route = createLazyFileRoute(
  "/_authenticated/_provider/facilities/housekeeping-roster",
)({
  component: HousekeepingRosterRoute,
});

function HousekeepingRosterRoute() {
  const query = useQuery(facilitiesHousekeepingRosterQueryOptions());

  return (
    <FacilitiesOperationsWorklist
      title="Housekeeping roster"
      description="Review assigned floors, ward coverage, shifts, and staff availability."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No housekeeping roster entries found for this tenant."
    />
  );
}

const columns: FacilitiesOperationsColumn<FacilitiesHousekeepingRoster>[] = [
  { key: "staff_name", label: "Staff", render: (item) => <span className="font-medium">{item.staff_name}</span> },
  { key: "designation", label: "Designation", render: (item) => item.designation },
  { key: "shift", label: "Shift", render: (item) => item.shift },
  { key: "assigned_floor", label: "Floor", render: (item) => item.assigned_floor ?? "-" },
  { key: "assigned_wards", label: "Wards", render: (item) => item.assigned_wards.join(", ") || "-" },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
