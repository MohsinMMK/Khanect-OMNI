// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/statistics")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Statistics</h1>
      <p className="text-muted-foreground mt-2">Emergency department statistics and metrics.</p>
    </div>
  ),
});
