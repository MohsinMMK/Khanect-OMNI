// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/pnl")({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Department P&L</h1>
      <p className="text-muted-foreground mt-2">Profit and loss by department.</p>
    </div>
  ),
});
