import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ScheduleTable } from "../components/tables/schedule-table";

export const Route = createLazyFileRoute("/_authenticated/_admin/schedule")({
  component: SchedulePage,
  pendingComponent: ContentSkeleton,
});

function SchedulePage() {
  return <ScheduleTable />;
}
