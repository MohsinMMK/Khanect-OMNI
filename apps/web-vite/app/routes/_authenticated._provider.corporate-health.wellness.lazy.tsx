// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/corporate-health/wellness")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Wellness Programs</h1>
      <p className="text-muted-foreground mt-2">Employee wellness and fitness programs.</p>
    </div>
  ),
});
