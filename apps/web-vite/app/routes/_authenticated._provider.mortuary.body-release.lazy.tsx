// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/body-release")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Body Release</h1>
      <p className="text-muted-foreground mt-2">Release approvals and handover.</p>
    </div>
  ),
});
