import { createLazyFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PlatformHospitalsTable } from "../components/tables/platform-hospitals-table";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_platform/platform/hospitals")({
  component: PlatformHospitalsPage,
  pendingComponent: ContentSkeleton,
});

function PlatformHospitalsPage() {
  const pathname = useRouterState().location.pathname.replace(/\/$/, "");

  if (pathname !== "/platform/hospitals") {
    return <Outlet />;
  }

  return <PlatformHospitalsListContent />;
}

function PlatformHospitalsListContent() {
  return (
    <PageSurface>
      <PageHeader title="Hospitals" description="Manage hospital tenants and status" />
      <PlatformHospitalsTable />
    </PageSurface>
  );
}
