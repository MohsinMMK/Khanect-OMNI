// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/revenue")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Revenue Analytics</h1>
      <p className="text-muted-foreground mt-2">Revenue breakdown and trends.</p>
    </div>
  ),
});
