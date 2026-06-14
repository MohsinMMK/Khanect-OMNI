import { createLazyFileRoute } from "@tanstack/react-router";
import { SchedulePageContent } from "../components/schedule/SchedulePageContent";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/schedule")({
  component: ProviderSchedulePage,
  pendingComponent: ContentSkeleton,
});

function ProviderSchedulePage() {
  return (
    <PageSurface>
      <PageHeader
        title="Provider Schedule"
        description="Assigned appointments and care tasks by day, week, or month."
      />
      <SchedulePageContent surface="provider" defaultView="week" />
    </PageSurface>
  );
}
