// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/audit-trails")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Audit Trails</h1>
      <p className="text-muted-foreground mt-2">View EMR audit trails and access logs.</p>
    </div>
  ),
});
