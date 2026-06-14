import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { BedBoardPage } from "../components/facilities/BedBoardPage";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities_/beds")({
  component: FacilitiesBedsPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesBedsPage() {
  return (
    <PageSurface>
      <PageHeader title="Bed Board" description="Real-time ward occupancy and bed management." />
      <BedBoardPage />
    </PageSurface>
  );
}
