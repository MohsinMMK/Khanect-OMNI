import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { FulfillmentInventoryTable } from "../components/tables/fulfillment-inventory-table";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/inventory")({
  component: FulfillmentInventoryPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentInventoryPage() {
  return <FulfillmentInventoryTable />;
}
