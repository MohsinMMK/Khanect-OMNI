// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/kitchen-inventory")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Kitchen Inventory</h1>
      <p className="text-muted-foreground mt-2">Kitchen stock and supplies.</p>
    </div>
  ),
});
