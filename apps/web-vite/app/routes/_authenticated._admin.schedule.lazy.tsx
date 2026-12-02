import { createLazyFileRoute, useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { SchedulePageContent } from "../components/schedule/SchedulePageContent";
import { anchorFromDayKey } from "../components/schedule/schedule-utils";
import { PageHeader, PageSurface } from "../components/shell/page-kit";

export const Route = createLazyFileRoute("/_authenticated/_admin/schedule")({
  component: SchedulePage,
  pendingComponent: ContentSkeleton,
});

function SchedulePage() {
  const search = useSearch({ from: "/_authenticated/_admin/schedule" });
  // validateSearch already kept only a real `YYYY-MM-DD` day (parseDayKey); the loader prefetched
  // the window for this same anchor and view.
  const initialDate = search.date ? anchorFromDayKey(search.date) : undefined;

  return (
    <PageSurface>
      <PageHeader title="Schedule" description="Appointments, care team blocks, and daily timeline" />
      <SchedulePageContent
        surface="admin"
        defaultView="day"
        initialDate={initialDate}
        initialView={search.view}
        initialSelectedEventId={search.eventId ?? null}
      />
    </PageSurface>
  );
}
