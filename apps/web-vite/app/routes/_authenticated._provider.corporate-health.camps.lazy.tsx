// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/camps")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Health Camps</h1>
      <p className="text-muted-foreground mt-2">On-site health camps and screenings.</p>
    </div>
  ),
});
