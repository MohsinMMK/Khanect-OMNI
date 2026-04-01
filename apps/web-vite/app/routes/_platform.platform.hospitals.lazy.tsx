import { createLazyFileRoute } from "@tanstack/react-router";
import { PlatformHospitalsTable } from "../components/tables/platform-hospitals-table";

export const Route = createLazyFileRoute("/_platform/platform/hospitals")({
  component: PlatformHospitalsPage,
});

function PlatformHospitalsPage() {
  return (
    <div className="p-6">
      <PlatformHospitalsTable />
    </div>
  );
}
