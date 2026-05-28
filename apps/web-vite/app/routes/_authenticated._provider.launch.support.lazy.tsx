// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/support")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Support Escalation</h1>
      <p className="text-muted-foreground mt-2">L1/L2/L3 routing, war room.</p>
    </div>
  ),
});
