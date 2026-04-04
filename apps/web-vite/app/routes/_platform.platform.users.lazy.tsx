import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PlatformUsersTable } from "../components/tables/platform-users-table";

export const Route = createLazyFileRoute("/_platform/platform/users")({
  component: PlatformUsersPage,
  pendingComponent: ContentSkeleton,
});

function PlatformUsersPage() {
  return (
    <div className="p-6">
      <PlatformUsersTable />
    </div>
  );
}
