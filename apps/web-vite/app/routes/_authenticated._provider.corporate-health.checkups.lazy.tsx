// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/checkups")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Health Checkups</h1>
      <p className="text-muted-foreground mt-2">Annual health checkups and screenings.</p>
    </div>
  ),
});
