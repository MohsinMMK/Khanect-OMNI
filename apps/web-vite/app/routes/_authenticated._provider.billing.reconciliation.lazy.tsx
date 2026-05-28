// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/reconciliation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Billing Reconciliation</h1>
      <p className="text-muted-foreground mt-2">TPA vs internal, settlement tracking.</p>
    </div>
  ),
});
