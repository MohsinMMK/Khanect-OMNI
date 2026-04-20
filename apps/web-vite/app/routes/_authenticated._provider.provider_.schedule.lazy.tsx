import { createLazyFileRoute } from "@tanstack/react-router";
import { SchedulePageContent } from "../components/schedule/SchedulePageContent";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/schedule")({
  component: ProviderSchedulePage,
  pendingComponent: ContentSkeleton,
});

function ProviderSchedulePage() {
  return <SchedulePageContent surface="provider" defaultView="week" />;
}
