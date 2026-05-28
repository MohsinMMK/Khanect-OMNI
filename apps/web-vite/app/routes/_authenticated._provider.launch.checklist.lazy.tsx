// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/checklist")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pilot Checklist</h1>
      <p className="text-muted-foreground mt-2">Launch readiness tracker.</p>
    </div>
  ),
});
