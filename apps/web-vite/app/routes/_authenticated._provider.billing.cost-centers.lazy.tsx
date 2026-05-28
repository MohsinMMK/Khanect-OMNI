// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/cost-centers")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Cost Center Accounting</h1>
      <p className="text-muted-foreground mt-2">Department-wise P&L, doctor payouts.</p>
    </div>
  ),
});
