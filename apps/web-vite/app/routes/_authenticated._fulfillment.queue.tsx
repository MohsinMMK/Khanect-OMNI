import { createFileRoute } from "@tanstack/react-router";
import { fulfillmentQueueQueryOptions, tenantSessionQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_fulfillment/queue")({
  loader: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(
      tenantSessionQueryOptions(webRuntime),
    );
    const tenantId = session?.tenantId ?? "";

    await context.queryClient
      .prefetchQuery(fulfillmentQueueQueryOptions(webRuntime, tenantId))
      .catch(() => undefined);
  },
  component: () => null,
});
