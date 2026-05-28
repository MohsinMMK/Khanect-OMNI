// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/inventory")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Inventory Tracking</h1>
      <p className="text-muted-foreground mt-2">Automated inventory management.</p>
    </div>
  ),
});
