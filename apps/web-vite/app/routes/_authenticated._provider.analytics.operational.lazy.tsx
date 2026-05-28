// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/operational")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Operational Efficiency</h1>
      <p className="text-muted-foreground mt-2">Resource utilization and efficiency metrics.</p>
    </div>
  ),
});
