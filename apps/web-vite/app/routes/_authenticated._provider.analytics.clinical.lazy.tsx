// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/clinical")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Clinical Outcomes</h1>
      <p className="text-muted-foreground mt-2">Treatment success rates and outcomes.</p>
    </div>
  ),
});
