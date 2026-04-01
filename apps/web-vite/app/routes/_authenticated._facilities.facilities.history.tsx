import { createFileRoute } from "@tanstack/react-router";
import { facilitiesHistoryQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { FACILITIES_HISTORY_DEFAULT_INPUT } from "../components/tables/facilities-history-table";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_facilities/facilities/history")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(
      facilitiesHistoryQueryOptions(webRuntime, FACILITIES_HISTORY_DEFAULT_INPUT),
    );
  },
  component: () => null,
});
