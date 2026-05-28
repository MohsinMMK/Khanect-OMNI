// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/analytics")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Research Analytics</h1>
      <p className="text-muted-foreground mt-2">Study metrics and research analytics.</p>
    </div>
  ),
});
