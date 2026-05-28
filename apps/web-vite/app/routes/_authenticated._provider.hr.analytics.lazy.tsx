// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/analytics")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">HR Analytics</h1>
      <p className="text-muted-foreground mt-2">Workforce metrics and insights.</p>
    </div>
  ),
});
