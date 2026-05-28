// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/runbook")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Go-live Runbook</h1>
      <p className="text-muted-foreground mt-2">Step-by-step deployment, rollback.</p>
    </div>
  ),
});
