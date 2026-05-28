// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/rate-limits")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Rate Limits</h1>
      <p className="text-muted-foreground mt-2">Rate limiting configuration.</p>
    </div>
  ),
});
