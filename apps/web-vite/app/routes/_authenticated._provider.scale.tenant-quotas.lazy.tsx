// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/tenant-quotas")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Tenant Quotas</h1>
      <p className="text-muted-foreground mt-2">Manage tenant resource quotas and limits.</p>
    </div>
  ),
});
