// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/rca-capa")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">RCA & CAPA</h1>
      <p className="text-muted-foreground mt-2">Root cause analysis and corrective actions.</p>
    </div>
  ),
});
