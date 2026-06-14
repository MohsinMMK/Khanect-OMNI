import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PlatformUsersTable } from "../components/tables/platform-users-table";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_platform/platform/users")({
  component: PlatformUsersPage,
  pendingComponent: ContentSkeleton,
});

function PlatformUsersPage() {
  return (
    <PageSurface>
      <PageHeader title="Platform Users" description="Manage cross-tenant platform operators" />
      <PlatformUsersTable />
    </PageSurface>
  );
}
