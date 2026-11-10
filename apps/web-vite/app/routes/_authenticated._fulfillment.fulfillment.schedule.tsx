import { createFileRoute } from "@tanstack/react-router";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { istToday, weekWindow } from "../components/schedule/schedule-utils";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_fulfillment/fulfillment/schedule")({
  // The page opens on the IST week of today (also on a UTC server); prefetch that exact window.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      scheduleWindowQueryOptions(webRuntime, weekWindow(istToday())),
    );
  },
  component: () => null,
});
