import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";

export const Route = createLazyFileRoute("/_authenticated/_provider/supply-chain/inventory")({
  component: InventoryPage,
  pendingComponent: ContentSkeleton,
});

function InventoryPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">Inventory Master</h1>
      <p className="text-muted-foreground">Manage inventory items and stock levels.</p>
    </div>
  );
}
