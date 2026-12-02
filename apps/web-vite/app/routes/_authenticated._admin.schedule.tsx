import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminSchedule } from "../lib/admin-route-prefetch";
import { parseDayKey } from "../components/schedule/schedule-utils";

const VALID_SCHEDULE_VIEWS = ["day", "week", "month"] as const;
type AdminScheduleView = (typeof VALID_SCHEDULE_VIEWS)[number];

interface AdminScheduleSearchParams {
  date?: string;
  view?: "day" | "week" | "month";
  eventId?: string;
}

/** Keeps only the search params the schedule understands; an impossible `?date=` is dropped. */
function validateAdminScheduleSearch(
  search: Record<string, unknown>,
): AdminScheduleSearchParams {
  const result: AdminScheduleSearchParams = {};

  const date = parseDayKey(search.date);
  if (date) {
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
}

export const Route = createFileRoute("/_authenticated/_admin/schedule")({
  ssr: "data-only",
  validateSearch: validateAdminScheduleSearch,
  // The page opens on the deep link's view and day, so prefetch that window, not always today's.
  // `eventId` only picks the open appointment; it does not change the window.
  loaderDeps: ({ search }) => ({ view: search.view, date: search.date }),
  loader: async ({ context, deps }) => {
    await prefetchAdminSchedule(context.queryClient, deps);
  },
});
