import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { FacilitiesHistoryTable } from "../components/tables/facilities-history-table";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/history")({
  component: FacilitiesHistoryPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesHistoryPage() {
  return (
    <PageSurface>
      <PageHeader
        title="History"
        description="Completed work with searchable, sortable history and a compact card fallback."
      />
      <FacilitiesHistoryTable />
    </PageSurface>
  );
}
