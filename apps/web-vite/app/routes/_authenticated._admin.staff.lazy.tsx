import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { StaffTable } from "../components/tables/staff-table";

export const Route = createLazyFileRoute("/_authenticated/_admin/staff")({
  component: StaffPage,
  pendingComponent: ContentSkeleton,
});

function StaffPage() {
  return <StaffTable />;
}
