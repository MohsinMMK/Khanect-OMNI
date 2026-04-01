import { createLazyFileRoute } from "@tanstack/react-router";
import { FacilitiesHistoryTable } from "../components/tables/facilities-history-table";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/history")({
  component: FacilitiesHistoryPage,
});

function FacilitiesHistoryPage() {
  return <FacilitiesHistoryTable />;
}
