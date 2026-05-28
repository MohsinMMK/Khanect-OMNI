// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/reconciliation")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Reconciliation</h1>
      <p className="text-muted-foreground mt-2">Settlement reconciliation and matching.</p>
    </div>
  ),
});
