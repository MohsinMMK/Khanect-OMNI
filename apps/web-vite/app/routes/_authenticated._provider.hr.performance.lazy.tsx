// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/performance")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Performance Reviews</h1>
      <p className="text-muted-foreground mt-2">Employee performance and appraisals.</p>
    </div>
  ),
});
