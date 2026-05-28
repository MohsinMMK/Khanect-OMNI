// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/reports")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mortuary Reports</h1>
      <p className="text-muted-foreground mt-2">Analytics and compliance reports.</p>
    </div>
  ),
});
