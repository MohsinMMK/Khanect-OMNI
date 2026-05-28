// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/preauth")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Pre-Auth</h1>
      <p className="text-muted-foreground mt-2">Pre-authorization requests and approvals.</p>
    </div>
  ),
});
