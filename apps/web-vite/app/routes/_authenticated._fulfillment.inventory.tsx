import { createFileRoute } from "@tanstack/react-router";
import { fulfillmentInventoryQueryOptions, tenantSessionQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { FULFILLMENT_INVENTORY_DEFAULT_INPUT } from "../components/tables/fulfillment-inventory-table";

const webRuntime = createWebRuntime();

export const Route = createFileRoute("/_authenticated/_fulfillment/inventory")({
  loader: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(
      tenantSessionQueryOptions(webRuntime),
    );
    const tenantId = session?.tenantId ?? "";

    await context.queryClient
      .prefetchQuery(
        fulfillmentInventoryQueryOptions(
          webRuntime,
          tenantId,
          FULFILLMENT_INVENTORY_DEFAULT_INPUT,
        ),
      )
      .catch(() => undefined);
  },
  component: () => null,
});
