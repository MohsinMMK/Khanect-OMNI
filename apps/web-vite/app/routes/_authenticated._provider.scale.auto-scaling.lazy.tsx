// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/auto-scaling")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Auto Scaling</h1>
      <p className="text-muted-foreground mt-2">Manage auto scaling policies.</p>
    </div>
  ),
});
