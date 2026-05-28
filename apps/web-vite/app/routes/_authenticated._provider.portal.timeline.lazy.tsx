// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/timeline")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Health Timeline</h1>
      <p className="text-muted-foreground mt-2">Patient health journey timeline.</p>
    </div>
  ),
});
