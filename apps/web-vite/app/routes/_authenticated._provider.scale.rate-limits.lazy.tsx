// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/rate-limits")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Rate Limits</h1>
      <p className="text-muted-foreground mt-2">Manage API rate limiting rules.</p>
    </div>
  ),
});
