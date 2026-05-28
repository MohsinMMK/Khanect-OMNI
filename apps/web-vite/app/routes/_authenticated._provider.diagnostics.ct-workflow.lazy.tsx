// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/diagnostics/ct-workflow")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Ct workflow</h1>
      <p className="text-muted-foreground mt-2">Diagnostics domain.</p>
    </div>
  ),
});
