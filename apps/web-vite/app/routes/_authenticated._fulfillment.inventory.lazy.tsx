import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { FulfillmentInventoryTable } from "../components/tables/fulfillment-inventory-table";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/inventory")({
  component: FulfillmentInventoryPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentInventoryPage() {
  return (
    <PageSurface>
      <PageHeader
        title="Inventory"
        description="Search, sort, export, and adjust fulfillment stock."
      />
      <FulfillmentInventoryTable />
    </PageSurface>
  );
}
