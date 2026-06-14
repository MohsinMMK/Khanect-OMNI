import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  FacilitiesOperationsWorklist,
  StatusPill,
  formatFacilitiesDate,
  type FacilitiesOperationsColumn,
} from "@/components/facilities/FacilitiesOperationsWorklist";
import {
  facilitiesLinenManagementQueryOptions,
  type FacilitiesLinenManagement,
} from "@/lib/server-fns/facilities";

export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/linen-management")({
  component: LinenManagementRoute,
});

function LinenManagementRoute() {
  const query = useQuery(facilitiesLinenManagementQueryOptions());

  return (
    <FacilitiesOperationsWorklist
      title="Linen management"
      description="Track ward linen changes, room-level collection, quantity, and laundry status."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No linen management records found for this tenant."
    />
  );
}

const columns: FacilitiesOperationsColumn<FacilitiesLinenManagement>[] = [
  { key: "linen_type", label: "Linen", render: (item) => <span className="font-medium">{item.linen_type}</span> },
  { key: "quantity", label: "Qty", align: "right", render: (item) => item.quantity },
  { key: "ward", label: "Ward", render: (item) => item.ward ?? "-" },
  { key: "room_number", label: "Room", render: (item) => item.room_number ?? "-" },
  { key: "change_date", label: "Changed", render: (item) => formatFacilitiesDate(item.change_date) },
  { key: "laundry_status", label: "Laundry", render: (item) => <StatusPill value={item.laundry_status} /> },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
