// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/lb")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Load Balancing</h1>
      <p className="text-muted-foreground mt-2">Traffic distribution, regional affinity.</p>
    </div>
  ),
});
