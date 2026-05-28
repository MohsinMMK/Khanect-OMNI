// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/disposal-vendors")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Disposal Vendors</h1>
      <p className="text-muted-foreground mt-2">Vendor contracts and compliance.</p>
    </div>
  ),
});
