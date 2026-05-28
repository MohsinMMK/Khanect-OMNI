// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/reports")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Health Reports</h1>
      <p className="text-muted-foreground mt-2">Corporate health analytics and reports.</p>
    </div>
  ),
});
