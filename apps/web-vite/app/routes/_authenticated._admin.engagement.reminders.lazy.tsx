import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { RemindersManager } from "@/components/engagement/RemindersManager";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/engagement/reminders")({
  component: EngagementRemindersPage,
  pendingComponent: ContentSkeleton,
});

function EngagementRemindersPage() {
  return (
    <PageSurface>
      <PageHeader
        title="Appointment Reminders"
        description="Manage reminder schedules and delivery logs."
      />
      <RemindersManager />
    </PageSurface>
  );
}
