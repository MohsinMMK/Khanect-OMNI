// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/operations/purchase-orders")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Purchase Orders</h1>
      <p className="text-muted-foreground mt-2">PO workflow, GRN, invoicing.</p>
    </div>
  ),
});
