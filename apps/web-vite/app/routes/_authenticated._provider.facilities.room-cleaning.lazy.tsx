import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  FacilitiesOperationsWorklist,
  StatusPill,
  formatFacilitiesDate,
  type FacilitiesOperationsColumn,
} from "@/components/facilities/FacilitiesOperationsWorklist";
import {
  facilitiesRoomCleaningQueryOptions,
  type FacilitiesRoomCleaning,
} from "@/lib/server-fns/facilities";

export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/room-cleaning")({
  component: RoomCleaningRoute,
});

function RoomCleaningRoute() {
  const query = useQuery(facilitiesRoomCleaningQueryOptions());

  return (
    <FacilitiesOperationsWorklist
      title="Room cleaning"
      description="Track room cleaning work after discharge, isolation turnover, and routine service."
      rows={query.data?.data ?? []}
      columns={columns}
      isLoading={query.isLoading}
      error={query.error}
      emptyText="No room cleaning records found for this tenant."
    />
  );
}

const columns: FacilitiesOperationsColumn<FacilitiesRoomCleaning>[] = [
  { key: "room_number", label: "Room", render: (item) => <span className="font-medium">{item.room_number}</span> },
  { key: "ward", label: "Ward", render: (item) => item.ward ?? "-" },
  { key: "cleaning_type", label: "Type", render: (item) => item.cleaning_type },
  { key: "cleaning_start", label: "Started", render: (item) => formatFacilitiesDate(item.cleaning_start) },
  { key: "cleaning_end", label: "Completed", render: (item) => formatFacilitiesDate(item.cleaning_end) },
  { key: "status", label: "Status", render: (item) => <StatusPill value={item.status} /> },
];
