import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ShiftCalendar } from "../components/schedule/ShiftCalendar";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/schedule")({
  component: SchedulePage,
  pendingComponent: ContentSkeleton,
});

function SchedulePage() {
  return (
    <PageSurface>
      <PageHeader title="Shift Calendar" description="Staff roster and scheduled shifts" />
      <ShiftCalendar />
    </PageSurface>
  );
}
