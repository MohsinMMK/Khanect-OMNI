// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/consents")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Consents</h1>
      <p className="text-muted-foreground mt-2">Patient consent management.</p>
    </div>
  ),
});
