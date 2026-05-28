// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/feature-flags")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Feature Flags</h1>
      <p className="text-muted-foreground mt-2">Manage feature flags and rollouts.</p>
    </div>
  ),
});
