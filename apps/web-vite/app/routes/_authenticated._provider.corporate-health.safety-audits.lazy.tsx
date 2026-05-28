// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/corporate-health/safety-audits",
)({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Safety Audits</h1>
      <p className="text-muted-foreground mt-2">Workplace safety audits and compliance.</p>
    </div>
  ),
});
