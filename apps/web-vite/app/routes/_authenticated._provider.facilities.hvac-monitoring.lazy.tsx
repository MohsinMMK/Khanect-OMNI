// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/facilities/hvac-monitoring")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Hvac Monitoring</h1>
      <p className="text-muted-foreground mt-2">Description.</p>
    </div>
  ),
});
