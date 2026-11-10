import { createFileRoute } from "@tanstack/react-router";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { weekWindow } from "../components/schedule/schedule-utils";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_fulfillment/fulfillment/schedule")({
  // The page opens on the current week; prefetch the exact window it asks for first.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      scheduleWindowQueryOptions(webRuntime, weekWindow(new Date())),
    );
  },
  component: () => null,
});
