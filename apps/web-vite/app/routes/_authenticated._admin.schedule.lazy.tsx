import { createLazyFileRoute, useSearch } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { SchedulePageContent } from "../components/schedule/SchedulePageContent";
import type { ScheduleViewMode } from "../components/schedule/schedule-utils";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/schedule")({
  component: SchedulePage,
  pendingComponent: ContentSkeleton,
});

interface AdminScheduleSearchParams {
  date?: string;
  view?: ScheduleViewMode;
  eventId?: string;
}

function parseScheduleDate(date: string | undefined): Date | undefined {
  if (!date) return undefined;
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function SchedulePage() {
  const search = useSearch({ from: "/_authenticated/_admin/schedule" }) as AdminScheduleSearchParams;
  const initialDate = parseScheduleDate(search.date);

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
