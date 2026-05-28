// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/payers")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Insurance Payers</h1>
      <p className="text-muted-foreground mt-2">Payers, plans, coverage rules, exclusions.</p>
    </div>
  ),
});
