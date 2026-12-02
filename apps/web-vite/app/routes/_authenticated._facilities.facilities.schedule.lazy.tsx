import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { WeekSchedulePage } from "../components/schedule/WeekSchedulePage";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/schedule")({
  component: FacilitiesSchedulePage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesSchedulePage() {
  return <WeekSchedulePage title="Schedule" description="Weekly schedule and shift assignments" />;
}
