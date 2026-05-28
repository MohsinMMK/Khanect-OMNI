// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/executive")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Executive Dashboard</h1>
      <p className="text-muted-foreground mt-2">High-level hospital KPIs and metrics.</p>
    </div>
  ),
});
