// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/operations/vendors")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Vendors</h1>
      <p className="text-muted-foreground mt-2">Vendor management and contracts.</p>
    </div>
  ),
});
