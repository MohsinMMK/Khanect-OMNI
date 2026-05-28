// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/monitoring")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Central Monitoring</h1>
      <p className="text-muted-foreground mt-2">Group-wide observability, alerts, SLA.</p>
    </div>
  ),
});
