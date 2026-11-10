import { createFileRoute } from "@tanstack/react-router";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { istToday, scheduleWindowInput } from "../components/schedule/schedule-utils";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_provider/provider_/schedule")({
  // Per D-08: prefetch via queryClient.ensureQueryData. The page opens on the IST week of today with
  // no filters; prefetch that exact input (also on a UTC server) so its first query hits the cache.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      scheduleWindowQueryOptions(webRuntime, scheduleWindowInput("week", istToday())),
    );
  },
});
