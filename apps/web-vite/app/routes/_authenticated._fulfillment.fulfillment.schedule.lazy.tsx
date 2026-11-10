import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { WeekSchedulePage } from "../components/schedule/WeekSchedulePage";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment/schedule")({
  component: FulfillmentSchedulePage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentSchedulePage() {
  return (
    <WeekSchedulePage
      title="Fulfillment Schedule"
      description="Weekly schedule for pharmacy, lab, and service appointments"
    />
  );
}
