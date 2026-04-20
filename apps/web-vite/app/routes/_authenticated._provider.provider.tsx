import { createFileRoute } from "@tanstack/react-router";
import {
  alertsListQueryOptions,
  scheduleWindowQueryOptions,
  tasksListQueryOptions,
} from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();

// Helper to get today's window
function getTodayWindow() {
  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(now);
  dayEnd.setHours(23, 59, 59, 999);
  return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
}

export const Route = createFileRoute("/_authenticated/_provider/provider")({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    const window = getTodayWindow();
    await Promise.all([
      context.queryClient.ensureQueryData(scheduleWindowQueryOptions(webRuntime, window)),
      context.queryClient.ensureQueryData(
        tasksListQueryOptions(webRuntime, { limit: 12, offset: 0 }),
      ),
      context.queryClient.ensureQueryData(
        alertsListQueryOptions(webRuntime, { limit: 8, offset: 0 }),
      ),
    ]);
  },
});
