import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { ShiftCalendar } from "../components/schedule/ShiftCalendar";

export const Route = createLazyFileRoute("/_authenticated/_admin/schedule")({
  component: SchedulePage,
  pendingComponent: ContentSkeleton,
});

function SchedulePage() {
  return <ShiftCalendar />;
}
