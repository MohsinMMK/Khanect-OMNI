// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/service-health")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Service Health</h1>
      <p className="text-muted-foreground mt-2">Service health monitoring.</p>
    </div>
  ),
});
