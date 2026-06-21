import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminSchedule } from "../lib/admin-route-prefetch";

const VALID_SCHEDULE_VIEWS = ["day", "week", "month"] as const;
type AdminScheduleView = (typeof VALID_SCHEDULE_VIEWS)[number];

interface AdminScheduleSearchParams {
  date?: string;
  view?: "day" | "week" | "month";
  eventId?: string;
}

function isDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime());
}

export const Route = createFileRoute("/_authenticated/_admin/schedule")({
  ssr: "data-only",
  validateSearch: (search: Record<string, unknown>): AdminScheduleSearchParams => {
    const result: AdminScheduleSearchParams = {};

    const date = search.date;
    if (typeof date === "string" && isDateString(date)) {
      result.date = date;
    }

    const view = search.view;
    if (typeof view === "string" && VALID_SCHEDULE_VIEWS.includes(view as AdminScheduleView)) {
      result.view = view as AdminScheduleView;
    }

    const eventId = search.eventId;
    if (typeof eventId === "string" && eventId.trim()) {
      result.eventId = eventId;
    }

    return result;
  },
  loader: async ({ context }) => {
    await prefetchAdminSchedule(context.queryClient);
  },
});
