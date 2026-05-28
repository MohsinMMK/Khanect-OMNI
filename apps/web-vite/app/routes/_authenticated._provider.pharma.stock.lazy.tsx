// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharma/stock")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pharmacy Stock</h1>
      <p className="text-muted-foreground mt-2">Stock, batches, expiry, formulary.</p>
    </div>
  ),
});
