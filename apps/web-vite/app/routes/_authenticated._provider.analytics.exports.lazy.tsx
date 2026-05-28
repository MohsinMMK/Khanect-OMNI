// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/exports")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Data Exports</h1>
      <p className="text-muted-foreground mt-2">Export data in various formats.</p>
    </div>
  ),
});
