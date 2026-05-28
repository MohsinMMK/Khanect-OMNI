// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/custom")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Custom Reports</h1>
      <p className="text-muted-foreground mt-2">User-defined report builder.</p>
    </div>
  ),
});
