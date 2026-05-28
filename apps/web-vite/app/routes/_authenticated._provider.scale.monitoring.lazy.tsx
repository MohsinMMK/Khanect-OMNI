// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/monitoring")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Monitoring Metrics</h1>
      <p className="text-muted-foreground mt-2">View infrastructure monitoring metrics.</p>
    </div>
  ),
});
