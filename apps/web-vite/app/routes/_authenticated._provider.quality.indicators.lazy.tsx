// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/indicators")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Quality Indicators</h1>
      <p className="text-muted-foreground mt-2">Track and monitor quality metrics.</p>
    </div>
  ),
});
