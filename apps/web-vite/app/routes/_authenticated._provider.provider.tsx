import { createFileRoute } from "@tanstack/react-router";
import {
  alertsListQueryOptions,
  scheduleWindowQueryOptions,
  tasksListQueryOptions,
} from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { istToday, scheduleWindowInput } from "../components/schedule/schedule-utils";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_provider/provider")({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData. "Today" is the IST day (also on a UTC
    // server), as the dashboard asks for it, so its first query hits this cache entry.
    await Promise.all([
      context.queryClient.ensureQueryData(
        scheduleWindowQueryOptions(webRuntime, scheduleWindowInput("day", istToday())),
      ),
      context.queryClient.ensureQueryData(
        tasksListQueryOptions(webRuntime, { limit: 12, offset: 0 }),
      ),
      context.queryClient.ensureQueryData(
        alertsListQueryOptions(webRuntime, { limit: 8, offset: 0 }),
      ),
    ]);
  },
});
