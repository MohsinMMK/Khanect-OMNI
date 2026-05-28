// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/linen-management")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Linen Management</h1>
      <p className="text-muted-foreground mt-2">Description.</p>
    </div>
  ),
});
