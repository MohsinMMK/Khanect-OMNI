import { createLazyFileRoute } from "@tanstack/react-router";
import { FulfillmentInventoryTable } from "../components/tables/fulfillment-inventory-table";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/inventory")({
  component: FulfillmentInventoryPage,
});

function FulfillmentInventoryPage() {
  return <FulfillmentInventoryTable />;
}
