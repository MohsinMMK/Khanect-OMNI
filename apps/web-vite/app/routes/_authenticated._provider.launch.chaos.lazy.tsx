// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/chaos")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Chaos Engineering</h1>
      <p className="text-muted-foreground mt-2">Fault injection, resilience tests.</p>
    </div>
  ),
});
