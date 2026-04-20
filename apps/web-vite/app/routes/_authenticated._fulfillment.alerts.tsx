import { createFileRoute } from "@tanstack/react-router";
import { fulfillmentAlertsQueryOptions, tenantSessionQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_fulfillment/alerts")({
  loader: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(
      tenantSessionQueryOptions(webRuntime),
    );
    const tenantId = session?.tenantId ?? "";

    await context.queryClient.ensureQueryData(fulfillmentAlertsQueryOptions(webRuntime, tenantId));
  },
  component: () => null,
});
