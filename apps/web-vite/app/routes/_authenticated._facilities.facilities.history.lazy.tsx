import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { FacilitiesHistoryTable } from "../components/tables/facilities-history-table";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/history")({
  component: FacilitiesHistoryPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesHistoryPage() {
  return <FacilitiesHistoryTable />;
}
