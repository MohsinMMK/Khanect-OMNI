// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/lab-orders")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Lab Orders</h1>
      <p className="text-muted-foreground mt-2">Manage dental lab orders.</p>
    </div>
  ),
});
