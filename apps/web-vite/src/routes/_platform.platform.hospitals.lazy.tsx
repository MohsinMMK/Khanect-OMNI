import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PlatformHospitalsTable } from "../components/tables/platform-hospitals-table";

export const Route = createLazyFileRoute("/_platform/platform/hospitals")({
  component: PlatformHospitalsPage,
  pendingComponent: ContentSkeleton,
});

function PlatformHospitalsPage() {
  return (
    <div className="p-6">
      <PlatformHospitalsTable />
    </div>
  );
}
