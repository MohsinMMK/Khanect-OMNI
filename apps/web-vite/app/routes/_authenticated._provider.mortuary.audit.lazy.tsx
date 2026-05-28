// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/audit")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Mortuary Audit</h1>
      <p className="text-muted-foreground mt-2">Compliance audits and inspections.</p>
    </div>
  ),
});
