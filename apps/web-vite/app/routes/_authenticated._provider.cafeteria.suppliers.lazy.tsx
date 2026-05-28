// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/suppliers")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Suppliers</h1>
      <p className="text-muted-foreground mt-2">Supplier management and contracts.</p>
    </div>
  ),
});
