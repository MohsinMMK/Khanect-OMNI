// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/tpa")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">TPA Integration</h1>
      <p className="text-muted-foreground mt-2">API specs, error handling, reconciliation.</p>
    </div>
  ),
});
