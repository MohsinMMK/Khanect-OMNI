// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/pre-employment",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pre-Employment Screening</h1>
      <p className="text-muted-foreground mt-2">Candidate medical fitness screening.</p>
    </div>
  ),
});
